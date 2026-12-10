import io
from pathlib import Path
import cv2
import numpy as np
import pymupdf
import qrcode
import pytest

from omr_worker.config import CalibrationConfig
from omr_worker.pipeline import process_scan_file


PX = 10  # 10 px/mm -> 2100x2970 canonical A4


def _build_layout_snapshot(question_count: int = 10, set_code: str = "A"):
    markers = [
        {"id": "TL", "xMm": 10, "yMm": 10, "sizeMm": 8, "cxMm": 14, "cyMm": 14},
        {"id": "TR", "xMm": 192, "yMm": 10, "sizeMm": 8, "cxMm": 196, "cyMm": 14},
        {"id": "BL", "xMm": 10, "yMm": 279, "sizeMm": 8, "cxMm": 14, "cyMm": 283},
        {"id": "BR", "xMm": 192, "yMm": 279, "sizeMm": 8, "cxMm": 196, "cyMm": 283},
    ]
    col_x = [14, 77, 140]
    questions = []
    max_page = 1

    for i in range(question_count):
        if i < 60:
            page = 1
            idx_page = i
            start_y, pitch, rows_per_col = 96.0, 8.4, 20
        else:
            page = 2
            idx_page = i - 60
            start_y, pitch, rows_per_col = 74.0, 8.2, 24
        max_page = max(max_page, page)

        col = idx_page // rows_per_col
        row = idx_page % rows_per_col
        ox = col_x[col]
        cy = round(start_y + row * pitch, 2)
        base_q = (question_count - i) if set_code == "B" else (i + 1)

        questions.append(
            {
                "printedQuestionNumber": i + 1,
                "baseQuestionNumber": base_q,
                "examQuestionId": f"eq-{base_q}",
                "page": page,
                "column": col + 1,
                "row": row + 1,
                "rowCenterYmm": cy,
                "colOriginXmm": ox,
                "bubbles": [
                    {
                        "label": lbl,
                        "cxMm": round(ox + 18.0 + opt_i * 9.5, 2),
                        "cyMm": cy,
                        "radiusMm": 2.25,
                    }
                    for opt_i, lbl in enumerate(["A", "B", "C", "D"])
                ],
            }
        )

    return {
        "pageCount": max_page,
        "paperSetCode": set_code,
        "spec": {
            "templateCode": "OMR-A4-V1-4OPT",
            "templateVersion": "1.0.0",
            "markers": markers,
        },
        "questions": questions,
    }


def _render_synthetic_omr_page(
    *,
    layout_snapshot: dict,
    omr_page: int,
    qr_payload: str,
    marks: dict,  # qno -> { label: fill_mode } where fill_mode in {"FULL", "HALF", "ERASE"}
    include_markers: bool = True,
) -> np.ndarray:
    img = np.full((297 * PX, 210 * PX, 3), 255, dtype=np.uint8)

    if include_markers:
        for m in layout_snapshot["spec"]["markers"]:
            x0, y0, s = m["xMm"] * PX, m["yMm"] * PX, m["sizeMm"] * PX
            cv2.rectangle(img, (x0, y0), (x0 + s, y0 + s), (0, 0, 0), -1)
            cv2.rectangle(img, (x0 + 22, y0 + 22), (x0 + s - 22, y0 + s - 22), (255, 255, 255), -1)
            cv2.rectangle(img, (x0 + 31, y0 + 31), (x0 + s - 31, y0 + s - 31), (0, 0, 0), -1)

    if qr_payload:
        qr = qrcode.QRCode(border=2, box_size=8, error_correction=qrcode.constants.ERROR_CORRECT_M)
        qr.add_data(qr_payload)
        qr.make(fit=True)
        qr_pil = qr.make_image(fill_color="black", back_color="white").convert("RGB")
        qr_np = cv2.cvtColor(np.asarray(qr_pil, dtype=np.uint8), cv2.COLOR_RGB2BGR)
        target_xy = (160 * PX, 45 * PX, 30 * PX) if omr_page == 1 else (168 * PX, 40 * PX, 22 * PX)
        tx, ty, ts = target_xy
        qr_resized = cv2.resize(qr_np, (ts, ts), interpolation=cv2.INTER_NEAREST)
        img[ty : ty + ts, tx : tx + ts] = qr_resized

    for q in layout_snapshot["questions"]:
        if q["page"] != omr_page:
            continue
        q_marks = marks.get(q["printedQuestionNumber"], {})
        for b in q["bubbles"]:
            cx, cy, r = int(round(b["cxMm"] * PX)), int(round(b["cyMm"] * PX)), int(round(b["radiusMm"] * PX))
            # Printed outline + thin center letter simulating real printed bubble
            cv2.circle(img, (cx, cy), r, (15, 23, 42), 3)
            cv2.putText(img, b["label"], (cx - 7, cy + 7), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (50, 50, 50), 2)

            mode = q_marks.get(b["label"])
            if mode == "FULL":
                cv2.circle(img, (cx, cy), int(r * 0.85), (12, 12, 12), -1)
            elif mode == "HALF":
                cv2.ellipse(img, (cx, cy), (int(r * 0.72), int(r * 0.72)), 0, 0, 145, (40, 40, 40), -1)
            elif mode == "ERASE":
                cv2.circle(img, (cx, cy), int(r * 0.75), (145, 145, 145), -1)

    return img


