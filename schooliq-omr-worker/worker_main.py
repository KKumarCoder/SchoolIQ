import argparse
import json
import sys
from pathlib import Path

from omr_worker.config import CalibrationConfig
from omr_worker.pipeline import (
    make_backend_qr_resolver,
    make_stdio_qr_resolver,
    process_scan_file,
)


def main() -> int:
    parser = argparse.ArgumentParser(description="SchoolIQ OMR CV Processing Worker")
    parser.add_argument("--manifest", required=True, help="Path to JSON job manifest")
    parser.add_argument(
        "--stdio-rpc",
        action="store_true",
        help="Verify QR tokens via HMAC-signed stdin/stdout RPC with NestJS",
    )
    args = parser.parse_args()

    manifest = json.loads(Path(args.manifest).read_text(encoding="utf-8"))
    calibration = CalibrationConfig.from_dict(manifest.get("calibrationConfig"))

    if args.stdio_rpc or manifest.get("transport") == "stdio":
        qr_resolver = make_stdio_qr_resolver(
            worker_secret=manifest["workerSecret"],
            job_id=manifest["jobId"],
            tenant_id=manifest["tenantId"],
            exam_id=manifest["examId"],
        )
    else:
        qr_resolver = make_backend_qr_resolver(
            backend_url=manifest["backendUrl"],
            worker_secret=manifest["workerSecret"],
            job_id=manifest["jobId"],
            tenant_id=manifest["tenantId"],
            exam_id=manifest["examId"],
        )

    result = process_scan_file(
        scan_file_path=manifest["scanFilePath"],
        mime_type=manifest.get("mimeType", ""),
        output_dir=manifest["outputDir"],
        calibration=calibration,
        qr_resolver=qr_resolver,
    )

    output_json_path = manifest.get("resultJsonPath")
    if output_json_path:
        Path(output_json_path).write_text(json.dumps(result), encoding="utf-8")
    else:
        print(json.dumps(result))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:
        print(json.dumps({"error": str(exc)}), file=sys.stderr)
        sys.exit(1)
