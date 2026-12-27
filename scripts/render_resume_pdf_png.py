import json
import pathlib
import sys
from PIL import Image
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
import pymupdf

PAGE_W, PAGE_H = A4  # 595.2756 x 841.8898 pt
MARGIN_L = 42
MARGIN_R = 42
MARGIN_T = 40
MARGIN_B = 40
CONTENT_W = PAGE_W - MARGIN_L - MARGIN_R

INK_DARK = HexColor("#111827")
INK_BODY = HexColor("#1F2937")
INK_MUTED = HexColor("#4B5563")
INK_LINK = HexColor("#1D4ED8")
RULE_COLOR = HexColor("#CBD5E1")
HEADER_RULE = HexColor("#111827")

# Readable 10pt body typography per ATS review
BODY_PT = 10.0
BODY_LEAD = 13.6
META_PT = 9.5
META_LEAD = 12.6
HEADING_PT = 11.0


def register_fonts():
    win_fonts = pathlib.Path(r"C:\Windows\Fonts")
    candidates = [
        ("ResumeSans", "calibri.ttf", "calibrib.ttf", "calibrii.ttf"),
        ("ResumeSans", "arial.ttf", "arialbd.ttf", "ariali.ttf"),
    ]
    for family, reg, bold, ital in candidates:
        reg_p = win_fonts / reg
        bold_p = win_fonts / bold
        ital_p = win_fonts / ital
        if reg_p.exists() and bold_p.exists():
            pdfmetrics.registerFont(TTFont(family, str(reg_p)))
            pdfmetrics.registerFont(TTFont(f"{family}-Bold", str(bold_p)))
            if ital_p.exists():
                pdfmetrics.registerFont(TTFont(f"{family}-Italic", str(ital_p)))
                return family, f"{family}-Bold", f"{family}-Italic"
            return family, f"{family}-Bold", family
    return "Helvetica", "Helvetica-Bold", "Helvetica-Oblique"


FONT_REG, FONT_BOLD, FONT_ITAL = register_fonts()


def wrap_lines(text, font_name, font_size, max_width):
    words = text.split()
    if not words:
        return []
    lines = []
    current = words[0]
    for w in words[1:]:
        candidate = f"{current} {w}"
        if stringWidth(candidate, font_name, font_size) <= max_width:
            current = candidate
        else:
            lines.append(current)
            current = w
    lines.append(current)
    return lines


