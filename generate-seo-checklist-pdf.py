#!/usr/bin/env python3
"""
Generate the lead-magnet asset: a print-friendly, branded "50-Point SEO Audit
Checklist" PDF used by /free-seo-checklist.

Output: frontend/public/resources/seo-audit-checklist.pdf
Run:    python generate-seo-checklist-pdf.py   (requires: pip install reportlab)

Design: light background for printability, TechGeekStudio brand accents
(mint #0AFF9D, violet #7B2FFF, pink #FF3CAC), real tick-boxes, scoring guide,
and a CTA back to the free audit.
"""
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from reportlab.platypus import (
    BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle,
    KeepTogether,
)

# ── Brand palette ────────────────────────────────────────────────────────────
MINT = colors.HexColor("#0AFF9D")
MINT_DK = colors.HexColor("#06b873")
VIOLET = colors.HexColor("#7B2FFF")
PINK = colors.HexColor("#FF3CAC")
INK = colors.HexColor("#0D1117")
GREY = colors.HexColor("#5B6470")
LIGHT = colors.HexColor("#F4F6F8")
BORDER = colors.HexColor("#C7CED6")

OUT = os.path.join(os.path.dirname(__file__), "frontend", "public", "resources", "seo-audit-checklist.pdf")
SITE = "techgeekstudio.com"

# ── Checklist content (50 actionable points across 6 sections) ───────────────
SECTIONS = [
    ("01", "Technical SEO", MINT_DK, [
        "Site serves over HTTPS with a valid SSL certificate (no mixed content)",
        "A single canonical domain — www vs non-www and http vs https all 301 to one version",
        "XML sitemap exists at /sitemap.xml and is submitted in Google Search Console",
        "robots.txt is present and does not accidentally block important pages",
        "No broken internal links or 404s on key pages (crawl with Screaming Frog)",
        "Redirect chains are kept to a single hop (no A→B→C)",
        "Canonical tags are set correctly on duplicate or parameterised URLs",
        "Site is mobile-friendly and passes Google's Mobile-Friendly Test",
        "Structured data (Organization, Breadcrumb, FAQ, Article) is valid in the Rich Results Test",
        "Core Web Vitals pass: LCP < 2.5s, INP < 200ms, CLS < 0.1 on mobile",
    ]),
    ("02", "On-Page SEO", VIOLET, [
        "Every page has one unique, descriptive H1 tag",
        "Title tags are unique, 50–60 characters, and front-load the primary keyword",
        "Meta descriptions are unique, 140–160 characters, and earn the click",
        "Primary keyword appears in the title, H1, URL, and first 100 words",
        "Heading hierarchy is logical (H1 → H2 → H3) and not used for styling",
        "Image filenames and ALT text are descriptive and include relevant keywords",
        "Internal links use descriptive, keyword-rich anchor text (not 'click here')",
        "URLs are short, lowercase, hyphen-separated, and free of stop-words",
        "Open Graph and Twitter Card tags render a correct preview when shared",
        "No keyword cannibalisation — one page targets each primary query",
    ]),
    ("03", "Content & Keywords", PINK, [
        "Keyword research maps real search intent (informational vs commercial)",
        "Each priority page targets a primary keyword plus a cluster of related terms",
        "Cornerstone / pillar pages are 1,500+ words and genuinely comprehensive",
        "Content demonstrates first-hand experience and expertise (Google E-E-A-T)",
        "Thin, outdated, or duplicate pages are pruned, merged, or refreshed",
        "Content is organised into topic clusters that interlink to a pillar page",
        "FAQs answer real 'People Also Ask' questions for the target query",
        "A publishing cadence keeps the site fresh and builds topical authority",
    ]),
    ("04", "Off-Page & Authority", MINT_DK, [
        "You know your current referring-domain count and Domain Authority baseline",
        "Backlink profile is free of toxic / spammy links (disavow if needed)",
        "An active link-earning system runs (HARO, digital PR, guest posts)",
        "Competitor backlink gaps are identified and pursued",
        "Brand is cited consistently (name, address, phone) across the web",
        "Unlinked brand mentions are reclaimed as backlinks",
        "Linkable assets (data studies, tools, guides) exist to attract links",
    ]),
    ("05", "Local SEO", VIOLET, [
        "Google Business Profile is claimed, complete, and category-optimised",
        "NAP (Name, Address, Phone) is identical across every directory and citation",
        "Location / service-area pages exist for each city you target",
        "Reviews are generated consistently and responded to (aim for 4.5★+)",
        "LocalBusiness structured data is implemented with geo-coordinates",
        "Listed in relevant local and industry directories",
    ]),
    ("06", "UX, Speed & Conversion", PINK, [
        "Pages load in under 3 seconds on mobile (test on real 4G)",
        "Images are compressed and served in next-gen formats (WebP/AVIF)",
        "A clear primary call-to-action is visible above the fold on key pages",
        "Forms are short — every extra field reduces conversion",
        "Trust signals (reviews, logos, guarantees) appear near conversion points",
        "Click-to-call and WhatsApp are one tap away on mobile",
        "Navigation is simple and the most valuable pages are ≤ 2 clicks deep",
        "Analytics + conversion tracking (GA4) fire on every key action",
        "No intrusive pop-ups that harm mobile usability or rankings",
    ]),
]

