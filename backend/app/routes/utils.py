import re
import requests
from flask import Blueprint, request, jsonify
from urllib.parse import urljoin

from app.auth_utils import vendor_required

bp = Blueprint("utils", __name__, url_prefix="/api/utils")

REQUEST_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/124.0 Safari/537.36"
    )
}

_META_TAG_RE = re.compile(r"<meta[^>]+>", re.IGNORECASE)
_ATTR_RE = re.compile(r'([a-zA-Z:_-]+)\s*=\s*"([^"]*)"|([a-zA-Z:_-]+)\s*=\s*\'([^\']*)\'')
_TITLE_RE = re.compile(r"<title[^>]*>(.*?)</title>", re.IGNORECASE | re.DOTALL)
_IMG_RE = re.compile(r'<img[^>]+src=["\']([^"\']+)["\']', re.IGNORECASE)


def _parse_attrs(tag_html):
    attrs = {}
    for m in _ATTR_RE.finditer(tag_html):
        if m.group(1):
            attrs[m.group(1).lower()] = m.group(2)
        elif m.group(3):
            attrs[m.group(3).lower()] = m.group(4)
    return attrs


@bp.get("/fetch-preview")
@vendor_required
def fetch_preview():
    """Given a product page URL, fetch it server-side (avoids browser CORS)
    and extract an og:image / twitter:image (or first <img>) plus a title,
    so a seller can paste a link and get an automatic product preview."""
    url = request.args.get("url", "").strip()
    if not url:
        return jsonify({"detail": "url is required"}), 400
    if not re.match(r"^https?://", url, re.IGNORECASE):
        url = "https://" + url

    try:
        resp = requests.get(url, headers=REQUEST_HEADERS, timeout=8, stream=True)
        resp.raise_for_status()
        # Only read a bounded chunk -- we only need <head>, not the whole page.
        html_bytes = b""
        for chunk in resp.iter_content(chunk_size=8192):
            html_bytes += chunk
            if len(html_bytes) > 300_000:
                break
        html = html_bytes.decode(resp.encoding or "utf-8", errors="ignore")
    except requests.exceptions.RequestException as e:
        return jsonify({"detail": f"Could not fetch that URL: {str(e)}"}), 400

    image = None
    title = None
    description = None

    for tag in _META_TAG_RE.findall(html):
        attrs = _parse_attrs(tag)
        prop = attrs.get("property") or attrs.get("name")
        content = attrs.get("content")
        if not prop or not content:
            continue
        prop = prop.lower()
        if prop in ("og:image", "og:image:url", "twitter:image", "twitter:image:src") and not image:
            image = content
        elif prop in ("og:title", "twitter:title") and not title:
            title = content
        elif prop in ("og:description", "twitter:description", "description") and not description:
            description = content

    if not image:
        img_match = _IMG_RE.search(html)
        if img_match:
            image = img_match.group(1)

    if not title:
        title_match = _TITLE_RE.search(html)
        if title_match:
            title = re.sub(r"\s+", " ", title_match.group(1)).strip()

    if image:
        image = urljoin(url, image)

    if not image:
        return jsonify({"detail": "No preview image found on that page"}), 404

    return jsonify({"image": image, "title": title, "description": description, "source_url": url})
