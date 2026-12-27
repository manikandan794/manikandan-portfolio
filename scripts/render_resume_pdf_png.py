import json
import pathlib
import sys
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen import canvas
import pymupdf

PAGE_W, PAGE_H = A4  # 595.2756 x 841.8898 pt
MARGIN_L = 36
MARGIN_R = 36
MARGIN_T = 28
MARGIN_B = 24
CONTENT_W = PAGE_W - MARGIN_L - MARGIN_R

INK_DARK = HexColor("#111827")
INK_BODY = HexColor("#1F2937")
INK_MUTED = HexColor("#4B5563")
INK_LINK = HexColor("#1D4ED8")
RULE_COLOR = HexColor("#CBD5E1")
HEADER_RULE = HexColor("#111827")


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


def draw_inline_link(c, text, url, x, y, font_name, font_size, color=INK_LINK, underline=False):
    w = stringWidth(text, font_name, font_size)
    c.saveState()
    c.setFont(font_name, font_size)
    c.setFillColor(color)
    c.drawString(x, y, text)
    if underline:
        c.setStrokeColor(color)
        c.setLineWidth(0.55)
        c.line(x, y - 1.3, x + w, y - 1.3)
    c.restoreState()
    c.linkURL(url, (x - 1, y - 2.5, x + w + 1, y + font_size + 1), relative=0)
    return w


def draw_section_heading(c, title, y):
    y -= 6
    c.setFont(FONT_BOLD, 9.6)
    c.setFillColor(INK_DARK)
    c.drawString(MARGIN_L, y, title)
    c.setStrokeColor(RULE_COLOR)
    c.setLineWidth(0.75)
    c.line(MARGIN_L, y - 3.2, PAGE_W - MARGIN_R, y - 3.2)
    return y - 13.5


def draw_wrapped_paragraph(c, text, x, y, max_width, font_name, font_size, leading, color=INK_BODY):
    c.setFont(font_name, font_size)
    c.setFillColor(color)
    lines = wrap_lines(text, font_name, font_size, max_width)
    for idx, line in enumerate(lines):
        c.drawString(x, y, line)
        if idx < len(lines) - 1:
            y -= leading
    return y


def draw_bullet(c, text, x, y, max_width, font_name, font_size, leading, color=INK_BODY):
    bullet_char = "•"
    indent = 10
    c.setFont(FONT_BOLD, font_size)
    c.setFillColor(INK_DARK)
    c.drawString(x + 1, y, bullet_char)
    y_end = draw_wrapped_paragraph(
        c, text, x + indent, y, max_width - indent, font_name, font_size, leading, color
    )
    return y_end - leading


