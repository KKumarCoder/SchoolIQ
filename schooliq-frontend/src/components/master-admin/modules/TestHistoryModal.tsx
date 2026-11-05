"use client";

import React from "react";
import { History, CheckCircle2, XCircle, Clock, Calendar, User, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TestHistoryRecord, ModuleKey } from "@/types/masterAdmin";

interface TestHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: TestHistoryRecord[];
  filterModuleKey?: ModuleKey | null;
}

export const TestHistoryModal: React.FC<TestHistoryModalProps> = ({
  isOpen,
  onClose,
  history,
  filterModuleKey,
}) => {
  if (!isOpen) return null;

  const filteredHistory = filterModuleKey
    ? history.filter(
        (h) => h.moduleKey === filterModuleKey || h.moduleKey === "ALL_MODULES"
      )
    : history;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <Card className="max-w-3xl w-full bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl flex flex-col max-h-[85vh] animate-in zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200/60 text-blue-600 flex items-center justify-center">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">
                Automated Testing Execution History &amp; Audit Logs
              </h3>
              <p className="text-xs text-slate-500">
                {filterModuleKey
                  ? `Past test runs for module: ${filterModuleKey}`
                  : "Central historical test executions across all platform modules."}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* List of Historical Runs */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3 divide-y divide-slate-100">
          {filteredHistory.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              <History className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="font-bold text-slate-600">No test runs recorded yet.</p>
              <p className="mt-0.5">Click &quot;Run Module Tests&quot; or &quot;Run All Tests&quot; to execute automated testing.</p>
            </div>
          ) : (
            filteredHistory.map((item) => (
              <div key={item.id} className="pt-3 first:pt-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">
                      {item.moduleName}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                      {item.moduleKey}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(item.timestamp).toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3" />
                      {item.durationMs}ms
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 mt-1 font-medium">
                  {item.summary}
                </p>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-50 text-[11px]">
                  <div className="flex items-center gap-3">
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {item.passed} Passed
                    </span>
                    <span className="text-rose-600 font-bold flex items-center gap-1">
                      <XCircle className="w-3 h-3" />
                      {item.failed} Failed
                    </span>
                    <span className="text-slate-400 font-medium">
                      {item.notTested} Not Tested
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-slate-400 text-[10px]">
                    <User className="w-3 h-3" />
                    <span>Triggered by: {item.triggeredBy}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Showing {filteredHistory.length} recorded runs</span>
          <Button size="sm" variant="outline" onClick={onClose} className="text-xs h-8 font-semibold">
            Close
          </Button>
        </div>
      </Card>
    </div>
  );
};

