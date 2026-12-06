#!/usr/bin/env python3
"""Converte rollout.npz produzido por zhojyu/nedo para a bancada web.

Uso: python export_nedo.py outputs/ballet/rollout.npz ballet.nedo.json --stride 3
Requer apenas NumPy. Não roda a simulação nem altera os arquivos de origem.
"""
import argparse
import json
from pathlib import Path

import numpy as np


def convert(source: Path, output: Path, stride: int, scale: float) -> dict:
    if stride < 1 or not np.isfinite(scale) or scale <= 0:
        raise ValueError("stride e scale devem ser positivos")
    with np.load(source, allow_pickle=False) as data:
        positions = data["positions"]
        faces = data["faces"]
        times = data["times"] if "times" in data else None
        dt = float(data["dt"])
        if positions.ndim != 3 or positions.shape[2] != 3:
            raise ValueError("positions deve ter dimensões (quadros, vértices, 3)")
        if faces.ndim != 2 or faces.shape[1] != 3:
            raise ValueError("faces deve ter dimensões (faces, 3)")
        ids = np.arange(0, len(positions), stride)
        if ids[-1] != len(positions)-1:
            ids = np.append(ids, len(positions)-1)
        sample = positions[ids].astype(np.float32) * scale
        if len(ids) < 2 or len(ids) > 900 or positions.shape[1] > 25000 or len(faces) < 1 or len(faces) > 50000 or sample.size > 1_250_000:
            raise ValueError("excede o limite da bancada; aumente --stride ou use um cache menor")
        if not np.isfinite(sample).all() or not np.issubdtype(faces.dtype, np.integer):
            raise ValueError("coordenadas ou índices inválidos")
        if faces.min() < 0 or faces.max() >= positions.shape[1]:
            raise ValueError("faces apontam para vértices inexistentes")
        frame_dt = float(np.median(np.diff(times[ids]))) if times is not None else dt * stride
        if not np.isfinite(frame_dt) or frame_dt <= 0:
            raise ValueError("tempo entre quadros inválido")
        result = {
            "format": "nedo-rollout-v1",
            "source": "zhojyu/nedo infer.py rollout.npz",
            "fps": round(1 / frame_dt, 5),
            "faces": faces.astype(np.int32).tolist(),
            "frames": sample.tolist(),
        }
    output.write_text(json.dumps(result, separators=(",", ":")), encoding="utf-8")
    return {"frames": len(result["frames"]), "vertices": positions.shape[1], "faces": len(faces), "bytes": output.stat().st_size}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--stride", type=int, default=1, help="amostrar um quadro a cada N")
    parser.add_argument("--scale", type=float, default=1, help="multiplicador de tamanho em metros")
    args = parser.parse_args()
    print(convert(args.source, args.output, args.stride, args.scale))


if __name__ == "__main__":
    main()
