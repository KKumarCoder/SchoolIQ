from dataclasses import dataclass
from typing import Optional, Tuple
import cv2
import numpy as np
import zxingcpp


@dataclass
class QrDetectionResult:
    detected: bool
    raw_payload: Optional[str] = None
    confidence: float = 0.0
    method: str = ""
    rotation_hint_deg: int = 0
    bbox: Optional[Tuple[int, int, int, int]] = None  # x, y, w, h


def _try_zxing(gray: np.ndarray) -> Optional[Tuple[str, Tuple[int, int, int, int]]]:
    barcodes = zxingcpp.read_barcodes(
        gray,
        formats=zxingcpp.BarcodeFormat.QRCode,
        try_rotate=True,
        try_downscale=True,
    )
    for b in barcodes:
        text = (b.text or "").strip()
        if text:
            pos = b.position
            xs = [pos.top_left.x, pos.top_right.x, pos.bottom_right.x, pos.bottom_left.x]
            ys = [pos.top_left.y, pos.top_right.y, pos.bottom_right.y, pos.bottom_left.y]
            x0, y0 = max(0, int(min(xs))), max(0, int(min(ys)))
            x1, y1 = int(max(xs)), int(max(ys))
            return text, (x0, y0, max(1, x1 - x0), max(1, y1 - y0))
    return None


def _try_cv2_qr(gray: np.ndarray) -> Optional[str]:
    detector = cv2.QRCodeDetector()
    text, _, _ = detector.detectAndDecode(gray)
    if text and text.strip():
        return text.strip()
    return None


def _enhance_for_qr(gray: np.ndarray) -> np.ndarray:
    clahe = cv2.createCLAHE(clipLimit=2.5, tileGridSize=(8, 8))
    enhanced = clahe.apply(gray)
    return enhanced


def _infer_coarse_rotation(
    bbox: Tuple[int, int, int, int], img_w: int, img_h: int
) -> int:
    """Canonical SchoolIQ QR sits in Upper-Right (x > 0.5W, y < 0.48H). Infer 90/180/270 if elsewhere."""
    cx = bbox[0] + bbox[2] * 0.5
    cy = bbox[1] + bbox[3] * 0.5
    right = cx >= 0.5 * img_w
    top = cy <= 0.5 * img_h
    if right and top:
        return 0
    if right and not top:
        return 270
    if not right and not top:
        return 180
    return 90


def detect_qr_code(bgr_image: np.ndarray) -> QrDetectionResult:
    """Multi-pass QR detector supporting crisp scans, tilted phone photos, low light, and 90/180/270 rotation."""
    gray = cv2.cvtColor(bgr_image, cv2.COLOR_BGR2GRAY)
    h, w = gray.shape[:2]

    # Pass 1: Full grayscale image with zxing-cpp (handles rotation + skew)
    hit = _try_zxing(gray)
    if hit:
        return QrDetectionResult(
            detected=True,
            raw_payload=hit[0],
            confidence=0.98,
            method="zxing_full",
            rotation_hint_deg=_infer_coarse_rotation(hit[1], w, h),
            bbox=hit[1],
        )

    # Pass 2: CLAHE contrast enhancement (handles shadows and dim camera scans)
    enhanced = _enhance_for_qr(gray)
    hit = _try_zxing(enhanced)
    if hit:
        return QrDetectionResult(
            detected=True,
            raw_payload=hit[0],
            confidence=0.92,
            method="zxing_clahe",
            rotation_hint_deg=_infer_coarse_rotation(hit[1], w, h),
            bbox=hit[1],
        )

    # Pass 3: Upscaled 2x top-right quadrant ROI (where SchoolIQ QR is located)
    roi = enhanced[int(0.05 * h) : int(0.40 * h), int(0.45 * w) : int(0.99 * w)]
    if roi.size > 0:
        roi_2x = cv2.resize(roi, None, fx=2.0, fy=2.0, interpolation=cv2.INTER_CUBIC)
        hit = _try_zxing(roi_2x)
        if hit:
            rx, ry, rw, rh = hit[1]
            bbox = (
                int(0.45 * w + rx / 2.0),
                int(0.05 * h + ry / 2.0),
                max(1, int(rw / 2.0)),
                max(1, int(rh / 2.0)),
            )
            return QrDetectionResult(
                detected=True,
                raw_payload=hit[0],
                confidence=0.88,
                method="zxing_roi_2x",
                rotation_hint_deg=0,
                bbox=bbox,
            )

        cv2_text = _try_cv2_qr(roi_2x)
        if cv2_text:
            return QrDetectionResult(
                detected=True,
                raw_payload=cv2_text,
                confidence=0.82,
                method="opencv_roi_2x",
                rotation_hint_deg=0,
            )

    # Pass 4: Explicit 90/180/270 orientation check on binary adaptive pass
    adaptive = cv2.adaptiveThreshold(
        enhanced, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 35, 8
    )
    rotations = [
        (0, None),
        (90, cv2.ROTATE_90_CLOCKWISE),
        (180, cv2.ROTATE_180),
        (270, cv2.ROTATE_90_COUNTERCLOCKWISE),
    ]
    for deg, rot_code in rotations:
        candidate = adaptive if rot_code is None else cv2.rotate(adaptive, rot_code)
        hit = _try_zxing(candidate)
        if hit:
            return QrDetectionResult(
                detected=True,
                raw_payload=hit[0],
                confidence=0.84,
                method=f"zxing_adaptive_rot_{deg}",
                rotation_hint_deg=deg,
            )

    return QrDetectionResult(detected=False, confidence=0.0, method="none")