def render_pdf(data: dict, pdf_path: pathlib.Path):
    pdf_path.parent.mkdir(parents=True, exist_ok=True)
    c = canvas.Canvas(str(pdf_path), pagesize=A4)
    c.setTitle(f"{data['personal']['name']} - Resume")
    c.setAuthor(data["personal"]["name"])
    c.setSubject(data["personal"]["targetTitle"])

    y = PAGE_H - MARGIN_T
    personal = data["personal"]

    # 1. Name & Target Title
    c.setFont(FONT_BOLD, 17.5)
    c.setFillColor(INK_DARK)
    c.drawString(MARGIN_L, y - 14, personal["name"])

    title_str = personal["targetTitle"]
    c.setFont(FONT_BOLD, 10.5)
    c.setFillColor(INK_MUTED)
    title_w = stringWidth(title_str, FONT_BOLD, 10.5)
    c.drawString(PAGE_W - MARGIN_R - title_w, y - 12.5, title_str)

    y -= 27.5
    # Contact line 1: Location | Phone | Email
    cx = MARGIN_L
    c.setFont(FONT_REG, 8.7)
    c.setFillColor(INK_BODY)
    loc_txt = f"{personal['location']}   |   {personal['phone']}   |   "
    c.drawString(cx, y, loc_txt)
    cx += stringWidth(loc_txt, FONT_REG, 8.7)
    cx += draw_inline_link(c, personal["email"], personal["emailHref"], cx, y, FONT_REG, 8.7, underline=True)

    y -= 12.2
    # Contact line 2: Portfolio | LinkedIn | GitHub
    cx = MARGIN_L
    for idx, link in enumerate(personal["links"]):
        if idx > 0:
            sep = "   |   "
            c.setFont(FONT_REG, 8.7)
            c.setFillColor(INK_MUTED)
            c.drawString(cx, y, sep)
            cx += stringWidth(sep, FONT_REG, 8.7)
        prefix = f"{link['label']}: "
        c.setFont(FONT_BOLD, 8.7)
        c.setFillColor(INK_BODY)
        c.drawString(cx, y, prefix)
        cx += stringWidth(prefix, FONT_BOLD, 8.7)
        cx += draw_inline_link(c, link["display"], link["url"], cx, y, FONT_REG, 8.7, underline=True)

    y -= 6.5
    c.setStrokeColor(HEADER_RULE)
    c.setLineWidth(1.0)
    c.line(MARGIN_L, y, PAGE_W - MARGIN_R, y)
    y -= 6.5

    # 2. Professional Summary
    y = draw_section_heading(c, "PROFESSIONAL SUMMARY", y)
    y = draw_wrapped_paragraph(c, data["summary"], MARGIN_L, y, CONTENT_W, FONT_REG, 8.85, 11.2, INK_BODY)
    y -= 7.5

    # 3. Technical Skills
    y = draw_section_heading(c, "TECHNICAL SKILLS", y)
    for skill in data["skills"]:
        label = f"{skill['category']}: "
        lw = stringWidth(label, FONT_BOLD, 8.7)
        c.setFont(FONT_BOLD, 8.7)
        c.setFillColor(INK_DARK)
        c.drawString(MARGIN_L, y, label)
        # Check if fits on single line
        if lw + stringWidth(skill["items"], FONT_REG, 8.7) <= CONTENT_W:
            c.setFont(FONT_REG, 8.7)
            c.setFillColor(INK_BODY)
            c.drawString(MARGIN_L + lw, y, skill["items"])
            y -= 11.2
        else:
            y = draw_wrapped_paragraph(
                c, skill["items"], MARGIN_L + lw, y, CONTENT_W - lw, FONT_REG, 8.7, 10.8, INK_BODY
            )
            y -= 11.2
    y -= 2.5

    # 4. Education
    y = draw_section_heading(c, "EDUCATION", y)
    for edu in data["education"]:
        inst_line = f"{edu['institution']} — {edu['location']}"
        c.setFont(FONT_BOLD, 9.0)
        c.setFillColor(INK_DARK)
        c.drawString(MARGIN_L, y, inst_line)

        pw = stringWidth(edu["period"], FONT_BOLD, 8.6)
        c.setFont(FONT_BOLD, 8.6)
        c.setFillColor(INK_MUTED)
        c.drawString(PAGE_W - MARGIN_R - pw, y, edu["period"])

        y -= 11.0
        deg_line = edu["degree"]
        c.setFont(FONT_REG, 8.65)
        c.setFillColor(INK_BODY)
        c.drawString(MARGIN_L, y, deg_line)
        if edu.get("metric"):
            mw = stringWidth(edu["metric"], FONT_BOLD, 8.65)
            c.setFont(FONT_BOLD, 8.65)
            c.setFillColor(INK_DARK)
            c.drawString(PAGE_W - MARGIN_R - mw, y, edu["metric"])
        y -= 12.2
    y -= 1.5

    # 5. Project Experience
    y = draw_section_heading(c, "PROJECT EXPERIENCE", y)
    for proj in data["projects"]:
        cx = MARGIN_L
        title_text = proj["name"]
        if proj.get("role"):
            title_text = f"{title_text} ({proj['role']})"
        c.setFont(FONT_BOLD, 9.1)
        c.setFillColor(INK_DARK)
        c.drawString(cx, y, title_text)

        # Right-aligned clickable project links (drawn left-to-right for natural PDF reading order)
        links = proj.get("links", [])
        sep = "  |  "
        sw = stringWidth(sep, FONT_REG, 8.3)
        total_links_w = sum(stringWidth(l["label"], FONT_BOLD, 8.3) for l in links) + max(0, len(links) - 1) * sw
        lx = PAGE_W - MARGIN_R - total_links_w
        for l_idx, lnk in enumerate(links):
            if l_idx > 0:
                c.setFont(FONT_REG, 8.3)
                c.setFillColor(INK_MUTED)
                c.drawString(lx, y, sep)
                lx += sw
            lx += draw_inline_link(c, lnk["label"], lnk["url"], lx, y, FONT_BOLD, 8.3, underline=True)

        y -= 10.6
        c.setFont(FONT_ITAL, 8.35)
        c.setFillColor(INK_MUTED)
        c.drawString(MARGIN_L, y, f"Technologies: {proj['stack']}")
        y -= 10.6

        for bullet in proj["bullets"]:
            y = draw_bullet(c, bullet, MARGIN_L, y, CONTENT_W, FONT_REG, 8.6, 10.4, INK_BODY)
        y -= 2.2

    if data.get("additionalProjects"):
        c.setFont(FONT_BOLD, 8.6)
        c.setFillColor(INK_DARK)
        c.drawString(MARGIN_L, y, "Additional Deployed & Open-Source Projects:")
        y -= 10.8
        for ap in data["additionalProjects"]:
            cx = MARGIN_L
            c.setFont(FONT_BOLD, 8.55)
            c.setFillColor(INK_DARK)
            c.drawString(cx + 1, y, "•")
            cx += 10
            title_part = f"{ap['name']} "
            c.setFont(FONT_BOLD, 8.55)
            c.setFillColor(INK_DARK)
            c.drawString(cx, y, title_part)
            cx += stringWidth(title_part, FONT_BOLD, 8.55)
            stack_part = f"({ap['stack']})"
            c.setFont(FONT_REG, 8.5)
            c.setFillColor(INK_BODY)
            c.drawString(cx, y, stack_part)
            # Right-aligned clickable link inside margins
            lw = stringWidth(ap["link"]["label"], FONT_BOLD, 8.3)
            draw_inline_link(
                c,
                ap["link"]["label"],
                ap["link"]["url"],
                PAGE_W - MARGIN_R - lw,
                y,
                FONT_BOLD,
                8.3,
                underline=True,
            )
            y -= 10.8
        y -= 1.0

    # 6. Leadership Experience
    y = draw_section_heading(c, "LEADERSHIP EXPERIENCE", y)
    for item in data["leadership"]:
        head = f"{item['role']} — {item['organization']}"
        c.setFont(FONT_BOLD, 8.85)
        c.setFillColor(INK_DARK)
        c.drawString(MARGIN_L, y, head)
        if item.get("period"):
            pw = stringWidth(item["period"], FONT_BOLD, 8.4)
            c.setFont(FONT_BOLD, 8.4)
            c.setFillColor(INK_MUTED)
            c.drawString(PAGE_W - MARGIN_R - pw, y, item["period"])
        y -= 10.5
        for bullet in item["bullets"]:
            y = draw_bullet(c, bullet, MARGIN_L, y, CONTENT_W, FONT_REG, 8.55, 10.2, INK_BODY)
        y -= 1.0

    # 7. Achievements
    y = draw_section_heading(c, "ACHIEVEMENTS", y)
    for ach in data["achievements"]:
        y = draw_bullet(c, ach, MARGIN_L, y, CONTENT_W, FONT_REG, 8.55, 10.3, INK_BODY)
    y -= 1.5

    # 8. Training & Certifications
    y = draw_section_heading(c, "TRAINING AND CERTIFICATIONS", y)
    for tr in data["training"]:
        head = f"{tr['program']}  |  {tr['status']}"
        c.setFont(FONT_BOLD, 8.65)
        c.setFillColor(INK_DARK)
        c.drawString(MARGIN_L, y, head)
        y -= 10.4
        if tr.get("details"):
            y = draw_wrapped_paragraph(c, tr["details"], MARGIN_L + 10, y, CONTENT_W - 10, FONT_REG, 8.45, 10.1, INK_BODY)
            y -= 10.8
    for cert in data["certifications"]:
        y = draw_bullet(c, cert, MARGIN_L, y, CONTENT_W, FONT_REG, 8.45, 10.1, INK_BODY)

    print(f"Final Y cursor position: {y:.2f} pt (bottom margin: {MARGIN_B} pt)")
    if y < MARGIN_B:
        raise RuntimeError(f"Resume content overflowed single A4 page! final y={y:.2f} < {MARGIN_B}")

    c.showPage()
    c.save()


def render_png(pdf_path: pathlib.Path, png_path: pathlib.Path):
    doc = pymupdf.open(str(pdf_path))
    if len(doc) != 1:
        raise RuntimeError(f"Expected 1 PDF page, got {len(doc)}")
    page = doc[0]
    # 200+ DPI clean crisp A4 PNG (~1655 x 2340 px)
    zoom = 2.78
    pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False)
    png_path.parent.mkdir(parents=True, exist_ok=True)
    pix.save(str(png_path))
    doc.close()


if __name__ == "__main__":
    data_path = pathlib.Path(sys.argv[1])
    out_pdf = pathlib.Path(sys.argv[2])
    out_png = pathlib.Path(sys.argv[3])
    resume_data = json.loads(data_path.read_text(encoding="utf-8"))
    render_pdf(resume_data, out_pdf)
    render_png(out_pdf, out_png)
    print("Generated PDF & PNG successfully:", out_pdf, out_png)