# ── Styles ───────────────────────────────────────────────────────────────────
styles = getSampleStyleSheet()
item_style = ParagraphStyle("item", parent=styles["Normal"], fontName="Helvetica",
                            fontSize=9.5, leading=13, textColor=INK)
intro_style = ParagraphStyle("intro", parent=styles["Normal"], fontName="Helvetica",
                             fontSize=10.5, leading=16, textColor=GREY)
brand_style = ParagraphStyle("brand", fontName="Helvetica-Bold", fontSize=11,
                             textColor=MINT_DK)
title_style = ParagraphStyle("title", fontName="Helvetica-Bold", fontSize=24,
                            leading=27, textColor=INK)
sub_style = ParagraphStyle("sub", fontName="Helvetica", fontSize=10.5, leading=14,
                           textColor=GREY)
sec_num_style = ParagraphStyle("secnum", fontName="Helvetica-Bold", fontSize=13,
                               textColor=colors.white)
sec_title_style = ParagraphStyle("sectitle", fontName="Helvetica-Bold", fontSize=12.5,
                                 textColor=colors.white)
score_h = ParagraphStyle("scoreh", fontName="Helvetica-Bold", fontSize=12, textColor=INK,
                         spaceAfter=4)
cta_title = ParagraphStyle("ctatitle", fontName="Helvetica-Bold", fontSize=13,
                           textColor=colors.white, alignment=TA_CENTER, leading=17)
cta_body = ParagraphStyle("ctabody", fontName="Helvetica", fontSize=9.5,
                          textColor=colors.white, alignment=TA_CENTER, leading=14)

PAGE_W, PAGE_H = A4
L_MARGIN = R_MARGIN = 16 * mm
CONTENT_W = PAGE_W - L_MARGIN - R_MARGIN


def check_row(text):
    """One checklist line: a small empty tick-box + the item text."""
    box = Table([[""]], colWidths=[10], rowHeights=[10])
    box.setStyle(TableStyle([
        ("BOX", (0, 0), (-1, -1), 0.9, GREY),
        ("ROUNDEDCORNERS", [1, 1, 1, 1]),
    ]))
    row = Table([[box, Paragraph(text, item_style)]], colWidths=[20, CONTENT_W - 20])
    row.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 1),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
        ("LEFTPADDING", (0, 0), (0, 0), 0),
    ]))
    return row


def section_header(num, title, color):
    bar = Table([[Paragraph(num, sec_num_style), Paragraph(title.upper(), sec_title_style)]],
                colWidths=[26, CONTENT_W - 26], rowHeights=[24])
    bar.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), color),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (0, 0), 10),
        ("LEFTPADDING", (1, 0), (1, 0), 6),
        ("TEXTCOLOR", (0, 0), (-1, -1), colors.white),
    ]))
    return bar


