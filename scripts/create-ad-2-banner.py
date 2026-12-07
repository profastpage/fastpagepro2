import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

def create_ad_2_banner():
    width, height = 1080, 1080
    banner = Image.new("RGBA", (width, height), (11, 15, 25, 255))
    draw = ImageDraw.Draw(banner)

    # 1. Background subtle dark gradient
    for y in range(height):
        ratio = y / height
        r = int(10 + ratio * 14)
        g = int(15 + ratio * 22)
        b = int(28 + ratio * 32)
        draw.line([(0, y), (width, y)], fill=(r, g, b))

    # Glow effect top-center (cyan/blue)
    glow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow)
    glow_draw.ellipse([width//2 - 380, -140, width//2 + 380, 320], fill=(14, 165, 233, 40))
    glow = glow.filter(ImageFilter.GaussianBlur(85))
    banner = Image.alpha_composite(banner, glow)
    draw = ImageDraw.Draw(banner)

    # Fonts
    font_path_bold = "C:/Windows/Fonts/segoeuib.ttf"
    font_brand = ImageFont.truetype(font_path_bold, 20) if os.path.exists(font_path_bold) else ImageFont.load_default()
    font_title = ImageFont.truetype(font_path_bold, 42) if os.path.exists(font_path_bold) else ImageFont.load_default()
    font_price = ImageFont.truetype(font_path_bold, 36) if os.path.exists(font_path_bold) else ImageFont.load_default()
    font_badge = ImageFont.truetype(font_path_bold, 17) if os.path.exists(font_path_bold) else ImageFont.load_default()
    font_footer = ImageFont.truetype(font_path_bold, 21) if os.path.exists(font_path_bold) else ImageFont.load_default()
    font_cta = ImageFont.truetype(font_path_bold, 24) if os.path.exists(font_path_bold) else ImageFont.load_default()

    # Top Brand Pill
    pill_text = "⚡ FASTPAGE PRO | DESARROLLO CORPORATIVO"
    bbox = draw.textbbox((0, 0), pill_text, font=font_brand)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    px, py = width // 2 - tw // 2, 35
    draw.rounded_rectangle([px - 20, py - 6, px + tw + 20, py + th + 6], radius=15, fill=(30, 41, 59, 230), outline=(56, 189, 248, 255), width=2)
    draw.text((px, py), pill_text, fill=(56, 189, 248), font=font_brand)

    # Main Title
    title = "PÁGINAS WEB PARA EMPRESAS"
    t_bbox = draw.textbbox((0, 0), title, font=font_title)
    draw.text((width // 2 - (t_bbox[2] - t_bbox[0]) // 2, 78), title, fill=(255, 255, 255), font=font_title)

    # Price Tag Banner
    price_tag = "DESDE S/ 700 PEN | LLAVE EN MANO"
    p_bbox = draw.textbbox((0, 0), price_tag, font=font_price)
    pw, ph = p_bbox[2] - p_bbox[0], p_bbox[3] - p_bbox[1]
    ppx = width // 2 - pw // 2
    ppy = 140
    draw.rounded_rectangle([ppx - 24, ppy - 8, ppx + pw + 24, ppy + ph + 8], radius=12, fill=(16, 185, 129, 240), outline=(52, 211, 153), width=2)
    draw.text((ppx, ppy), price_tag, fill=(255, 255, 255), font=font_price)

    # 4 Mockup Cards (2x2 grid) - Using the 4 requested projects
    projects = [
        {"path": "public/catalogo-whatsapp/hotel-puno-terra-desktop.jpg", "category": "HOTELES Y TURISMO"},
        {"path": "public/catalogo-whatsapp/femar-logistics-desktop.jpg", "category": "LOGÍSTICA Y TRANSPORTE"},
        {"path": "public/catalogo-whatsapp/amc-soluciones-peru-desktop.jpg", "category": "CONSULTORÍA Y SERVICIOS"},
        {"path": "public/catalogo-whatsapp/gincana-club-campestre-desktop.jpg", "category": "CLUBES Y EVENTOS"},
    ]

    card_w, card_h = 475, 305
    coords = [
        (50, 220),       # Top Left
        (555, 220),      # Top Right
        (50, 560),       # Bottom Left
        (555, 560)       # Bottom Right
    ]

    for i, proj in enumerate(projects):
        cx, cy = coords[i]
        
        card = Image.new("RGBA", (card_w, card_h), (17, 24, 39, 255))
        cdraw = ImageDraw.Draw(card)
        
        # Browser header
        header_h = 32
        cdraw.rectangle([0, 0, card_w, header_h], fill=(30, 41, 59, 255))
        cdraw.ellipse([14, 11, 24, 21], fill=(239, 68, 68))
        cdraw.ellipse([30, 11, 40, 21], fill=(245, 158, 11))
        cdraw.ellipse([46, 11, 56, 21], fill=(16, 185, 129))

        cat_bbox = cdraw.textbbox((0, 0), proj["category"], font=font_badge)
        cdraw.text((card_w - (cat_bbox[2] - cat_bbox[0]) - 16, 8), proj["category"], fill=(203, 213, 225), font=font_badge)

        # Image load and crop
        if os.path.exists(proj["path"]):
            img = Image.open(proj["path"]).convert("RGBA")
            target_w = card_w
            target_h = card_h - header_h
            scale = max(target_w / img.width, target_h / img.height)
            resized = img.resize((int(img.width * scale), int(img.height * scale)), Image.Resampling.LANCZOS)
            cropped = resized.crop((0, 0, target_w, target_h))
            card.paste(cropped, (0, header_h))

        cdraw.rectangle([0, 0, card_w - 1, card_h - 1], outline=(51, 65, 85, 255), width=2)
        banner.paste(card, (cx, cy))

    # Bottom Feature Pills
    features = [
        "🌐 Dominio .com y Correos",
        "⚡ Carga Rápida y SSL",
        "📲 Botón WhatsApp Directo"
    ]
    f_total_text = "   •   ".join(features)
    f_bbox = draw.textbbox((0, 0), f_total_text, font=font_footer)
    draw.text((width // 2 - (f_bbox[2] - f_bbox[0]) // 2, 895), f_total_text, fill=(226, 232, 240), font=font_footer)

    # CTA Button
    btn_x1, btn_y1 = 60, 945
    btn_x2, btn_y2 = width - 60, 1035
    draw.rounded_rectangle([btn_x1, btn_y1, btn_x2, btn_y2], radius=18, fill=(37, 99, 235), outline=(96, 165, 250), width=3)
    
    cta_text = "👉 TOCA 'ENVIAR MENSAJE' Y ELIGE EL MODELO PARA TU NEGOCIO"
    c_bbox = draw.textbbox((0, 0), cta_text, font=font_cta)
    draw.text((width // 2 - (c_bbox[2] - c_bbox[0]) // 2, btn_y1 + (btn_y2 - btn_y1) // 2 - (c_bbox[3] - c_bbox[1]) // 2 - 2), cta_text, fill=(255, 255, 255), font=font_cta)

    output_path = "public/images/ads/anuncio-catalogo-b2b-700.png"
    banner.convert("RGB").save(output_path, "PNG", quality=95)
    print(f"Banner 2 generated successfully: {output_path}")

if __name__ == "__main__":
    create_ad_2_banner()
