#!/usr/bin/env python3
"""Reproducible, sparse two-view SfM diagnostic; not a complete scanner.

Input images must be an ordered sequence from the same capture. Camera focal
length is assumed, so geometry and scale are not metrically valid.
"""

from __future__ import annotations

import argparse
import json
import time
from pathlib import Path

import cv2
import numpy as np


def save_cloud(path: Path, points: np.ndarray, colors: np.ndarray) -> None:
    with path.open("w", encoding="ascii") as out:
        out.write("ply\nformat ascii 1.0\n")
        out.write(f"element vertex {len(points)}\n")
        out.write("property float x\nproperty float y\nproperty float z\n")
        out.write("property uchar red\nproperty uchar green\nproperty uchar blue\nend_header\n")
        for p, c in zip(points, colors):
            out.write(f"{p[0]:.6f} {p[1]:.6f} {p[2]:.6f} {int(c[0])} {int(c[1])} {int(c[2])}\n")


def run(frames_dir: Path, output: Path, pairs: list[tuple[int, int]],
        focal_height_ratio: float = 1.2, mask_threshold: int = 15) -> dict:
    frames = sorted(frames_dir.glob("frame-*.jpg"))
    if not frames or max(max(pair) for pair in pairs) >= len(frames):
        raise ValueError("Pares fora do conjunto de imagens")
    output.mkdir(parents=True, exist_ok=True)
    sift = cv2.SIFT_create(nfeatures=5000, contrastThreshold=.02)
    matcher = cv2.BFMatcher(cv2.NORM_L2)
    features = {}
    images = {}
    started = time.perf_counter()
    for index in sorted(set(i for pair in pairs for i in pair)):
        image = cv2.imread(str(frames[index]))
        if image is None:
            raise ValueError(f"Imagem inválida: {frames[index]}")
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        mask = cv2.erode((gray > mask_threshold).astype(np.uint8) * 255,
                         np.ones((3, 3), np.uint8))
        features[index] = sift.detectAndCompute(gray, mask)
        images[index] = image
    feature_s = time.perf_counter() - started
    height, width = next(iter(images.values())).shape[:2]
    focal = focal_height_ratio * height
    K = np.array([[focal, 0, width / 2], [0, focal, height / 2], [0, 0, 1]], dtype=np.float64)
    results = []
    for a, b in pairs:
        started = time.perf_counter()
        key_a, desc_a = features[a]
        key_b, desc_b = features[b]
        row = {"pair": [a, b], "matches": 0, "pose_inliers": 0,
               "positive_depth_points": 0, "median_reprojection_px": None,
               "status": "insufficient_matches"}
        if desc_a is not None and desc_b is not None and len(desc_a) >= 8 and len(desc_b) >= 8:
            matches = [u for u, v in matcher.knnMatch(desc_a, desc_b, k=2)
                       if u.distance < 0.75 * v.distance]
            row["matches"] = len(matches)
            if len(matches) >= 8:
                p = np.float32([key_a[m.queryIdx].pt for m in matches])
                q = np.float32([key_b[m.trainIdx].pt for m in matches])
                E, inliers = cv2.findEssentialMat(p, q, K, method=cv2.RANSAC,
                                                  prob=.999, threshold=2.0)
                if E is not None and inliers is not None and np.count_nonzero(inliers) >= 5:
                    count, R, t, pose = cv2.recoverPose(E, p, q, K, mask=inliers)
                    row["pose_inliers"] = int(count)
                    if count >= 2:
                        keep = pose.ravel().astype(bool)
                        p, q = p[keep], q[keep]
                        P1 = K @ np.c_[np.eye(3), np.zeros(3)]
                        P2 = K @ np.c_[R, t]
                        homog = cv2.triangulatePoints(P1, P2, p.T, q.T)
                        xyz = (homog[:3] / homog[3]).T
                        second_z = (R @ xyz.T + t).T[:, 2]
                        projected = []
                        for P in (P1, P2):
                            h = (P @ np.c_[xyz, np.ones(len(xyz))].T).T
                            projected.append(h[:, :2] / h[:, 2, None])
                        err = (np.linalg.norm(projected[0] - p, axis=1) +
                               np.linalg.norm(projected[1] - q, axis=1)) / 2
                        good = np.isfinite(xyz).all(axis=1) & (xyz[:, 2] > 0) & (second_z > 0) & (err < 3)
                        rgb = np.array([images[a][min(height - 1, max(0, int(y))),
                                                 min(width - 1, max(0, int(x))), ::-1] for x, y in p])
                        save_cloud(output / f"pair-{a}-{b}.ply", xyz[good], rgb[good])
                        row["positive_depth_points"] = int(good.sum())
                        row["median_reprojection_px"] = float(np.median(err[good])) if good.any() else None
                        row["status"] = "sparse_only" if good.any() else "no_valid_points"
        row["elapsed_s"] = round(time.perf_counter() - started, 4)
        results.append(row)
    report = {"method": "SIFT + essential matrix + two-view triangulation",
              "scope": "diagnostic_only_not_complete_sfm", "frames": len(frames),
              "resolution": [width, height], "focal_assumed_px": focal,
              "focal_height_ratio": focal_height_ratio, "mask_threshold": mask_threshold,
              "feature_extraction_s": round(feature_s, 4), "pairs": results,
              "units": "arbitrary", "poses": "pairwise_only_no_global_bundle_adjustment"}
    (output / "report.json").write_text(json.dumps(report, indent=2) + "\n")
    return report


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("frames_dir", type=Path)
    ap.add_argument("output", type=Path)
    ap.add_argument("--pairs", default="0:1,0:2,1:3,10:12,46:48")
    ap.add_argument("--focal-height-ratio", type=float, default=1.2)
    ap.add_argument("--mask-threshold", type=int, default=15)
    args = ap.parse_args()
    pairs = [tuple(int(x) for x in item.split(":")) for item in args.pairs.split(",")]
    if any(len(p) != 2 or p[0] < 0 or p[1] <= p[0] for p in pairs):
        ap.error("Formato de pares inválido")
    print(json.dumps(run(args.frames_dir, args.output, pairs, args.focal_height_ratio,
                         args.mask_threshold), indent=2))
