#!/usr/bin/env python3
"""Prepare a small, reproducible frame dataset from a local video.

No network calls are made. All media stays in the output directory chosen by
the operator. This is frame preparation, not camera reconstruction.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import subprocess
import tempfile
import time
from pathlib import Path

import numpy as np
from PIL import Image


MAX_VIDEO_BYTES = 2 * 1024**3
MAX_VIDEO_SECONDS = 20 * 60
MAX_FRAMES = 300


def run_checked(command: list[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(command, capture_output=True, text=True, check=True)


def probe_video(video: Path) -> dict:
    if not video.is_file() or video.stat().st_size > MAX_VIDEO_BYTES:
        raise ValueError("Vídeo inexistente ou maior que 2 GiB")
    raw = run_checked([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=codec_name,width,height,avg_frame_rate,duration",
        "-show_entries", "format=duration", "-of", "json", str(video),
    ])
    data = json.loads(raw.stdout)
    streams = data.get("streams", [])
    if not streams:
        raise ValueError("O arquivo não contém vídeo")
    stream = streams[0]
    duration = float(stream.get("duration") or data.get("format", {}).get("duration") or 0)
    width, height = int(stream["width"]), int(stream["height"])
    if not 0 < duration <= MAX_VIDEO_SECONDS or not 0 < width <= 8192 or not 0 < height <= 8192:
        raise ValueError("Duração ou resolução fora dos limites experimentais")
    return {"duration_s": duration, "width": width, "height": height,
            "codec": stream.get("codec_name", "unknown"), "bytes": video.stat().st_size}


def sharpness(path: Path) -> float:
    with Image.open(path) as image:
        gray = np.asarray(image.convert("L").resize((256, 256)), dtype=np.float32)
    lap = -4 * gray + np.roll(gray, 1, 0) + np.roll(gray, -1, 0) + np.roll(gray, 1, 1) + np.roll(gray, -1, 1)
    return float(np.var(lap[1:-1, 1:-1]))


def prepare(video: Path, output: Path, max_frames: int, candidates_per_frame: int, long_edge: int) -> dict:
    if not 2 <= max_frames <= MAX_FRAMES or not 1 <= candidates_per_frame <= 5:
        raise ValueError("Quadros ou candidatos fora dos limites")
    if not 256 <= long_edge <= 2048:
        raise ValueError("Resolução fora dos limites")
    if output.exists() and any(output.iterdir()):
        raise ValueError("A pasta de saída precisa estar vazia")
    info = probe_video(video)
    output.mkdir(parents=True, exist_ok=True)
    started = time.perf_counter()
    with tempfile.TemporaryDirectory(prefix="scan-frames-") as scratch:
        scratch_path = Path(scratch)
        sample_count = max_frames * candidates_per_frame
        sample_fps = sample_count / info["duration_s"]
        # Use fixed timestamps as the basis for every backend comparison.
        scale = f"scale='if(gte(iw,ih),min({long_edge},iw),-2)':'if(gte(ih,iw),min({long_edge},ih),-2)'"
        command = ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y",
                   "-i", str(video), "-vf", f"fps={sample_fps:.8f},{scale}",
                   "-frames:v", str(sample_count), "-q:v", "3",
                   str(scratch_path / "candidate-%05d.jpg")]
        run_checked(command)
        candidates = sorted(scratch_path.glob("candidate-*.jpg"))
        if len(candidates) < 2:
            raise RuntimeError("Menos de dois quadros decodificados")
        scores = [sharpness(frame) for frame in candidates]
        selected = []
        for bin_index in range(min(max_frames, len(candidates))):
            start = math.floor(bin_index * len(candidates) / max_frames)
            end = math.floor((bin_index + 1) * len(candidates) / max_frames)
            if start == end:
                continue
            best = max(range(start, end), key=lambda i: scores[i])
            target = output / f"frame-{len(selected):04d}.jpg"
            target.write_bytes(candidates[best].read_bytes())
            selected.append({"file": target.name,
                             "time_s_estimate": round((best + .5) / sample_fps, 4),
                             "sharpness": round(scores[best], 4)})
    with video.open("rb") as source_file:
        source_sha256 = hashlib.file_digest(source_file, "sha256").hexdigest()
    manifest = {
        "schema": "viniverso.scan.frames.v1", "coordinate_system": "not_estimated",
        "units": "unknown", "source_sha256": source_sha256,
        "source": info, "selection": {"method": "temporal_bins_laplacian_variance",
        "max_frames": max_frames, "candidates_per_frame": candidates_per_frame,
        "long_edge_px": long_edge, "candidate_count": len(candidates),
        "selected_count": len(selected)}, "frames": selected,
        "elapsed_s": round(time.perf_counter() - started, 4),
    }
    (output / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
    return manifest


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--frames", type=int, default=24)
    parser.add_argument("--candidates-per-frame", type=int, default=3)
    parser.add_argument("--long-edge", type=int, default=768)
    args = parser.parse_args()
    print(json.dumps(prepare(args.video, args.output, args.frames, args.candidates_per_frame,
                             args.long_edge), ensure_ascii=False, indent=2))
