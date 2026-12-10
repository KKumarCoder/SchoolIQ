"use client";

import React, { useState, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Eye,
  Lock,
} from "lucide-react";
import type {
  AnswerKeyDto,
  ExamDetailDto,
  ExamSchoolContext,
  PaperSetDto,
} from "@/types/examinations";
import {
  A4_EXAM_PAPER_STYLES,
  paginateExamPaper,
  renderExamPaperDocumentHtml,
} from "@/lib/examPaperRenderer";

interface A4PaperPreviewPaneProps {
  exam: ExamDetailDto;
  school: ExamSchoolContext["school"];
  paperSet?: PaperSetDto | null;
  answerKey?: AnswerKeyDto | null;
  showConfidentialAnswerKey?: boolean;
  onToggleAnswerKeySheet?: () => void;
}

export const A4PaperPreviewPane: React.FC<A4PaperPreviewPaneProps> = ({
  exam,
  school,
  paperSet,
  answerKey,
  showConfidentialAnswerKey = false,
  onToggleAnswerKeySheet,
}) => {
  const [zoom, setZoom] = useState(0.62);
  const [currentPage, setCurrentPage] = useState(1);

  const pages = useMemo(
    () =>
      paginateExamPaper({
        exam,
        school,
        paperSet,
      }),
    [exam, school, paperSet]
  );

  const totalMappedMarks = useMemo(
    () =>
      (exam.examQuestions || []).reduce((acc, q) => acc + Number(q.marks || 0), 0),
    [exam.examQuestions]
  );

  const totalPreviewPages = pages.length + (showConfidentialAnswerKey && answerKey ? 1 : 0);
  const clampedPage = Math.min(Math.max(1, currentPage), Math.max(1, totalPreviewPages));

  const documentInnerHtml = useMemo(
    () =>
      renderExamPaperDocumentHtml(
        {
          exam,
          school,
          paperSet,
          includeConfidentialAnswerKey: showConfidentialAnswerKey,
          answerKey,
        },
        { standaloneHtml: false }
      ),
    [exam, school, paperSet, showConfidentialAnswerKey, answerKey]
  );

  const srcDoc = useMemo(
    () => `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
${A4_EXAM_PAPER_STYLES}
html, body {
  background: transparent;
  overflow: hidden;
}
.a4-preview-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.a4-sheet {
  box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.22);
  border: 1px solid #cbd5e1;
  display: none;
}
.a4-sheet.is-visible-page {
  display: flex;
}
</style>
</head>
<body>
  <div class="a4-preview-stage">${documentInnerHtml}</div>
  <script>
    (function() {
      var sheets = document.querySelectorAll('.a4-sheet');
      var idx = ${clampedPage - 1};
      sheets.forEach(function(el, i) {
        if (i === idx) el.classList.add('is-visible-page');
      });
    })();
  </script>
</body>
</html>`,
    [documentInnerHtml, clampedPage]
  );

  const scaledWidthPx = Math.round(794 * zoom);
  const scaledHeightPx = Math.round(1123 * zoom);

  return (
    <div className="flex flex-col h-full bg-slate-100/90 border border-slate-200 rounded-2xl overflow-hidden">
      {/* Preview Top Bar */}
      <div className="bg-white border-b border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <Eye className="h-3.5 w-3.5 text-blue-600" />
          <span className="font-bold text-slate-800">Exact A4 Live Preview</span>
          <span
            className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${
              totalMappedMarks === Number(exam.maxMarks)
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
          >
            {totalMappedMarks} / {Number(exam.maxMarks)} Marks &bull;{" "}
            {exam.examQuestions?.length || 0} Qs
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {onToggleAnswerKeySheet && (
            <button
              type="button"
              onClick={onToggleAnswerKeySheet}
              className={`px-2 py-1 rounded-lg text-[10.5px] font-bold border transition-colors cursor-pointer flex items-center gap-1 ${
                showConfidentialAnswerKey
                  ? "bg-rose-600 text-white border-rose-600"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
              title="Preview Confidential Teacher Answer Key Page"
            >
              <Lock className="h-3 w-3" />
              <span>{showConfidentialAnswerKey ? "Hide Key Sheet" : "Key Sheet"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.1).toFixed(2))))}
            aria-label="Zoom out"
            className="h-7 w-7 rounded-lg border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 cursor-pointer"
          >
            <ZoomOut className="h-3.5 w-3.5 text-slate-600" />
          </button>
          <span className="text-[11px] font-mono font-bold text-slate-700 w-10 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.1, Number((z + 0.1).toFixed(2))))}
            aria-label="Zoom in"
            className="h-7 w-7 rounded-lg border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 cursor-pointer"
          >
            <ZoomIn className="h-3.5 w-3.5 text-slate-600" />
          </button>
        </div>
      </div>

      {/* Exact Scaled A4 Canvas */}
      <div className="flex-1 overflow-auto p-4 flex justify-center items-start">
        <div
          style={{
            width: `${scaledWidthPx}px`,
            height: `${scaledHeightPx}px`,
            position: "relative",
          }}
        >
          <iframe
            title="Live A4 Question Paper Preview"
            srcDoc={srcDoc}
            style={{
              width: "794px",
              height: "1123px",
              border: "none",
              transform: `scale(${zoom})`,
              transformOrigin: "top left",
              background: "transparent",
            }}
          />
        </div>
      </div>

      {/* Page Navigation Bar */}
      <div className="bg-white border-t border-slate-200 px-3 py-2 flex items-center justify-between text-xs">
        <span className="text-[11px] text-slate-500">
          Paper Set:{" "}
          <strong className="text-slate-800">{paperSet ? paperSet.title : "Base Paper"}</strong>
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={clampedPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="h-7 px-2 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer flex items-center gap-1"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <span className="text-[11px] font-bold text-slate-700">
            Page {clampedPage} of {totalPreviewPages}
          </span>
          <button
            type="button"
            disabled={clampedPage >= totalPreviewPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPreviewPages, p + 1))}
            className="h-7 px-2 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer flex items-center gap-1"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

