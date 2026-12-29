#!/usr/bin/env python3
"""Static QA for the promotional kit and outreach tables."""

import csv
import subprocess
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
MARKETING = ROOT / "marketing"
URL = "https://ramadanlondon.netlify.app/"


def main():
    expected_images = {
        "ramadan-london-instagram-square.png": (1080, 1080),
        "ramadan-london-instagram-story.png": (1080, 1920),
        "ramadan-london-whatsapp.png": (1200, 1200),
    }
    for name, size in expected_images.items():
        image = Image.open(MARKETING / name)
        assert image.size == size, (name, image.size)
        assert image.mode == "RGB", (name, image.mode)
    for path in MARKETING.glob("*.svg"):
        text = path.read_text(encoding="utf-8")
        assert URL in text or "ramadanlondon.netlify.app" in text, path
        assert "No endorsement" in text, path
    pdf_path = MARKETING / "ramadan-london-a4-poster.pdf"
    pdf_info = subprocess.run(["pdfinfo", str(pdf_path)], check=True, capture_output=True, text=True).stdout
    assert "Pages:           1" in pdf_info, pdf_info
    assert "Page size:       595.276 x 841.89 pts (A4)" in pdf_info, pdf_info

    with (ROOT / "growth/outreach/london-mosques.csv").open(newline="", encoding="utf-8") as f:
        mosque_rows = list(csv.DictReader(f))
    with (ROOT / "growth/outreach/university-islamic-societies.csv").open(newline="", encoding="utf-8") as f:
        society_rows = list(csv.DictReader(f))
    assert len(mosque_rows) == 50, len(mosque_rows)
    assert len(society_rows) == 20, len(society_rows)
    assert len({row["organisation"] for row in mosque_rows}) == 50
    assert len({row["society"] + row["university"] for row in society_rows}) == 20
    for row in mosque_rows + society_rows:
        source = row.get("verification_source", "")
        assert source.startswith("https://"), row
        assert row.get("verified_on") == "2026-12-29", row
    print(f"growth assets verified: {len(expected_images)} PNGs, {len(list(MARKETING.glob('*.svg')))} SVGs, 1 PDF proof, {len(mosque_rows)} mosques, {len(society_rows)} societies")


if __name__ == "__main__":
    main()
