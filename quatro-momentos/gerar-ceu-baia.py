"""Reduz e corrige a luminosidade do panorama CC0 usado na bancada da baía.

Uso: python gerar-ceu-baia.py /caminho/belfast_sunset_puresky.jpg
Fonte e autores: veja NUVENS-BAIA.md. Requer Pillow e NumPy apenas para gerar o asset.
"""

from pathlib import Path
import sys

import numpy as np
from PIL import Image


SOURCE = Path(sys.argv[1])
OUTPUT = Path(__file__).parent / "jogo/ceu/belfast-sunset-puresky-2k.webp"

image = Image.open(SOURCE).convert("RGB").resize((2048, 1024), Image.Resampling.LANCZOS)
srgb = np.asarray(image, dtype=np.float32) / 255.0
linear = np.where(srgb <= 0.04045, srgb / 12.92, ((srgb + 0.055) / 1.055) ** 2.4)
lifted = linear ** 0.4
graded = np.where(lifted <= 0.0031308, 12.92 * lifted, 1.055 * lifted ** (1 / 2.4) - 0.055)
pixels = np.uint8(np.clip(np.round(graded * 255), 0, 255))
Image.fromarray(pixels, "RGB").save(OUTPUT, "WEBP", quality=90, method=6)
print(f"{OUTPUT}: {OUTPUT.stat().st_size} bytes")
