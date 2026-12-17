#!/usr/bin/env python3
"""Initialize a 3DGS-compatible PLY from a mesh surface.

The result consists of *untrained* isotropic Gaussian seeds. It is useful to
test interchange/compression, but it must never be reported as a trained scan.
"""

from __future__ import annotations

import argparse
import json
import math
import struct
import time
from pathlib import Path

import numpy as np
import vtk
from vtk.util.numpy_support import vtk_to_numpy


SH_C0 = 0.28209479177387814
PROPERTIES = ("x", "y", "z", "nx", "ny", "nz", "f_dc_0", "f_dc_1", "f_dc_2",
              "opacity", "scale_0", "scale_1", "scale_2", "rot_0", "rot_1", "rot_2", "rot_3")


def convert(mesh_path: Path, out_path: Path, limit: int, scale: float, opacity: float,
            color: tuple[float, float, float]) -> dict:
    if not 1 <= limit <= 1_000_000 or not 0 < scale < 1 or not 0 < opacity < 1:
        raise ValueError("Parâmetros fora dos limites")
    if any(not 0 <= c <= 1 for c in color):
        raise ValueError("Cor RGB deve estar entre 0 e 1")
    started = time.perf_counter()
    reader = vtk.vtkPLYReader()
    reader.SetFileName(str(mesh_path))
    reader.Update()
    mesh = reader.GetOutput()
    if not mesh.GetPoints() or mesh.GetNumberOfPolys() == 0:
        raise ValueError("PLY de entrada precisa conter uma malha com faces")
    points = vtk_to_numpy(mesh.GetPoints().GetData()).astype(np.float32, copy=False)
    # Deterministic subsampling of surface vertices, independent of input order
    # except for ties. This does not claim uniform area sampling.
    order = np.lexsort((points[:, 2], points[:, 1], points[:, 0]))
    chosen = order[np.linspace(0, len(order) - 1, min(limit, len(order)), dtype=np.int64)]
    sampled = points[chosen]
    sh = [(c - 0.5) / SH_C0 for c in color]
    logit = math.log(opacity / (1 - opacity))
    log_scale = math.log(scale)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with out_path.open("wb") as file:
        header = "\n".join([
            "ply", "format binary_little_endian 1.0",
            "comment viniverso_scan_untrained_seed_gaussians_from_mesh",
            f"element vertex {len(sampled)}",
            *(f"property float {name}" for name in PROPERTIES), "end_header", "",
        ])
        file.write(header.encode("ascii"))
        record = struct.Struct("<17f")
        for p in sampled:
            file.write(record.pack(float(p[0]), float(p[1]), float(p[2]), 0, 0, 0,
                                   *sh, logit, log_scale, log_scale, log_scale, 1, 0, 0, 0))
    result = {"schema": "viniverso.scan.seed_splats.v1", "status": "untrained",
              "source_mesh": mesh_path.name, "source_vertices": len(points),
              "gaussians": len(sampled), "isotropic_sigma_units": scale,
              "units": "inherited_from_mesh_unknown_calibration", "opacity": opacity,
              "rgb_srgb_assumed": color, "file_bytes": out_path.stat().st_size,
              "elapsed_s": round(time.perf_counter() - started, 4)}
    (out_path.parent / f"{out_path.stem}.json").write_text(json.dumps(result, indent=2) + "\n")
    return result


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("mesh", type=Path, help="Malha PLY com faces")
    ap.add_argument("output", type=Path, help="PLY 3DGS sem treinamento")
    ap.add_argument("--limit", type=int, default=25000)
    ap.add_argument("--scale", type=float, default=0.003)
    ap.add_argument("--opacity", type=float, default=0.8)
    ap.add_argument("--color", type=float, nargs=3, default=(0.65, 0.48, 0.30))
    args = ap.parse_args()
    print(json.dumps(convert(args.mesh, args.output, args.limit, args.scale,
                             args.opacity, tuple(args.color)), indent=2))
