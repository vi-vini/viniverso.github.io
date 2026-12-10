"""Gera a variante de nuvens recortadas a partir de dois panoramas CC0 do Poly Haven.

Uso: python gerar-ceu-baia-composto.py farm_field_puresky.jpg belfast_sunset_puresky.jpg
Fontes, autores e licença: NUVENS-BAIA.md. Requer Pillow e NumPy apenas na geração.
"""

from pathlib import Path
import sys

import numpy as np
from PIL import Image, ImageFilter


if len(sys.argv) != 3:
    raise SystemExit(f"Uso: python {Path(__file__).name} FARM_JPG BELFAST_JPG")


def grade(path):
    image = Image.open(path).convert("RGB").resize((2048, 1024), Image.Resampling.LANCZOS)
    srgb = np.asarray(image, dtype=np.float32) / 255.0
    linear = np.where(srgb <= 0.04045, srgb / 12.92, ((srgb + 0.055) / 1.055) ** 2.4)
    lifted = linear ** 0.4
    graded = np.where(lifted <= 0.0031308, 12.92 * lifted, 1.055 * lifted ** (1 / 2.4) - 0.055)
    return np.uint8(np.clip(np.round(graded * 255), 0, 255))


# A fotografia Farm fornece a forma das nuvens. Uma transferência ampla de cor
# aproxima sua luz do pôr do sol Belfast sem apagar os contornos locais.
farm = grade(sys.argv[1])
belfast = grade(sys.argv[2])
farm_wide = np.asarray(Image.fromarray(farm).filter(ImageFilter.GaussianBlur(85)), dtype=np.float32)
belfast_wide = np.asarray(Image.fromarray(belfast).filter(ImageFilter.GaussianBlur(85)), dtype=np.float32)
pixels = np.uint8(np.clip(farm.astype(np.float32) + 0.82 * (belfast_wide - farm_wide), 0, 255))
output = Path(__file__).parent / "jogo/ceu/farm-belfast-puresky-2k.webp"
Image.fromarray(pixels, "RGB").save(output, "WEBP", quality=90, method=6)
print(f"{output}: {output.stat().st_size} bytes")