def build():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)

    def on_page(canvas, doc):
        canvas.saveState()
        # top accent rule
        canvas.setStrokeColor(MINT)
        canvas.setLineWidth(2)
        canvas.line(L_MARGIN, PAGE_H - 10 * mm, PAGE_W - R_MARGIN, PAGE_H - 10 * mm)
        # footer
        canvas.setFont("Helvetica", 8)
        canvas.setFillColor(GREY)
        canvas.drawString(L_MARGIN, 9 * mm, f"{SITE}  ·  Free 50-Point SEO Audit Checklist")
        canvas.drawRightString(PAGE_W - R_MARGIN, 9 * mm, f"Page {doc.page}")
        canvas.restoreState()

    frame = Frame(L_MARGIN, 13 * mm, CONTENT_W, PAGE_H - 13 * mm - 14 * mm, id="main")
    doc = BaseDocTemplate(OUT, pagesize=A4, leftMargin=L_MARGIN, rightMargin=R_MARGIN,
                          topMargin=14 * mm, bottomMargin=13 * mm,
                          title="50-Point SEO Audit Checklist — TechGeekStudio",
                          author="TechGeekStudio")
    doc.addPageTemplates([PageTemplate(id="all", frames=[frame], onPage=on_page)])

    story = []
    story.append(Paragraph("TECHGEEKSTUDIO", brand_style))
    story.append(Spacer(1, 6))
    story.append(Paragraph("The 50-Point SEO Audit Checklist", title_style))
    story.append(Spacer(1, 8))
    story.append(Paragraph(
        "The exact framework our team runs before any growth engagement. Work through it "
        "section by section, tick what you already have, and your gaps become your roadmap. "
        "Most sites we review fail 15–20 of these — each one is a ranking and revenue "
        "opportunity left on the table.", intro_style))
    story.append(Spacer(1, 10))

    for num, title, color, items in SECTIONS:
        block = [section_header(num, title, color), Spacer(1, 4)]
        for it in items:
            block.append(check_row(it))
        # keep a section header with at least its first few items
        story.append(KeepTogether(block[:4]))
        for row in block[4:]:
            story.append(row)
        story.append(Spacer(1, 8))

    # ── Scoring guide ─────────────────────────────────────────────────────────
    score_tbl = Table([
        [Paragraph("Score yourself", score_h)],
        [Paragraph("<b>40–50 ticked</b> — Strong foundation. Focus on authority (links) and content depth to win competitive terms.", item_style)],
        [Paragraph("<b>25–39 ticked</b> — Solid but leaking. Fix the technical and on-page gaps first for quick wins.", item_style)],
        [Paragraph("<b>Under 25 ticked</b> — Significant opportunity. A structured 90-day plan will move the needle fast.", item_style)],
    ], colWidths=[CONTENT_W])
    score_tbl.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), LIGHT),
        ("BOX", (0, 0), (-1, -1), 0.8, BORDER),
        ("LEFTPADDING", (0, 0), (-1, -1), 14),
        ("RIGHTPADDING", (0, 0), (-1, -1), 14),
        ("TOPPADDING", (0, 0), (0, 0), 12),
        ("TOPPADDING", (0, 1), (-1, -1), 4),
        ("BOTTOMPADDING", (0, -1), (-1, -1), 12),
    ]))
    story.append(KeepTogether([score_tbl]))
    story.append(Spacer(1, 14))

    # ── CTA ─────────────────────────────────────────────────────────────────--
    cta = Table([
        [Paragraph("Want us to do this audit for you — free?", cta_title)],
        [Paragraph(f"Get a professional, AI-assisted SEO &amp; growth audit of your site at "
                   f"<b>{SITE}/free-audit</b> — detailed findings and a prioritised 90-day plan, no cost.", cta_body)],
    ], colWidths=[CONTENT_W])
    cta.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), INK),
        ("LEFTPADDING", (0, 0), (-1, -1), 18),
        ("RIGHTPADDING", (0, 0), (-1, -1), 18),
        ("TOPPADDING", (0, 0), (0, 0), 14),
        ("BOTTOMPADDING", (0, -1), (-1, -1), 14),
        ("TOPPADDING", (0, 1), (-1, 1), 4),
    ]))
    story.append(KeepTogether([cta]))

    doc.build(story)
    size = os.path.getsize(OUT)
    print(f"OK  wrote {OUT}  ({size:,} bytes)")


if __name__ == "__main__":
    build()
