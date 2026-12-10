"use client";

import React, { useEffect, useRef, useState } from "react";
import { Camera, CheckCircle2, Loader2, X, AlertTriangle } from "lucide-react";

interface OmrCameraCaptureModalProps {
  open: boolean;
  onClose: () => void;
  onCaptureFile: (file: File) => void;
}

export const OmrCameraCaptureModal: React.FC<OmrCameraCaptureModalProps> = ({
  open,
  onClose,
  onCaptureFile,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [statusText, setStatusText] = useState("Initializing camera...");
  const [isClear, setIsClear] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const startCamera = async () => {
      setStarting(true);
      setCameraError(null);
      setIsClear(false);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setStarting(false);

        const probeCanvas = document.createElement("canvas");
        probeCanvas.width = 160;
        probeCanvas.height = 120;
        const ctx = probeCanvas.getContext("2d", { willReadFrequently: true });

        intervalId = setInterval(() => {
          const video = videoRef.current;
          if (!video || !ctx || video.readyState < 2) return;
          ctx.drawImage(video, 0, 0, 160, 120);
          const { data } = ctx.getImageData(0, 0, 160, 120);

          let sum = 0;
          const gray = new Float32Array(160 * 120);
          for (let i = 0, p = 0; i < data.length; i += 4, p += 1) {
            const g = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            gray[p] = g;
            sum += g;
          }
          const avgBrightness = sum / gray.length;

          // Laplacian variance for sharpness
          let lapSum = 0;
          let lapSqSum = 0;
          let count = 0;
          for (let y = 1; y < 119; y += 1) {
            for (let x = 1; x < 159; x += 1) {
              const idx = y * 160 + x;
              const lap =
                gray[idx - 160] +
                gray[idx + 160] +
                gray[idx - 1] +
                gray[idx + 1] -
                4 * gray[idx];
              lapSum += lap;
              lapSqSum += lap * lap;
              count += 1;
            }
          }
          const mean = lapSum / count;
          const variance = lapSqSum / count - mean * mean;

          if (avgBrightness < 65) {
            setIsClear(false);
            setStatusText("Too dark — move to brighter light");
          } else if (variance < 18) {
            setIsClear(false);
            setStatusText("Hold steady — image is blurry");
          } else {
            setIsClear(true);
            setStatusText("Clear & Sharp — Ready to Capture");
          }
        }, 250);
      } catch (err: unknown) {
        if (!active) return;
        setStarting(false);
        setCameraError(
          err instanceof Error
            ? err.message
            : "Camera access denied. Please allow camera permission."
        );
      }
    };

    void startCamera();

    return () => {
      active = false;
      if (intervalId) clearInterval(intervalId);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [open]);

  if (!open) return null;

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || !isClear) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1920;
    canvas.height = video.videoHeight || 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `omr_camera_${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        onCaptureFile(file);
        onClose();
      },
      "image/jpeg",
      0.95
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Smart OMR Camera Scan
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative bg-black">
          {starting && (
            <div className="flex h-72 items-center justify-center text-white">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          )}
          {cameraError ? (
            <div className="flex h-72 flex-col items-center justify-center p-6 text-center text-sm text-rose-300">
              <AlertTriangle className="mb-2 h-7 w-7" />
              <p>{cameraError}</p>
            </div>
          ) : (
            <div className="relative">
              <video
                ref={videoRef}
                playsInline
                muted
                className="max-h-[60vh] w-full object-contain"
              />
              {/* A4 Alignment Frame */}
              <div className="pointer-events-none absolute inset-4 rounded-xl border-2 border-dashed border-white/80" />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 px-4 py-3">
          <div
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              isClear
                ? "bg-emerald-100 text-emerald-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {isClear ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
            <span>{statusText}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!isClear || Boolean(cameraError)}
              onClick={handleCapture}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Camera className="h-3.5 w-3.5" />
              Capture &amp; Grade
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