def test_clean_and_edge_bubble_classifications(tmp_path: Path):
    layout = _build_layout_snapshot(question_count=6, set_code="A")
    marks = {
        1: {"B": "FULL"},
        2: {},  # BLANK
        3: {"A": "FULL", "C": "FULL"},  # MULTIPLE_MARKS
        4: {"D": "HALF"},  # AMBIGUOUS
        5: {"B": "FULL", "A": "ERASE"},  # AMBIGUOUS (erased ghost + filled)
        6: {"C": "FULL"},
    }
    sheet_img = _render_synthetic_omr_page(
        layout_snapshot=layout,
        omr_page=1,
        qr_payload="https://omr.schooliq.in/v/omr1.tokenCleanA",
        marks=marks,
    )
    scan_path = tmp_path / "clean.png"
    cv2.imwrite(str(scan_path), sheet_img)

    def resolver(qr_text: str):
        assert "omr1.tokenCleanA" in qr_text
        return {
            "valid": True,
            "omrSheetId": "sheet-A",
            "studentExamId": "se-A",
            "studentId": "stu-A",
            "paperSetCode": "A",
            "layoutSnapshot": layout,
        }

    result = process_scan_file(
        scan_file_path=str(scan_path),
        mime_type="image/png",
        output_dir=str(tmp_path / "out"),
        calibration=CalibrationConfig(),
        qr_resolver=resolver,
    )
    page = result["pages"][0]
    assert page["status"] == "PROCESSED"
    assert page["alignmentConfidence"] >= 0.80

    by_q = {r["printed_question_number"]: r for r in page["responses"]}
    assert by_q[1]["detection_status"] == "DETECTED" and by_q[1]["detected_option"] == "B"
    assert by_q[2]["detection_status"] == "BLANK" and by_q[2]["detected_option"] is None
    assert by_q[3]["detection_status"] == "MULTIPLE_MARKS" and by_q[3]["needs_review"] is True
    assert by_q[4]["detection_status"] == "AMBIGUOUS" and by_q[4]["needs_review"] is True
    assert by_q[5]["detection_status"] == "AMBIGUOUS" and by_q[5]["needs_review"] is True
    assert by_q[6]["detection_status"] == "DETECTED" and by_q[6]["detected_option"] == "C"


