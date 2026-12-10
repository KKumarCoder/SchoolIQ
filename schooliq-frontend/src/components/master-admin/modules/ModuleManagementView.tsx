"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Layers,
  Search,
  Settings,
  Sliders,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  PLATFORM_MODULES,
  ModuleDefinition,
  ModuleKey,
  ModuleTestReport,
  TestHistoryRecord,
} from "@/types/masterAdmin";
import {
  getStoredTestReports,
  getStoredTestHistory,
  buildDefaultReports,
  executeModuleTests,
  executeAllModulesTests,
  getCentralTestingOverviewStats,
} from "@/services/moduleTestingService";
import { CentralTestingOverviewBar } from "./CentralTestingOverviewBar";
import { ModuleTestingCard } from "./ModuleTestingCard";
import { TestHistoryModal } from "./TestHistoryModal";

export const ModuleManagementView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const modParam = params.get("module");
      if (modParam) {
        const found = PLATFORM_MODULES.find((m) => m.key === modParam);
        if (found) return found.shortCode;
      }
    }
    return "";
  });
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedTestingFilter, setSelectedTestingFilter] = useState<string>("All");

  // Reports state from store (defaults first for SSR hydration consistency)
  const [testReports, setTestReports] = useState<
    Record<ModuleKey, ModuleTestReport>
  >(() => {
    return buildDefaultReports();
  });

  const [testHistory, setTestHistory] = useState<TestHistoryRecord[]>(() => {
    return getStoredTestHistory();
  });

  // Test execution state
  const [runningModuleKey, setRunningModuleKey] = useState<ModuleKey | null>(null);
  const [isRunningAll, setIsRunningAll] = useState(false);
  const [runAllProgress, setRunAllProgress] = useState<{
    current: number;
    total: number;
    currentModuleName: string;
  } | null>(null);

  // Modals
  const [selectedModuleForConfig, setSelectedModuleForConfig] =
    useState<ModuleDefinition | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [historyFilterKey, setHistoryFilterKey] = useState<ModuleKey | null>(null);

  // Sub-modules global expandable state
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const [expandAll, setExpandAll] = useState(false);

  const toggleModuleExpand = (modKey: string) => {
    setExpandedModules((prev) => ({
      ...prev,
      [modKey]: !prev[modKey],
    }));
  };

  const handleToggleExpandAll = () => {
    const nextState = !expandAll;
    setExpandAll(nextState);
    const updated: Record<string, boolean> = {};
    PLATFORM_MODULES.forEach((m) => {
      updated[m.key] = nextState;
    });
    setExpandedModules(updated);
  };

  const reloadData = useCallback(() => {
    setTestReports(getStoredTestReports());
    setTestHistory(getStoredTestHistory());
  }, []);

  useEffect(() => {
    const syncModuleQuery = () => {
      const params = new URLSearchParams(window.location.search);
      const modParam = params.get("module");
      if (modParam) {
        const found = PLATFORM_MODULES.find((m) => m.key === modParam);
        if (found) {
          setSearchQuery(found.shortCode);
        }
      }
    };

    const handleUpdate = () => reloadData();
    window.addEventListener("schooliq_module_tests_updated", handleUpdate);
    window.addEventListener("popstate", syncModuleQuery);
    return () => {
      window.removeEventListener("schooliq_module_tests_updated", handleUpdate);
      window.removeEventListener("popstate", syncModuleQuery);
    };
  }, [reloadData]);

  // Run individual module test
  const handleRunModuleTests = async (modKey: ModuleKey) => {
    setRunningModuleKey(modKey);
    try {
      const updated = await executeModuleTests(modKey);
      setTestReports((prev) => ({ ...prev, [modKey]: updated }));
      reloadData();
    } finally {
      setRunningModuleKey(null);
    }
  };

  // Run all 13 module tests
  const handleRunAllTests = async () => {
    setIsRunningAll(true);
    try {
      await executeAllModulesTests((curr, total, modKey, rep) => {
        setRunAllProgress({
          current: curr,
          total,
          currentModuleName: rep.moduleName,
        });
        setTestReports((prev) => ({ ...prev, [modKey]: rep }));
      });
      reloadData();
    } finally {
      setIsRunningAll(false);
      setRunAllProgress(null);
    }
  };

  // Filter modules
  const filteredModules = PLATFORM_MODULES.filter((m) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      m.name.toLowerCase().includes(q) ||
      m.shortCode.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q);

    const matchesCategory =
      selectedCategory === "All" || m.category === selectedCategory;

    const rep = testReports[m.key];
    const status = rep?.testingStatus || "Not Tested";
    const matchesTestingFilter =
      selectedTestingFilter === "All" || status === selectedTestingFilter;

    return matchesSearch && matchesCategory && matchesTestingFilter;
  });

  const overviewStats = getCentralTestingOverviewStats(testReports);

  return (
    <div className="space-y-5 pb-16">
      {/* 1. TOP HEADER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-teal-50 border border-teal-200/60 text-teal-600 flex items-center justify-center font-bold">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                Central Module Management &amp; Platform Library
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                {PLATFORM_MODULES.length} Reusable Engines
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Reusable central ERP engines developed once and licensed dynamically across multiple school tenants.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/master-admin/allocation">
            <Button
              size="sm"
              className="text-xs h-8.5 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs"
            >
              <Sliders className="w-3.5 h-3.5 mr-1.5" />
              School Module Allocation Matrix
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. CENTRAL MODULE TESTING OVERVIEW BAR (REQUIREMENT 6) */}
      <CentralTestingOverviewBar
        stats={overviewStats}
        isRunningAll={isRunningAll}
        runAllProgress={runAllProgress}
        onRunAllTests={handleRunAllTests}
        onOpenHistory={() => {
          setHistoryFilterKey(null);
          setIsHistoryModalOpen(true);
        }}
      />

      {/* 3. FILTER AND SEARCH BAR */}
      <Card className="border border-slate-200/80 bg-white shadow-xs p-3.5 rounded-2xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search module by title, shortcode, or capability..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            />
          </div>

          {/* Category, Testing Filters & Expand All Controls */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={handleToggleExpandAll}
              className="text-xs h-8 text-blue-700 bg-blue-50/70 hover:bg-blue-100 border-blue-200 font-bold"
            >
              <Layers className="w-3.5 h-3.5 mr-1 text-blue-600" />
              {expandAll ? "Collapse All Sub-Modules" : "Expand All Sub-Modules"}
            </Button>

            <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-xl border border-slate-200">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="text-xs border-none font-semibold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="All">All Categories ({PLATFORM_MODULES.length})</option>
                <option value="Core Academic">Core Academic</option>
                <option value="Operations & HR">Operations &amp; HR</option>
                <option value="Financials">Financials</option>
                <option value="Logistics & Fleet">Logistics &amp; Fleet</option>
                <option value="Communication">Communication</option>
                <option value="AI & Analytics">AI &amp; Analytics</option>
                <option value="Administration">Administration</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-xl border border-slate-200">
              <span className="text-[10.5px] font-bold text-slate-500">Status:</span>
              <select
                value={selectedTestingFilter}
                onChange={(e) => setSelectedTestingFilter(e.target.value)}
                className="text-xs border-none font-semibold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="All">All Test States</option>
                <option value="Passed">Passed</option>
                <option value="Partially Tested">Partially Tested</option>
                <option value="Failed">Failed</option>
                <option value="Not Tested">Not Tested</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* 4. EXPANDABLE MODULE CARDS (ALL 11 ENGINES) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredModules.map((mod) => {
          const report = testReports[mod.key] || buildDefaultReports()[mod.key];

          return (
            <ModuleTestingCard
              key={mod.key}
              module={mod}
              testReport={report}
              isRunningTests={runningModuleKey === mod.key || isRunningAll}
              isExpanded={expandedModules[mod.key] ?? false}
              onToggleExpand={() => toggleModuleExpand(mod.key)}
              onRunTests={handleRunModuleTests}
              onOpenConfig={(m) => setSelectedModuleForConfig(m)}
              onOpenHistory={(modKey) => {
                setHistoryFilterKey(modKey);
                setIsHistoryModalOpen(true);
              }}
            />
          );
        })}
      </div>

      {/* 5. CONFIGURATION MODAL */}
      {selectedModuleForConfig && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <Card className="max-w-md w-full bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-blue-600" />
                <h3 className="font-bold text-sm text-slate-900">
                  Configure {selectedModuleForConfig.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedModuleForConfig(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Global Version Release
                </label>
                <input
                  type="text"
                  defaultValue="v2.1.0"
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg font-mono text-xs bg-slate-50"
                  readOnly
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Platform Lifecycle State
                </label>
                <select
                  defaultValue="Active"
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white font-medium"
                >
                  <option value="Active">Active (Production Ready)</option>
                  <option value="Beta">Beta (Selected Schools Only)</option>
                  <option value="Maintenance">Maintenance Mode</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-600">
                <p className="font-bold text-[11px] text-slate-800">
                  Multi-Tenant Licensing Rule:
                </p>
                <p className="text-[10.5px] mt-0.5">
                  Toggling or modifying this central module applies seamlessly to all schools that hold active entitlement for {selectedModuleForConfig.shortCode}.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedModuleForConfig(null)}
                className="text-xs h-8"
              >
                Close
              </Button>
              <Button
                size="sm"
                onClick={() => setSelectedModuleForConfig(null)}
                className="text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white font-bold"
              >
                Save Global Config
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* 6. TEST HISTORY MODAL */}
      <TestHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        history={testHistory}
        filterModuleKey={historyFilterKey}
      />
    </div>
  );
};
