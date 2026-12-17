#!/usr/bin/env python3
"""Reconstruct a coarse object-centric visual hull from a licensed turntable video.

This is silhouette intersection under an orthographic, constant-speed turntable
assumption. It is not SfM, 3DGS, or a documentary measurement of the surface.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import resource
import struct
import subprocess
import time
from pathlib import Path

import numpy as np
import vtk
from PIL import Image
from scipy import ndimage as ndi
from vtk.util.numpy_support import numpy_to_vtk, vtk_to_numpy


def probe(video: Path) -> dict:
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration,size:stream=codec_name,width,height,r_frame_rate", "-of", "json", str(video)],
        check=True, capture_output=True, text=True,
    )
    return json.loads(result.stdout)


def segment(frame: Path, threshold: int) -> np.ndarray:
    rgb = np.asarray(Image.open(frame).convert("RGB"))
    foreground = rgb.max(axis=2) > threshold
    foreground = ndi.binary_closing(foreground, iterations=2)
    labels, n = ndi.label(foreground)
    if n == 0:
        raise ValueError(f"No foreground found: {frame}")
    sizes = np.bincount(labels.ravel())
    sizes[0] = 0
    return ndi.binary_fill_holes(labels == sizes.argmax())


def to_mesh(occupied: np.ndarray, origin: tuple[float, float, float], spacing: float) -> vtk.vtkPolyData:
    image = vtk.vtkImageData()
    image.SetDimensions(*occupied.shape)
    image.SetOrigin(*origin)
    image.SetSpacing(spacing, spacing, spacing)
    image.GetPointData().SetScalars(numpy_to_vtk(occupied.astype(np.uint8).ravel(order="F"), deep=True, array_type=vtk.VTK_UNSIGNED_CHAR))
    edges = vtk.vtkFlyingEdges3D()
    edges.SetInputData(image)
    edges.SetValue(0, 0.5)
    edges.Update()
    mesh = vtk.vtkPolyData()
    mesh.ShallowCopy(edges.GetOutput())
    return mesh


def write_mesh(mesh: vtk.vtkPolyData, out: Path) -> dict[str, int]:
    for name, cls in (("hull.ply", vtk.vtkPLYWriter), ("hull.stl", vtk.vtkSTLWriter), ("hull.obj", vtk.vtkOBJWriter)):
        writer = cls()
        writer.SetFileName(str(out / name))
        writer.SetInputData(mesh)
        if hasattr(writer, "SetFileTypeToBinary"):
            writer.SetFileTypeToBinary()
        if not writer.Write():
            raise RuntimeError(f"Failed to write {name}")

    points = vtk_to_numpy(mesh.GetPoints().GetData())
    write_glb(mesh, out / "hull.glb")
    cloud = out / "hull-vertices.ply"
    with cloud.open("w", encoding="ascii") as f:
        f.write("ply\nformat ascii 1.0\n")
        f.write(f"element vertex {len(points)}\nproperty float x\nproperty float y\nproperty float z\nend_header\n")
        np.savetxt(f, points, fmt="%.6f %.6f %.6f")

    boundary = vtk.vtkFeatureEdges()
    boundary.SetInputData(mesh)
    boundary.FeatureEdgesOff()
    boundary.ManifoldEdgesOff()
    boundary.NonManifoldEdgesOff()
    boundary.BoundaryEdgesOn()
    boundary.Update()

    components = vtk.vtkPolyDataConnectivityFilter()
    components.SetInputData(mesh)
    components.SetExtractionModeToAllRegions()
    components.Update()
    return {
        "vertices": int(mesh.GetNumberOfPoints()),
        "triangles": int(mesh.GetNumberOfPolys()),
        "boundary_edges": int(boundary.GetOutput().GetNumberOfCells()),
        "connected_components": int(components.GetNumberOfExtractedRegions()),
    }


def write_glb(mesh: vtk.vtkPolyData, path: Path) -> None:
    """Write a plain triangular glTF 2.0 binary mesh without extra dependencies."""
    normals_filter = vtk.vtkPolyDataNormals()
    normals_filter.SetInputData(mesh)
    normals_filter.SplittingOff()
    normals_filter.ConsistencyOn()
    normals_filter.AutoOrientNormalsOn()
    normals_filter.ComputePointNormalsOn()
    normals_filter.Update()
    smooth = normals_filter.GetOutput()
    positions = np.asarray(vtk_to_numpy(smooth.GetPoints().GetData()), dtype="<f4")
    normals = np.asarray(vtk_to_numpy(smooth.GetPointData().GetNormals()), dtype="<f4")
    cell_array = vtk_to_numpy(smooth.GetPolys().GetData())
    cells = cell_array.reshape(-1, 4)
    if not np.all(cells[:, 0] == 3):
        raise ValueError("GLB writer accepts triangles only")
    indices = np.asarray(cells[:, 1:], dtype="<u4").ravel()
    chunks = [positions.tobytes(), normals.tobytes(), indices.tobytes()]
    offsets = [0, len(chunks[0]), len(chunks[0]) + len(chunks[1])]
    binary = b"".join(chunks)
    assert len(binary) % 4 == 0
    model = {
        "asset": {"version": "2.0", "generator": "Viniverso Scan Lab visual hull prototype"},
        "scene": 0, "scenes": [{"nodes": [0]}],
        "nodes": [{"mesh": 0}],
        "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1},
                                   "indices": 2, "material": 0, "mode": 4}]}],
        "materials": [{"pbrMetallicRoughness": {"baseColorFactor": [0.48, 0.37, 0.24, 1],
                                                "metallicFactor": 0.35, "roughnessFactor": 0.68},
                       "doubleSided": True}],
        "buffers": [{"byteLength": len(binary)}],
        "bufferViews": [
            {"buffer": 0, "byteOffset": offsets[0], "byteLength": len(chunks[0]), "target": 34962},
            {"buffer": 0, "byteOffset": offsets[1], "byteLength": len(chunks[1]), "target": 34962},
            {"buffer": 0, "byteOffset": offsets[2], "byteLength": len(chunks[2]), "target": 34963},
        ],
        "accessors": [
            {"bufferView": 0, "componentType": 5126, "count": len(positions), "type": "VEC3",
             "min": positions.min(axis=0).tolist(), "max": positions.max(axis=0).tolist()},
            {"bufferView": 1, "componentType": 5126, "count": len(normals), "type": "VEC3"},
            {"bufferView": 2, "componentType": 5125, "count": len(indices), "type": "SCALAR"},
        ],
    }
    json_chunk = json.dumps(model, separators=(",", ":")).encode("utf-8")
    json_chunk += b" " * (-len(json_chunk) % 4)
    total = 12 + 8 + len(json_chunk) + 8 + len(binary)
    with path.open("wb") as stream:
        stream.write(struct.pack("<4sII", b"glTF", 2, total))
        stream.write(struct.pack("<I4s", len(json_chunk), b"JSON"))
        stream.write(json_chunk)
        stream.write(struct.pack("<I4s", len(binary), b"BIN\0"))
        stream.write(binary)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("video", type=Path)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--fps", type=float, default=1)
    ap.add_argument("--height-units", type=float, default=1.0, help="Arbitrary reconstructed height; physical scale is unknown")
    ap.add_argument("--voxel-units", type=float, default=0.0064)
    ap.add_argument("--threshold", type=int, default=22)
    ap.add_argument("--holdout-stride", type=int, default=5)
    ap.add_argument("--source-url", default="")
    ap.add_argument("--license", default="")
    args = ap.parse_args()

    if not args.video.is_file():
        ap.error(f"Missing video: {args.video}")
    if args.fps <= 0 or args.height_units <= 0 or args.voxel_units <= 0 or args.holdout_stride < 2:
        ap.error("fps, height and voxel size must be positive; holdout stride must be at least 2")
    args.out.mkdir(parents=True, exist_ok=True)
    frames_dir = args.out / "frames"
    frames_dir.mkdir(exist_ok=True)
    for old in frames_dir.glob("frame-*.jpg"):
        old.unlink()

    t0 = time.perf_counter()
    info = probe(args.video)
    duration = float(info["format"]["duration"])
    subprocess.run([
        "ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-i", str(args.video),
        "-vf", f"fps={args.fps:g}", "-q:v", "2", "-y", str(frames_dir / "frame-%03d.jpg"),
    ], check=True)
    decode_seconds = time.perf_counter() - t0

    t0 = time.perf_counter()
    frames = sorted(frames_dir.glob("frame-*.jpg"))
    if len(frames) < 8:
        raise ValueError("Need at least eight views of one full turntable revolution")
    masks = [segment(p, args.threshold) for p in frames]
    height, width = masks[0].shape
    if any(m.shape != (height, width) for m in masks):
        raise ValueError("Frame dimensions changed")
    boxes = []
    for m in masks:
        yy, xx = np.where(m)
        boxes.append((xx.min(), yy.min(), xx.max(), yy.max()))
    cx = float(np.median([(b[0] + b[2]) / 2 for b in boxes]))
    bottom = float(np.median([b[3] for b in boxes]))
    height_pixels = float(max(bottom - b[1] for b in boxes))
    pixels_per_unit = height_pixels / args.height_units
    radius = float(max(max(abs(b[0] - cx), abs(b[2] - cx)) for b in boxes) / pixels_per_unit + args.voxel_units * 7)
    masks[0].astype(np.uint8).__array__()
    Image.fromarray(masks[0].astype(np.uint8) * 255).save(args.out / "mask-first.png")
    segment_seconds = time.perf_counter() - t0

    t0 = time.perf_counter()
    spacing = args.voxel_units
    xs = np.arange(-radius, radius + spacing * 0.5, spacing, dtype=np.float32)
    ys = np.arange(-spacing * 2, args.height_units + spacing * 2.5, spacing, dtype=np.float32)
    zs = xs.copy()
    x = xs[:, None, None]
    y = ys[None, :, None]
    z = zs[None, None, :]
    v = np.rint(bottom - pixels_per_unit * y).astype(np.int32)
    valid_v = (v >= 0) & (v < height)
    occupied = np.ones((len(xs), len(ys), len(zs)), dtype=bool)
    train = [i for i in range(len(masks)) if i % args.holdout_stride != 0]
    held = [i for i in range(len(masks)) if i % args.holdout_stride == 0]
    for i in train:
        angle = 2 * math.pi * (i / args.fps) / duration
        u = np.rint(cx + pixels_per_unit * (x * math.cos(angle) + z * math.sin(angle))).astype(np.int32)
        valid_u = (u >= 0) & (u < width)
        occupied &= valid_u & valid_v & masks[i][np.clip(v, 0, height - 1), np.clip(u, 0, width - 1)]
    carve_seconds = time.perf_counter() - t0
    if not occupied.any():
        raise RuntimeError("Empty visual hull. Check threshold, period, and axis assumptions")

    t0 = time.perf_counter()
    mesh = to_mesh(occupied, (float(xs[0]), float(ys[0]), float(zs[0])), spacing)
    mesh_metrics = write_mesh(mesh, args.out)
    export_seconds = time.perf_counter() - t0

    t0 = time.perf_counter()
    ix, iy, iz = np.nonzero(occupied)
    sample_x, sample_y, sample_z = xs[ix], ys[iy], zs[iz]
    silhouette_iou = []
    for i in held:
        angle = 2 * math.pi * (i / args.fps) / duration
        u = np.rint(cx + pixels_per_unit * (sample_x * math.cos(angle) + sample_z * math.sin(angle))).astype(np.int32)
        v = np.rint(bottom - pixels_per_unit * sample_y).astype(np.int32)
        valid = (u >= 0) & (u < width) & (v >= 0) & (v < height)
        projection = np.zeros((height, width), dtype=bool)
        projection[v[valid], u[valid]] = True
        projection = ndi.binary_dilation(projection, iterations=max(1, math.ceil(pixels_per_unit * spacing / 2)))
        projection = ndi.binary_fill_holes(projection)
        intersection = np.count_nonzero(projection & masks[i])
        union = np.count_nonzero(projection | masks[i])
        silhouette_iou.append(intersection / union if union else 0)
    evaluation_seconds = time.perf_counter() - t0

    sha = hashlib.sha256(args.video.read_bytes()).hexdigest()
    report = {
        "method": "orthographic visual hull of segmented turntable silhouettes",
        "not_method": ["structure from motion", "3D Gaussian Splatting", "measured physical surface"],
        "source_url": args.source_url,
        "license": args.license,
        "video_sha256": sha,
        "video_bytes": args.video.stat().st_size,
        "video_duration_s": duration,
        "video_resolution": [width, height],
        "frames_extracted": len(frames),
        "frames_training": len(train),
        "frames_held_out": len(held),
        "frame_bytes": sum(p.stat().st_size for p in frames),
        "units": "arbitrary", "scale_calibrated": False,
        "parameters": {"fps": args.fps, "height_units": args.height_units, "voxel_units": args.voxel_units, "foreground_max_rgb_threshold": args.threshold, "holdout_stride": args.holdout_stride, "cx_px": cx, "bottom_px": bottom, "pixels_per_unit": pixels_per_unit, "radius_units": radius},
        "volume_shape": list(occupied.shape),
        "voxels_occupied": int(occupied.sum()),
        "mesh": mesh_metrics,
        "heldout_silhouette_iou": {"mean": float(np.mean(silhouette_iou)), "min": float(np.min(silhouette_iou)), "max": float(np.max(silhouette_iou)), "per_view": silhouette_iou},
        "timing_s": {"frame_extraction": decode_seconds, "segmentation": segment_seconds, "carving": carve_seconds, "mesh_and_export": export_seconds, "heldout_evaluation": evaluation_seconds},
        "max_rss_kib": int(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss),
        "vtk_version": vtk.vtkVersion.GetVTKVersion(),
        "files_bytes": {p.name: p.stat().st_size for p in args.out.iterdir() if p.is_file()},
        "limitations": [
            "Constant turntable speed, orthographic camera, fixed rotation axis and arbitrary normalized height are assumptions, not calibrated camera poses.",
            "Filled silhouettes cannot recover concavities, openings, hidden backs or metallic surface appearance.",
            "A topologically closed hull is not evidence of dimensional accuracy, printability or documentary fidelity.",
            "CC BY-SA 4.0 source and derived-scan attribution/share-alike obligations apply.",
        ],
    }
    (args.out / "report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps({"frames": len(frames), "voxels": report["voxels_occupied"], "mesh": mesh_metrics, "heldout_iou_mean": round(report["heldout_silhouette_iou"]["mean"], 4), "timing_s": report["timing_s"], "max_rss_kib": report["max_rss_kib"]}, ensure_ascii=False))


if __name__ == "__main__":
    main()