@pytest.mark.parametrize("degradation", ["rotated_8deg", "upside_down", "perspective", "low_light", "shadow"])
def test_mobile_degraded_scans_align_and_detect(tmp_path: Path, degradation: str):
    layout = _build_layout_snapshot(question_count=4, set_code="B")
    marks = {1: {"A": "FULL"}, 2: {"D": "FULL"}, 3: {"C": "FULL"}, 4: {"B": "FULL"}}
    base = _render_synthetic_omr_page(
        layout_snapshot=layout,
        omr_page=1,
        qr_payload="https://omr.schooliq.in/v/omr1.tokenMobile",
        marks=marks,
    )
    h, w = base.shape[:2]

    if degradation == "rotated_8deg":
        M = cv2.getRotationMatrix2D((w / 2, h / 2), 8.0, 0.90)
        img = cv2.warpAffine(base, M, (w, h), borderValue=(220, 220, 220))
    elif degradation == "upside_down":
        img = cv2.rotate(base, cv2.ROTATE_180)
    elif degradation == "perspective":
        src = np.float32([[0, 0], [w, 0], [w, h], [0, h]])
        dst = np.float32([[90, 70], [w - 130, 120], [w - 40, h - 90], [60, h - 60]])
        H = cv2.getPerspectiveTransform(src, dst)
        img = cv2.warpPerspective(base, H, (w, h), borderValue=(200, 200, 200))
    elif degradation == "low_light":
        rng = np.random.default_rng(42)
        noise = rng.normal(0, 5, base.shape)
        img = np.clip(base.astype(np.float32) * 0.44 + 18 + noise, 0, 255).astype(np.uint8)
    else:  # shadow gradient across sheet
        xs = np.linspace(1.0, 0.36, w, dtype=np.float32)[None, :, None]
        img = np.clip(base.astype(np.float32) * xs, 0, 255).astype(np.uint8)

    scan_path = tmp_path / f"{degradation}.jpg"
    cv2.imwrite(str(scan_path), img, [cv2.IMWRITE_JPEG_QUALITY, 90])

    result = process_scan_file(
        scan_file_path=str(scan_path),
        mime_type="image/jpeg",
        output_dir=str(tmp_path / f"out_{degradation}"),
        calibration=CalibrationConfig(),
        qr_resolver=lambda _: {
            "valid": True,
            "omrSheetId": "sheet-mob",
            "studentExamId": "se-mob",
            "studentId": "stu-mob",
            "paperSetCode": "B",
            "layoutSnapshot": layout,
        },
    )
    page = result["pages"][0]
    assert page["status"] == "PROCESSED", f"{degradation} failed: {page}"
    by_q = {r["printed_question_number"]: r for r in page["responses"]}
    assert [by_q[i]["detected_option"] for i in range(1, 5)] == ["A", "D", "C", "B"]
    # Verify Set B mapped ExamQuestion IDs accurately
    assert by_q[1]["exam_question_id"] == "eq-4"
    assert by_q[4]["exam_question_id"] == "eq-1"


def test_multipage_pdf_multiple_students_and_continuation_page(tmp_path: Path):
    layout_a = _build_layout_snapshot(question_count=65, set_code="A")
    layout_b = _build_layout_snapshot(question_count=65, set_code="B")

    p1_a = _render_synthetic_omr_page(
        layout_snapshot=layout_a,
        omr_page=1,
        qr_payload="https://omr.schooliq.in/v/omr1.tokenMultiA",
        marks={1: {"A": "FULL"}, 60: {"D": "FULL"}},
    )
    p2_a = _render_synthetic_omr_page(
        layout_snapshot=layout_a,
        omr_page=2,
        qr_payload="https://omr.schooliq.in/v/omr1.tokenMultiA",
        marks={61: {"B": "FULL"}, 65: {"C": "FULL"}},
    )
    p1_b = _render_synthetic_omr_page(
        layout_snapshot=layout_b,
        omr_page=1,
        qr_payload="https://omr.schooliq.in/v/omr1.tokenMultiB",
        marks={1: {"D": "FULL"}},
    )

    doc = pymupdf.open()
    for arr in (p1_a, p2_a, p1_b):
        ok, enc = cv2.imencode(".jpg", arr, [cv2.IMWRITE_JPEG_QUALITY, 92])
        assert ok
        page = doc.new_page(width=595, height=842)
        page.insert_image(page.rect, stream=enc.tobytes())
    pdf_path = tmp_path / "batch.pdf"
    doc.save(str(pdf_path))
    doc.close()

    def resolver(qr_text: str):
        if "tokenMultiA" in qr_text:
            return {"valid": True, "omrSheetId": "sh-A", "paperSetCode": "A", "layoutSnapshot": layout_a}
        if "tokenMultiB" in qr_text:
            return {"valid": True, "omrSheetId": "sh-B", "paperSetCode": "B", "layoutSnapshot": layout_b}
        return {"valid": False, "reason": "UNKNOWN"}

    result = process_scan_file(
        scan_file_path=str(pdf_path),
        mime_type="application/pdf",
        output_dir=str(tmp_path / "out_pdf"),
        calibration=CalibrationConfig(),
        qr_resolver=resolver,
    )
    assert result["totalPages"] == 3
    pg1, pg2, pg3 = result["pages"]
    assert pg1["detectedOmrPage"] == 1 and pg1["paperSetCode"] == "A"
    assert pg2["detectedOmrPage"] == 2 and pg2["paperSetCode"] == "A"
    assert pg3["detectedOmrPage"] == 1 and pg3["paperSetCode"] == "B"

    q_pg2 = {r["printed_question_number"]: r for r in pg2["responses"]}
    assert q_pg2[61]["detected_option"] == "B"
    assert q_pg2[65]["detected_option"] == "C"


