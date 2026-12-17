#!/usr/bin/env python3
"""Compare visual hulls against the same held-out source-frame masks.

This measures silhouette agreement only. It does not establish sculptural
surface fidelity, photometric accuracy or physical dimensions.
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

import numpy as np
import vtk
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from vtk.util.numpy_support import vtk_to_numpy

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backends"))
from turntable_visual_hull import segment  # noqa: E402


def score(root: Path, mesh_name: str, indices: list[int], masks: list[np.ndarray]) -> dict:
    report = json.loads((root / "report.json").read_text())
    params = report["parameters"]
    reader = vtk.vtkPLYReader()
    reader.SetFileName(str(root / mesh_name))
    reader.Update()
    mesh = reader.GetOutput()
    if not mesh.GetPoints() or not mesh.GetNumberOfPolys():
        raise ValueError(f"Malha vazia: {root / mesh_name}")
    vertices = vtk_to_numpy(mesh.GetPoints().GetData())
    cells = vtk_to_numpy(mesh.GetPolys().GetData()).reshape(-1, 4)
    if not np.all(cells[:, 0] == 3):
        raise ValueError("Somente malhas triangulares")
    scores = []
    for index, actual in zip(indices, masks):
        angle = 2 * math.pi * (index / params["fps"]) / report["video_duration_s"]
        pixels = params["pixels_per_unit"]
        u = params["cx_px"] + pixels * (vertices[:, 0] * math.cos(angle) + vertices[:, 2] * math.sin(angle))
        v = params["bottom_px"] - pixels * vertices[:, 1]
        projected = np.column_stack((u, v)).astype(np.int32)
        image = Image.new("1", (actual.shape[1], actual.shape[0]))
        drawer = ImageDraw.Draw(image)
        for face in cells[:, 1:]:
            drawer.polygon([tuple(projected[x]) for x in face], fill=1)
        prediction = ndi.binary_fill_holes(np.asarray(image, dtype=bool))
        union = np.count_nonzero(prediction | actual)
        scores.append(float(np.count_nonzero(prediction & actual) / union) if union else 0.0)
    return {"faces": mesh.GetNumberOfPolys(), "mean_iou": float(np.mean(scores)),
            "min_iou": float(np.min(scores)), "max_iou": float(np.max(scores)),
            "per_view": scores}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("reference", type=Path, help="Output containing frames/ and report.json")
    parser.add_argument("candidates", nargs="+", help="DIR:relative-mesh.ply")
    parser.add_argument("--threshold", type=int, default=12)
    args = parser.parse_args()
    reference_report = json.loads((args.reference / "report.json").read_text())
    stride = reference_report["parameters"]["holdout_stride"]
    indices = list(range(0, reference_report["frames_extracted"], stride))
    masks = [segment(args.reference / "frames" / f"frame-{i + 1:03d}.jpg", args.threshold)
             for i in indices]
    results = {}
    for candidate in args.candidates:
        directory, separator, mesh = candidate.partition(":")
        if not separator or not mesh:
            parser.error("Cada candidato precisa ser DIR:relative-mesh.ply")
        results[candidate] = score(Path(directory), mesh, indices, masks)
    print(json.dumps({"reference": str(args.reference), "heldout_indices": indices,
                      "fixed_mask_threshold": args.threshold, "candidates": results}, indent=2))
