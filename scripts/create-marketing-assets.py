#!/usr/bin/env python3
"""Create the launch graphics and A4 poster from one source of truth."""

from pathlib import Path
from xml.sax.saxutils import escape

import qrcode
from PIL import Image, ImageDraw, ImageFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "marketing"
OUT.mkdir(exist_ok=True)
URL = "https://ramadanlondon.netlify.app/"
EMERALD = "#0b3b32"
EMERALD_DEEP = "#062b24"
CREAM = "#f7f2e8"
GOLD = "#c99b4d"
MINT = "#dcefe8"
INK = "#15251f"
DISCLAIMER = "No endorsement by IslamHouse, QuranEnc, HadeethEnc or any mosque is implied."

FONT_REGULAR = "/System/Library/Fonts/Supplemental/Arial.ttf"
FONT_BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
FONT_SERIF = "/System/Library/Fonts/Supplemental/Georgia.ttf"
FONT_SERIF_BOLD = "/System/Library/Fonts/Supplemental/Georgia Bold.ttf"


def qr_matrix():
    code = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=1, border=0)
    code.add_data(URL)
    code.make(fit=True)
    return code.get_matrix()


def qr_image(size: int) -> Image.Image:
    matrix = qr_matrix()
    modules = len(matrix)
    quiet = 4
    scale = max(1, size // (modules + quiet * 2))
    actual = (modules + quiet * 2) * scale
    image = Image.new("RGB", (actual, actual), "white")
    draw = ImageDraw.Draw(image)
    for y, row in enumerate(matrix):
        for x, dark in enumerate(row):
            if dark:
                draw.rectangle(
                    ((x + quiet) * scale, (y + quiet) * scale,
                     (x + quiet + 1) * scale - 1, (y + quiet + 1) * scale - 1),
                    fill=EMERALD,
                )
    return image


def font(path, size):
    return ImageFont.truetype(path, size)


def wrap(draw, text, typeface, max_width):
    words = text.split()
    lines, current = [], ""
    for word in words:
        candidate = f"{current} {word}".strip()
        if draw.textbbox((0, 0), candidate, font=typeface)[2] <= max_width:
            current = candidate
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def draw_moon(draw, xy, radius, fill=GOLD):
    x, y = xy
    draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=fill)
    draw.ellipse((x - radius * 0.35, y - radius, x + radius * 1.25, y + radius * 0.35), fill=EMERALD)
    draw.ellipse((x + radius * 1.3, y - radius * 0.48, x + radius * 1.3 + 8, y - radius * 0.48 + 8), fill=GOLD)


def draw_graphic(path: Path, width: int, height: int, variant: str):
    image = Image.new("RGB", (width, height), EMERALD)
    draw = ImageDraw.Draw(image)
    # restrained geometric detail
    for offset in range(-height, width, 150):
        draw.line((offset, 0, offset + height, height), fill="#145346", width=2)
        draw.line((offset + 70, 0, offset + height + 70, height), fill="#0e463a", width=1)
    draw.ellipse((int(width * .54), -int(height * .18), int(width * 1.02), int(height * .32)), fill="#12594b")
    draw_moon(draw, (int(width * .79), int(height * .18)), int(min(width, height) * .09))

    pad = int(width * .085)
    small = font(FONT_BOLD, max(22, int(width * .022)))
    heading = font(FONT_SERIF_BOLD, max(48, int(width * .065)))
    body = font(FONT_REGULAR, max(25, int(width * .027)))
    body_bold = font(FONT_BOLD, max(25, int(width * .027)))
    footer = font(FONT_REGULAR, max(18, int(width * .016)))
    draw.text((pad, int(height * .12)), "RAMADAN LONDON  ·  2027", fill=GOLD, font=small)
    draw.text((pad, int(height * .23)), "A calmer Ramadan,\nright in your pocket.", fill=CREAM, font=heading, spacing=10)
    y = int(height * .48)
    body_lines = [
        "Free tools for London Muslims",
        "Prayer times · Quran · hadiths · duas",
        "Ramadan planning · private progress",
    ]
    for index, line in enumerate(body_lines):
        draw.text((pad, y + index * int(height * .045)), line, fill=CREAM if index == 0 else "#c5ddd2", font=body_bold if index == 0 else body)

    qr_side = int(min(width, height) * (0.24 if variant == "story" else 0.27))
    qr = qr_image(qr_side)
    qr_x = width - pad - qr.width
    qr_y = height - pad - qr.height - int(height * .09)
    draw.rounded_rectangle((qr_x - 18, qr_y - 18, qr_x + qr.width + 18, qr_y + qr.height + 18), radius=20, fill=CREAM)
    image.paste(qr, (qr_x, qr_y))
    draw.text((pad, height - pad - int(height * .08)), "Scan to open  ·  ramadanlondon.netlify.app", fill=CREAM, font=body_bold)
    draw.text((pad, height - pad), DISCLAIMER, fill="#a9c5bb", font=footer)
    image.save(path, quality=96, optimize=True)


