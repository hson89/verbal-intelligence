import base64
import io
import os
import re
from PIL import Image

PROJECT_DIR = "/home/antigravity/verbal-intelligence"
ARTIFACT_PATH = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/8db336b1-7f15-42bf-9b95-27c17e671b68/verba_verbal_intelligence.html"

def encode_image_data_uri(path: str, max_width: int = 1000, quality: int = 84) -> str:
    with Image.open(path) as img:
        img = img.convert("RGB")
        if img.width > max_width:
            ratio = max_width / float(img.width)
            new_h = int(img.height * ratio)
            img = img.resize((max_width, new_h), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        try:
            img.save(buf, format="WEBP", quality=quality, method=6)
            mime = "image/webp"
        except Exception:
            buf = io.BytesIO()
            img.save(buf, format="JPEG", quality=82, optimize=True)
            mime = "image/jpeg"
        b64 = base64.b64encode(buf.getvalue()).decode("ascii")
        return f"data:{mime};base64,{b64}", len(buf.getvalue()), mime

def main():
    with open(os.path.join(PROJECT_DIR, "index.html"), "r", encoding="utf-8") as f:
        html = f.read()
    with open(os.path.join(PROJECT_DIR, "styles.css"), "r", encoding="utf-8") as f:
        css = f.read()
    with open(os.path.join(PROJECT_DIR, "app.js"), "r", encoding="utf-8") as f:
        js = f.read()

    # Strip external Google Fonts links so standalone artifact has zero CSP violations
    html = re.sub(r'\s*<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\s*', '\n', html, flags=re.IGNORECASE)

    # Inline stylesheet
    html = html.replace('<link rel="stylesheet" href="styles.css" />', f'<style>\n{css}\n</style>')

    # Inline script
    html = html.replace('<script src="app.js"></script>', f'<script>\n{js}\n</script>')

    # Replace image assets with WebP/JPEG base64 data URIs
    assets_dir = os.path.join(PROJECT_DIR, "assets")
    for fname in sorted(os.listdir(assets_dir)):
        if fname.endswith((".jpg", ".jpeg", ".png")):
            full_path = os.path.join(assets_dir, fname)
            uri, raw_len, mime = encode_image_data_uri(full_path, max_width=1000, quality=84)
            target = f"assets/{fname}"
            assert target in html, f"Asset {target} not referenced in index.html"
            html = html.replace(target, uri)
            print(f"Inlined {target} -> {mime} ({raw_len // 1024} KB)")

    with open(ARTIFACT_PATH, "w", encoding="utf-8") as f:
        f.write(html)

    size_kb = os.path.getsize(ARTIFACT_PATH) / 1024
    # Verify no external stylesheet/script/img src remain
    ext_assets = re.findall(r'(?:src|href)=["\'](https?://[^"\']+\.(?:css|js|png|jpg|webp|svg))', html, flags=re.IGNORECASE)
    print(f"Standalone artifact written: {ARTIFACT_PATH} ({size_kb:.1f} KB)")
    print(f"External asset dependencies: {len(ext_assets)} {ext_assets}")
    print(f"Embedded data URI count: {html.count('data:image/')}")

if __name__ == "__main__":
    main()