class ResumePDFBuilder:
    def __init__(self, pdf_path: pathlib.Path, data: dict):
        self.c = canvas.Canvas(str(pdf_path), pagesize=A4)
        self.c.setTitle(f"{data['personal']['name']} - Resume")
        self.c.setAuthor(data["personal"]["name"])
        self.c.setSubject(data["personal"]["targetTitle"])
        self.page_num = 1
        self.y = PAGE_H - MARGIN_T

    def new_page(self):
        self.c.showPage()
        self.page_num += 1
        self.y = PAGE_H - MARGIN_T

    def ensure_space(self, needed: float):
        if self.y - needed < MARGIN_B:
            self.new_page()

    def draw_link(self, text, url, x, y, font_name, font_size, color=INK_LINK, underline=True):
        w = stringWidth(text, font_name, font_size)
        self.c.saveState()
        self.c.setFont(font_name, font_size)
        self.c.setFillColor(color)
        self.c.drawString(x, y, text)
        if underline:
            self.c.setStrokeColor(color)
            self.c.setLineWidth(0.55)
            self.c.line(x, y - 1.3, x + w, y - 1.3)
        self.c.restoreState()
        self.c.linkURL(url, (x - 1, y - 2.5, x + w + 1, y + font_size + 1), relative=0)
        return w

    def section_heading(self, title: str, min_content_after: float = 34.0):
        # Keep heading with at least its first content block
        self.ensure_space(28 + min_content_after)
        self.y -= 9
        self.c.setFont(FONT_BOLD, HEADING_PT)
        self.c.setFillColor(INK_DARK)
        self.c.drawString(MARGIN_L, self.y, title)
        self.c.setStrokeColor(RULE_COLOR)
        self.c.setLineWidth(0.85)
        self.c.line(MARGIN_L, self.y - 3.6, PAGE_W - MARGIN_R, self.y - 3.6)
        self.y -= 17.5

    def paragraph(self, text: str, font_name=FONT_REG, font_size=BODY_PT, leading=BODY_LEAD, color=INK_BODY, x=MARGIN_L, max_w=CONTENT_W):
        lines = wrap_lines(text, font_name, font_size, max_w)
        needed = len(lines) * leading
        self.ensure_space(needed)
        self.c.setFont(font_name, font_size)
        self.c.setFillColor(color)
        for idx, line in enumerate(lines):
            self.c.drawString(x, self.y, line)
            self.y -= leading

    def bullet(self, text: str, font_size=BODY_PT, leading=BODY_LEAD, trailing_link=None):
        indent = 12
        max_w = CONTENT_W - indent
        lines = wrap_lines(text, FONT_REG, font_size, max_w)
        needed = len(lines) * leading + 2
        self.ensure_space(needed)
        self.c.setFont(FONT_BOLD, font_size)
        self.c.setFillColor(INK_DARK)
        self.c.drawString(MARGIN_L + 1, self.y, "•")
        self.c.setFont(FONT_REG, font_size)
        self.c.setFillColor(INK_BODY)
        last_line = ""
        last_y = self.y
        for idx, line in enumerate(lines):
            last_line = line
            last_y = self.y
            self.c.drawString(MARGIN_L + indent, self.y, line)
            self.y -= leading

        if trailing_link:
            prefix = " ["
            suffix = "]"
            lw = stringWidth(prefix + trailing_link["label"] + suffix, FONT_REG, META_PT)
            end_x = MARGIN_L + indent + stringWidth(last_line, FONT_REG, font_size)
            if end_x + lw <= PAGE_W - MARGIN_R:
                lx = end_x
                ly = last_y
            else:
                self.ensure_space(leading)
                lx = MARGIN_L + indent
                ly = self.y
                self.y -= META_LEAD
            self.c.setFont(FONT_REG, META_PT)
            self.c.setFillColor(INK_MUTED)
            self.c.drawString(lx, ly, prefix)
            lx += stringWidth(prefix, FONT_REG, META_PT)
            lx += self.draw_link(trailing_link["label"], trailing_link["url"], lx, ly, FONT_BOLD, META_PT, underline=True)
            self.c.setFont(FONT_REG, META_PT)
            self.c.setFillColor(INK_MUTED)
            self.c.drawString(lx, ly, suffix)
        self.y -= 2.5

    def labeled_line(self, label: str, items: str):
        full_text = f"{label}: {items}"
        label_prefix = f"{label}: "
        # Wrap while keeping bold label at start of line 1
        words = items.split()
        lines = []
        lw = stringWidth(label_prefix, FONT_BOLD, BODY_PT)
        cur = ""
        first = True
        for w in words:
            cand = w if not cur else f"{cur} {w}"
            avail = CONTENT_W - lw if first else CONTENT_W
            if stringWidth(cand, FONT_REG, BODY_PT) <= avail:
                cur = cand
            else:
                lines.append((first, cur))
                first = False
                cur = w
        if cur:
            lines.append((first, cur))
        self.ensure_space(len(lines) * BODY_LEAD + 2)
        for is_first, txt in lines:
            if is_first:
                self.c.setFont(FONT_BOLD, BODY_PT)
                self.c.setFillColor(INK_DARK)
                self.c.drawString(MARGIN_L, self.y, label_prefix)
                self.c.setFont(FONT_REG, BODY_PT)
                self.c.setFillColor(INK_BODY)
                self.c.drawString(MARGIN_L + lw, self.y, txt)
            else:
                self.c.setFont(FONT_REG, BODY_PT)
                self.c.setFillColor(INK_BODY)
                self.c.drawString(MARGIN_L, self.y, txt)
            self.y -= BODY_LEAD
        self.y -= 2.0

    def save(self):
        self.c.showPage()
        self.c.save()
        return self.page_num, self.y


