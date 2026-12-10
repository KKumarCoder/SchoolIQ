from dataclasses import dataclass, asdict
from typing import Any, Dict


@dataclass(frozen=True)
class CalibrationConfig:
    filled_threshold: float = 0.42
    empty_threshold: float = 0.11
    ambiguous_min_threshold: float = 0.12
    min_marker_confidence: float = 0.55
    min_qr_confidence: float = 0.50
    render_dpi: int = 220
    canonical_px_per_mm: float = 10.0
    page_width_mm: float = 210.0
    page_height_mm: float = 297.0

    @property
    def canonical_width_px(self) -> int:
        return int(round(self.page_width_mm * self.canonical_px_per_mm))

    @property
    def canonical_height_px(self) -> int:
        return int(round(self.page_height_mm * self.canonical_px_per_mm))

    @classmethod
    def from_dict(cls, raw: Dict[str, Any] | None) -> "CalibrationConfig":
        if not raw:
            return cls()
        return cls(
            filled_threshold=float(raw.get("filledThreshold", raw.get("filled_threshold", 0.42))),
            empty_threshold=float(raw.get("emptyThreshold", raw.get("empty_threshold", 0.11))),
            ambiguous_min_threshold=float(
                raw.get("ambiguousMinThreshold", raw.get("ambiguous_min_threshold", 0.12))
            ),
            min_marker_confidence=float(
                raw.get("minMarkerConfidence", raw.get("min_marker_confidence", 0.55))
            ),
            min_qr_confidence=float(raw.get("minQrConfidence", raw.get("min_qr_confidence", 0.50))),
            render_dpi=int(raw.get("renderDpi", raw.get("render_dpi", 220))),
        )

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)