def make_svg(path: Path, width: int, height: int, variant: str):
    matrix = qr_matrix()
    qr_size = int(min(width, height) * (0.27 if variant != "story" else 0.24))
    qr_x = width - int(width * .085) - qr_size
    qr_y = height - int(height * .085) - qr_size - int(height * .09)
    module = qr_size / len(matrix)
    qr_rects = []
    for y, row in enumerate(matrix):
        for x, dark in enumerate(row):
            if dark:
                qr_rects.append(f'<rect x="{qr_x + x * module:.2f}" y="{qr_y + y * module:.2f}" width="{module + .2:.2f}" height="{module + .2:.2f}" fill="{EMERALD}"/>')
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">
  <title>Ramadan London 2027 promotional graphic</title>
  <rect width="{width}" height="{height}" fill="{EMERALD}"/>
  <g stroke="#145346" stroke-width="2" opacity=".7">{''.join(f'<path d="M {offset} 0 L {offset + height} {height}"/>' for offset in range(-height, width, 150))}</g>
  <ellipse cx="{width*.78}" cy="{height*.07}" rx="{width*.24}" ry="{height*.25}" fill="#12594b"/>
  <circle cx="{width*.79}" cy="{height*.18}" r="{min(width,height)*.09}" fill="{GOLD}"/>
  <circle cx="{width*.86}" cy="{height*.10}" r="{min(width,height)*.09}" fill="{EMERALD}"/>
  <text x="{width*.085}" y="{height*.16}" fill="{GOLD}" font-family="Arial,sans-serif" font-size="{max(22,int(width*.022))}" font-weight="700" letter-spacing="2">RAMADAN LONDON  ·  2027</text>
  <text x="{width*.085}" y="{height*.31}" fill="{CREAM}" font-family="Georgia,serif" font-size="{max(48,int(width*.065))}" font-weight="700">A calmer Ramadan,</text>
  <text x="{width*.085}" y="{height*.39}" fill="{CREAM}" font-family="Georgia,serif" font-size="{max(48,int(width*.065))}" font-weight="700">right in your pocket.</text>
  <text x="{width*.085}" y="{height*.54}" fill="{CREAM}" font-family="Arial,sans-serif" font-size="{max(25,int(width*.027))}" font-weight="700">Free tools for London Muslims</text>
  <text x="{width*.085}" y="{height*.585}" fill="#c5ddd2" font-family="Arial,sans-serif" font-size="{max(25,int(width*.027))}">Prayer times · Quran · hadiths · duas</text>
  <text x="{width*.085}" y="{height*.63}" fill="#c5ddd2" font-family="Arial,sans-serif" font-size="{max(25,int(width*.027))}">Ramadan planning · private progress</text>
  <rect x="{qr_x-18}" y="{qr_y-18}" width="{qr_size+36}" height="{qr_size+36}" rx="20" fill="{CREAM}"/>
  {''.join(qr_rects)}
  <text x="{width*.085}" y="{height*.91}" fill="{CREAM}" font-family="Arial,sans-serif" font-size="{max(25,int(width*.027))}" font-weight="700">Scan to open  ·  ramadanlondon.netlify.app</text>
  <text x="{width*.085}" y="{height*.95}" fill="#a9c5bb" font-family="Arial,sans-serif" font-size="{max(18,int(width*.016))}">{escape(DISCLAIMER)}</text>