def test_missing_markers_invalid_qr_revoked_and_corrupt_files(tmp_path: Path):
    layout = _build_layout_snapshot(question_count=3, set_code="A")

    # Missing registration markers
    no_markers = _render_synthetic_omr_page(
        layout_snapshot=layout,
        omr_page=1,
        qr_payload="https://omr.schooliq.in/v/omr1.validToken",
        marks={1: {"A": "FULL"}},
        include_markers=False,
    )
    p_nm = tmp_path / "no_markers.png"
    cv2.imwrite(str(p_nm), no_markers)
    res_nm = process_scan_file(
        scan_file_path=str(p_nm),
        mime_type="image/png",
        output_dir=str(tmp_path / "o1"),
        calibration=CalibrationConfig(),
        qr_resolver=lambda _: {"valid": True, "omrSheetId": "s1", "layoutSnapshot": layout},
    )
    assert res_nm["pages"][0]["status"] == "MARKER_FAILED"

    # Revoked or cross-tenant token
    valid_img = _render_synthetic_omr_page(
        layout_snapshot=layout,
        omr_page=1,
        qr_payload="https://omr.schooliq.in/v/omr1.revokedToken",
        marks={1: {"A": "FULL"}},
    )
    p_rev = tmp_path / "revoked.png"
    cv2.imwrite(str(p_rev), valid_img)
    res_rev = process_scan_file(
        scan_file_path=str(p_rev),
        mime_type="image/png",
        output_dir=str(tmp_path / "o2"),
        calibration=CalibrationConfig(),
        qr_resolver=lambda _: {"valid": False, "reason": "SHEET_REVOKED"},
    )
    assert res_rev["pages"][0]["status"] == "QR_INVALID"
    assert res_rev["pages"][0]["qrStatus"] == "SHEET_REVOKED"

    # Missing QR completely
    no_qr = _render_synthetic_omr_page(
        layout_snapshot=layout,
        omr_page=1,
        qr_payload="",
        marks={1: {"A": "FULL"}},
    )
    p_nq = tmp_path / "no_qr.png"
    cv2.imwrite(str(p_nq), no_qr)
    res_nq = process_scan_file(
        scan_file_path=str(p_nq),
        mime_type="image/png",
        output_dir=str(tmp_path / "o3"),
        calibration=CalibrationConfig(),
        qr_resolver=lambda _: {"valid": True, "omrSheetId": "s1", "layoutSnapshot": layout},
    )
    assert res_nq["pages"][0]["status"] == "QR_INVALID"

    # Malformed file header
    bad_file = tmp_path / "corrupt.pdf"
    bad_file.write_bytes(b"NOT_A_PDF_HEADER")
    with pytest.raises(ValueError):
        process_scan_file(
            scan_file_path=str(bad_file),
            mime_type="application/pdf",
            output_dir=str(tmp_path / "o4"),
            calibration=CalibrationConfig(),
            qr_resolver=lambda _: {},
        )