def render_pdf(data: dict, pdf_path: pathlib.Path):
    pdf_path.parent.mkdir(parents=True, exist_ok=True)
    b = ResumePDFBuilder(pdf_path, data)
    personal = data["personal"]

    # 1. Header — Name and Target Title on separate lines
    b.c.setFont(FONT_BOLD, 20.0)
    b.c.setFillColor(INK_DARK)
    b.c.drawString(MARGIN_L, b.y - 16, personal["name"])
    b.y -= 32.5

    b.c.setFont(FONT_BOLD, 11.5)
    b.c.setFillColor(INK_MUTED)
    b.c.drawString(MARGIN_L, b.y, personal["targetTitle"])
    b.y -= 15.5

    # Contact line 1
    cx = MARGIN_L
    b.c.setFont(FONT_REG, 9.6)
    b.c.setFillColor(INK_BODY)
    loc_txt = f"{personal['location']}   |   {personal['phone']}   |   "
    b.c.drawString(cx, b.y, loc_txt)
    cx += stringWidth(loc_txt, FONT_REG, 9.6)
    b.draw_link(personal["email"], personal["emailHref"], cx, b.y, FONT_REG, 9.6, underline=True)
    b.y -= 13.5

    # Contact line 2
    cx = MARGIN_L
    for idx, link in enumerate(personal["links"]):
        if idx > 0:
            sep = "   |   "
            b.c.setFont(FONT_REG, 9.4)
            b.c.setFillColor(INK_MUTED)
            b.c.drawString(cx, b.y, sep)
            cx += stringWidth(sep, FONT_REG, 9.4)
        prefix = f"{link['label']}: "
        b.c.setFont(FONT_BOLD, 9.4)
        b.c.setFillColor(INK_BODY)
        b.c.drawString(cx, b.y, prefix)
        cx += stringWidth(prefix, FONT_BOLD, 9.4)
        cx += b.draw_link(link["display"], link["url"], cx, b.y, FONT_REG, 9.4, underline=True)

    b.y -= 8.0
    b.c.setStrokeColor(HEADER_RULE)
    b.c.setLineWidth(1.1)
    b.c.line(MARGIN_L, b.y, PAGE_W - MARGIN_R, b.y)
    b.y -= 10.0

    # 2. Professional Summary
    b.section_heading("PROFESSIONAL SUMMARY", 42)
    b.paragraph(data["summary"], FONT_REG, BODY_PT, BODY_LEAD, INK_BODY)
    b.y -= 6.0

    # 3. Technical Skills
    b.section_heading("TECHNICAL SKILLS", 52)
    for skill in data["skills"]:
        b.labeled_line(skill["category"], skill["items"])
    b.y -= 4.0

    # 4. Education
    b.section_heading("EDUCATION", 48)
    for edu in data["education"]:
        b.ensure_space(28)
        b.c.setFont(FONT_BOLD, 10.1)
        b.c.setFillColor(INK_DARK)
        b.c.drawString(MARGIN_L, b.y, edu["institution"])
        pw = stringWidth(edu["period"], FONT_BOLD, META_PT)
        b.c.setFont(FONT_BOLD, META_PT)
        b.c.setFillColor(INK_MUTED)
        b.c.drawString(PAGE_W - MARGIN_R - pw, b.y, edu["period"])
        b.y -= 13.0
        b.paragraph(edu["details"], FONT_REG, BODY_PT, BODY_LEAD, INK_BODY)
        b.y -= 4.5

    # 5. Project Experience
    b.section_heading("PROJECT EXPERIENCE", 80)
    for proj in data["projects"]:
        # Estimate minimum block height so title + tech + first bullet stay together
        tech_lines = wrap_lines(f"Technologies: {proj['stack']}", FONT_ITAL, META_PT, CONTENT_W)
        first_bullet_lines = wrap_lines(proj["bullets"][0], FONT_REG, BODY_PT, CONTENT_W - 12)
        min_keep = 16 + len(tech_lines) * META_LEAD + len(first_bullet_lines) * BODY_LEAD + 6
        b.ensure_space(min_keep)

        # Title + right-aligned links drawn left-to-right for natural reading order
        b.c.setFont(FONT_BOLD, 10.4)
        b.c.setFillColor(INK_DARK)
        b.c.drawString(MARGIN_L, b.y, proj["name"])

        links = proj.get("links", [])
        sep = "  |  "
        sw = stringWidth(sep, FONT_REG, META_PT)
        total_w = sum(stringWidth(l["label"], FONT_BOLD, META_PT) for l in links) + max(0, len(links) - 1) * sw
        lx = PAGE_W - MARGIN_R - total_w
        for idx, lnk in enumerate(links):
            if idx > 0:
                b.c.setFont(FONT_REG, META_PT)
                b.c.setFillColor(INK_MUTED)
                b.c.drawString(lx, b.y, sep)
                lx += sw
            lx += b.draw_link(lnk["label"], lnk["url"], lx, b.y, FONT_BOLD, META_PT, underline=True)
        b.y -= 12.8

        b.paragraph(f"Technologies: {proj['stack']}", FONT_ITAL, META_PT, META_LEAD, INK_MUTED)
        b.y -= 2.5

        for bullet in proj["bullets"]:
            b.bullet(bullet, BODY_PT, BODY_LEAD)
        b.y -= 6.5

    # 6. Leadership Experience
    b.section_heading("LEADERSHIP EXPERIENCE", 44)
    for item in data["leadership"]:
        b.ensure_space(28)
        b.c.setFont(FONT_BOLD, 10.1)
        b.c.setFillColor(INK_DARK)
        b.c.drawString(MARGIN_L, b.y, item["role"])
        if item.get("period"):
            pw = stringWidth(item["period"], FONT_BOLD, META_PT)
            b.c.setFont(FONT_BOLD, META_PT)
            b.c.setFillColor(INK_MUTED)
            b.c.drawString(PAGE_W - MARGIN_R - pw, b.y, item["period"])
        b.y -= 13.0
        for bullet in item["bullets"]:
            b.bullet(bullet, BODY_PT, BODY_LEAD)
        b.y -= 3.5

    # 7. Achievements
    b.section_heading("ACHIEVEMENTS", 50)
    for ach in data["achievements"]:
        b.bullet(ach["text"], BODY_PT, BODY_LEAD, trailing_link=ach.get("link"))
    b.y -= 4.0

    # 8. Training and Certifications
    b.section_heading("TRAINING AND CERTIFICATIONS", 64)
    for tr in data["training"]:
        b.ensure_space(28)
        b.c.setFont(FONT_BOLD, 10.0)
        b.c.setFillColor(INK_DARK)
        b.c.drawString(MARGIN_L, b.y, f"{tr['program']}  |  {tr['status']}")
        b.y -= 12.6
        if tr.get("detail"):
            b.paragraph(tr["detail"], FONT_REG, 9.7, 12.4, INK_BODY, x=MARGIN_L + 12, max_w=CONTENT_W - 12)
            b.y -= 4.5

    b.y -= 2.5
    b.c.setFont(FONT_BOLD, 10.0)
    b.c.setFillColor(INK_DARK)
    b.ensure_space(22)
    b.c.drawString(MARGIN_L, b.y, "Verified Certifications:")
    b.y -= 13.5

    for cert in data["certifications"]:
        cert_text = f"{cert['name']} ({cert['date']})"
        b.bullet(cert_text, 9.8, 12.6, trailing_link={"label": cert["linkKind"], "url": cert["url"]})

    pages, final_y = b.save()
    print(f"PDF pages={pages}, final_y={final_y:.2f} pt (bottom margin: {MARGIN_B} pt)")
    if pages > 2:
        raise RuntimeError(f"Resume exceeded 2 A4 pages! Got {pages} pages.")


