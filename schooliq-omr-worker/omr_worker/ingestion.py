from dataclasses import dataclass
from pathlib import Path
from typing import List
import io
import cv2
import numpy as np
from PIL import Image, ImageOps
import pymupdf

ALLOWED_MIME_TYPES = {
    "application/pdf",
    "image/jpeg",
    "image/jpg",
    "image/png",
}

MAX_SCAN_SIZE_BYTES = 25 * 1024 * 1024  # 25 MB
MAX_PDF_PAGES = 100
MIN_IMAGE_DIM = 400


@dataclass
class IngestedPage:
    page_index: int  # 1-based page index in uploaded file
    bgr_image: np.ndarray


def validate_file_header(data: bytes, mime_type: str, file_name: str) -> str:
    if not data:
        raise ValueError("Uploaded file is empty.")
    if len(data) > MAX_SCAN_SIZE_BYTES:
        raise ValueError(
            f"File exceeds {MAX_SCAN_SIZE_BYTES // (1024 * 1024)} MB limit."
        )

    norm_mime = (mime_type or "").lower().strip()
    ext = Path(file_name or "").suffix.lower()

    if data[:5] == b"%PDF-" or norm_mime == "application/pdf" or ext == ".pdf":
        if data[:5] != b"%PDF-":
            raise ValueError("Invalid or corrupt PDF header.")
        return "application/pdf"

    if data[:3] == b"\xff\xd8\xff" or norm_mime in {"image/jpeg", "image/jpg"} or ext in {".jpg", ".jpeg"}:
        if data[:3] != b"\xff\xd8\xff":
            raise ValueError("Invalid or corrupt JPEG header.")
        return "image/jpeg"

    if data[:8] == b"\x89PNG\r\n\x1a\n" or norm_mime == "image/png" or ext == ".png":
        if data[:8] != b"\x89PNG\r\n\x1a\n":
            raise ValueError("Invalid or corrupt PNG header.")
        return "image/png"

    raise ValueError(
        f"Unsupported scan file type ({mime_type or ext or 'unknown'}). Allowed: PDF, JPG, PNG."
    )


def _decode_image_bytes(data: bytes) -> np.ndarray:
    try:
        pil_img = Image.open(io.BytesIO(data))
        pil_img = ImageOps.exif_transpose(pil_img).convert("RGB")
        rgb = np.asarray(pil_img, dtype=np.uint8)
        bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
    except Exception as exc:
        raise ValueError(f"Failed to decode scan image: {exc}") from exc

    h, w = bgr.shape[:2]
    if min(h, w) < MIN_IMAGE_DIM:
        raise ValueError(
            f"Scan image resolution ({w}x{h}) is too low (minimum {MIN_IMAGE_DIM}px)."
        )
    return bgr


def load_scan_pages(
    file_path: str,
    mime_type: str = "",
    render_dpi: int = 220,
    max_pages: int = MAX_PDF_PAGES,
) -> List[IngestedPage]:
    path = Path(file_path)
    if not path.is_file():
        raise ValueError(f"Scan file not found: {file_path}")

    data = path.read_bytes()
    canonical_mime = validate_file_header(data, mime_type, path.name)

    if canonical_mime in {"image/jpeg", "image/png"}:
        return [IngestedPage(page_index=1, bgr_image=_decode_image_bytes(data))]

    try:
        doc = pymupdf.open(stream=data, filetype="pdf")
    except Exception as exc:
        raise ValueError(f"Unable to open PDF document: {exc}") from exc

    try:
        if doc.page_count == 0:
            raise ValueError("Uploaded PDF contains 0 pages.")
        if doc.page_count > max_pages:
            raise ValueError(
                f"PDF has {doc.page_count} pages, exceeding limit of {max_pages} pages per upload."
            )

        zoom = render_dpi / 72.0
        matrix = pymupdf.Matrix(zoom, zoom)
        pages: List[IngestedPage] = []

        for idx in range(doc.page_count):
            page = doc.load_page(idx)
            pix = page.get_pixmap(matrix=matrix, colorspace=pymupdf.csRGB, alpha=False)
            rgb = np.frombuffer(pix.samples, dtype=np.uint8).reshape(
                pix.height, pix.width, 3
            )
            bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
            pages.append(IngestedPage(page_index=idx + 1, bgr_image=bgr))

        return pages
    finally:
        doc.close()