</svg>'''
    path.write_text(svg, encoding="utf-8")


def make_pdf(path: Path):
    pdfmetrics.registerFont(TTFont("RLArial", FONT_REGULAR))
    pdfmetrics.registerFont(TTFont("RLArialBold", FONT_BOLD))
    pdfmetrics.registerFont(TTFont("RLGeorgia", FONT_SERIF))
    pdfmetrics.registerFont(TTFont("RLGeorgiaBold", FONT_SERIF_BOLD))
    width, height = A4
    c = canvas.Canvas(str(path), pagesize=A4)
    c.setFillColor(HexColor(EMERALD))
    c.rect(0, 0, width, height, fill=1, stroke=0)
    c.setStrokeColor(HexColor("#145346"))
    c.setLineWidth(1.5)
    for offset in range(-int(height), int(width), 54):
        c.line(offset, 0, offset + height, height)
    c.setFillColor(HexColor(GOLD))
    c.circle(width * .78, height * .85, 45, fill=1, stroke=0)
    c.setFillColor(HexColor(EMERALD))
    c.circle(width * .84, height * .9, 45, fill=1, stroke=0)
    pad = 46
    c.setFillColor(HexColor(GOLD))
    c.setFont("RLArialBold", 11)
    c.drawString(pad, height - 72, "RAMADAN LONDON  ·  2027")
    c.setFillColor(HexColor(CREAM))
    c.setFont("RLGeorgiaBold", 32)
    c.drawString(pad, height - 142, "A calmer Ramadan,")
    c.drawString(pad, height - 182, "right in your pocket.")
    c.setFillColor(HexColor(CREAM))
    c.setFont("RLArialBold", 15)
    c.drawString(pad, height - 260, "Free tools for London Muslims")
    c.setFillColor(HexColor("#c5ddd2"))
    c.setFont("RLArial", 13)
    for index, line in enumerate(["Prayer times  ·  Quran  ·  hadiths  ·  duas", "Ramadan planning  ·  private progress"]):
        c.drawString(pad, height - 290 - index * 23, line)
    qr = qr_image(260)
    qr_path = OUT / "_qr.png"
    qr.save(qr_path)
    c.setFillColor(HexColor(CREAM))
    c.roundRect(width - pad - 170, 190, 170, 170, 12, fill=1, stroke=0)
    c.drawImage(str(qr_path), width - pad - 155, 205, width=140, height=140, preserveAspectRatio=True, mask="auto")
    c.setFillColor(HexColor(CREAM))
    c.setFont("RLArialBold", 14)
    c.drawString(pad, 150, "Scan to open  ·  ramadanlondon.netlify.app")
    c.setFillColor(HexColor("#a9c5bb"))
    c.setFont("RLArial", 8.5)
    c.drawString(pad, 84, DISCLAIMER)
    c.drawString(pad, 66, "Free to use. No account required. Your personal progress stays in your browser.")
    c.save()


def main():
    specs = {
        "ramadan-london-instagram-square": (1080, 1080, "square"),
        "ramadan-london-instagram-story": (1080, 1920, "story"),
        "ramadan-london-whatsapp": (1200, 1200, "square"),
    }
    for name, (width, height, variant) in specs.items():
        make_svg(OUT / f"{name}.svg", width, height, variant)
        draw_graphic(OUT / f"{name}.png", width, height, variant)
    make_pdf(OUT / "ramadan-london-a4-poster.pdf")
    (OUT / "_qr.png").unlink(missing_ok=True)


if __name__ == "__main__":
    main()