def render_png(pdf_path: pathlib.Path, png_path: pathlib.Path):
    doc = pymupdf.open(str(pdf_path))
    zoom = 2.4
    images = []
    page_paths = []
    for idx, page in enumerate(doc, 1):
        pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False)
        img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        images.append(img)
        page_out = png_path.parent / f"print-page-{idx}.png"
        img.save(str(page_out), optimize=True)
        page_paths.append(str(page_out))
    doc.close()

    png_path.parent.mkdir(parents=True, exist_ok=True)
    if len(images) == 1:
        images[0].save(str(png_path), optimize=True)
    else:
        gap = 28
        bg_color = (233, 222, 210)
        total_w = max(im.width for im in images)
        total_h = sum(im.height for im in images) + gap * (len(images) - 1)
        stitched = Image.new("RGB", (total_w, total_h), bg_color)
        cy = 0
        for im in images:
            stitched.paste(im, (0, cy))
            cy += im.height + gap
        stitched.save(str(png_path), optimize=True)
    print(f"PRINT_PAGES={len(page_paths)}")
    print(f"Rendered {len(images)} page(s) to PNG: {png_path} ({images[0].width}x{images[0].height} per page)")


if __name__ == "__main__":
    data_path = pathlib.Path(sys.argv[1])
    out_pdf = pathlib.Path(sys.argv[2])
    out_png = pathlib.Path(sys.argv[3])
    resume_data = json.loads(data_path.read_text(encoding="utf-8"))
    render_pdf(resume_data, out_pdf)
    render_png(out_pdf, out_png)
