"use client";

import React, { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, ShieldCheck, Info } from "lucide-react";
import {
  buildPreviewLayout,
  renderOmrDocumentHtml,
  type OmrRenderPayloadInput,
} from "@/lib/omrSheetRenderer";

interface OmrA4PreviewPaneProps {
  renderPayload: OmrRenderPayloadInput | null;
  fallbackPreview?: {
    schoolName: string;
    schoolCode: string;
    schoolLogoUrl?: string | null;
    board?: string | null;
    city?: string | null;
    state?: string | null;
    examTitle: string;
    sessionName: string;
    className: string;
    subjectName: string;
    studentName: string;
    rollNo?: string | null;
    admissionNo: string;
    sectionName?: string | null;
    paperSetCode: string;
    optionsPerQuestion: 4 | 5;
    questionCount: number;
  } | null;
}

export const OmrA4PreviewPane: React.FC<OmrA4PreviewPaneProps> = ({
  renderPayload,
  fallbackPreview,
}) => {
  const [zoom, setZoom] = useState(0.54);
  const [currentPage, setCurrentPage] = useState(1);

  const effectiveInput = useMemo<OmrRenderPayloadInput | null>(() => {
    if (renderPayload) return renderPayload;
    if (!fallbackPreview) return null;

    const layout = buildPreviewLayout({
      optionsPerQuestion: fallbackPreview.optionsPerQuestion,
      questionCount: fallbackPreview.questionCount,
    });

    return {
      school: {
        name: fallbackPreview.schoolName,
        schoolCode: fallbackPreview.schoolCode,
        logoUrl: fallbackPreview.schoolLogoUrl,
        board: fallbackPreview.board || undefined,
        city: fallbackPreview.city || undefined,
        state: fallbackPreview.state || undefined,
      },
      exam: {
        title: fallbackPreview.examTitle,
        academicSessionName: fallbackPreview.sessionName,
        className: fallbackPreview.className,
        subjectName: fallbackPreview.subjectName,
      },
      student: {
        fullName: fallbackPreview.studentName,
        rollNo: fallbackPreview.rollNo,
        admissionNo: fallbackPreview.admissionNo,
        sectionName: fallbackPreview.sectionName,
      },
      sheet: {
        id: "preview",
        paperSetCode: fallbackPreview.paperSetCode,
        templateCode: layout.spec.templateCode,
        templateVersion: layout.spec.templateVersion,
        generationNumber: 1,
        questionCount: fallbackPreview.questionCount,
        pageCount: layout.pageCount,
        optionsPerQuestion: fallbackPreview.optionsPerQuestion,
        tokenHint: "PREVIEW",
        spec: layout.spec,
        questions: layout.questions,
      },
      qrSvgMarkup: "",
    };
  }, [renderPayload, fallbackPreview]);

  const pageCount = effectiveInput?.sheet.pageCount || 1;
  const clampedPage = Math.min(Math.max(1, currentPage), pageCount);

  const previewHtml = useMemo(() => {
    if (!effectiveInput) return "";
    return renderOmrDocumentHtml([effectiveInput], "OMR Live Preview", clampedPage);
  }, [effectiveInput, clampedPage]);

  if (!effectiveInput) {
    return (
      <div className="flex h-[560px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-500">
        Select a published examination and student to inspect the deterministic A4 OMR layout preview.
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 text-xs">
        <div className="flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
              renderPayload
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            <ShieldCheck className="h-3 w-3" />
            {renderPayload
              ? `Live Sheet · Gen #${renderPayload.sheet.generationNumber}`
              : "Template Geometry Preview"}
          </span>
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
            {effectiveInput.sheet.templateCode} v{effectiveInput.sheet.templateVersion}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Page Nav */}
          <button
            type="button"
            disabled={clampedPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            title="Previous A4 page"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[54px] text-center text-[11px] font-semibold text-slate-700">
            {clampedPage} / {pageCount}
          </span>
          <button
            type="button"
            disabled={clampedPage >= pageCount}
            onClick={() => setCurrentPage((p) => Math.min(pageCount, p + 1))}
            className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            title="Next A4 page"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          {/* Zoom */}
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.35, Number((z - 0.08).toFixed(2))))}
            className="ml-1 rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-50"
            title="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="w-10 text-center text-[11px] font-semibold text-slate-700">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.0, Number((z + 0.08).toFixed(2))))}
            className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-50"
            title="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Metadata strip */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] text-slate-600">
        <span>
          A4 (210×297mm) · 4 Corner Fiducials · {effectiveInput.sheet.optionsPerQuestion} Bubbles/Q (
          {effectiveInput.sheet.spec.bubbleGeometry.diameterMm}mm Ø)
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
          <Info className="h-3 w-3 text-blue-600" />
          Set {effectiveInput.sheet.paperSetCode} · {effectiveInput.sheet.questionCount} Qs
        </span>
      </div>

      {/* Scaled A4 Canvas */}
      <div className="flex-1 overflow-auto p-4">
        <div
          className="mx-auto origin-top shadow-md ring-1 ring-slate-300"
          style={{
            width: `${210 * zoom}mm`,
            height: `${297 * zoom}mm`,
            overflow: "hidden",
            background: "#ffffff",
          }}
        >
          <iframe
            title="OMR A4 Live Preview"
            srcDoc={previewHtml}
            style={{
              width: "210mm",
              height: "297mm",
              border: "none",
              transform: `scale(${zoom})`,
              transformOrigin: "top left",
              display: "block",
            }}
          />
        </div>
      </div>
    </div>
  );
};

