"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  FlaskConical,
  RotateCcw,
  X,
  Cpu,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  isDemoModeActive,
  getActiveDemoModule,
  exitDemoMode,
  resetDemoData,
  DEMO_SANDBOX_TENANT,
} from "@/services/demoModeService";
import { MODULE_HARDWARE_MAP } from "@/services/moduleTestingService";
import { ModuleKey } from "@/types/masterAdmin";

export const DemoBanner: React.FC = () => {
  const router = useRouter();
  const [active, setActive] = useState(false);
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  useEffect(() => {
    const checkState = () => {
      setActive(isDemoModeActive());
      setActiveModule(getActiveDemoModule());
    };

    checkState();
    window.addEventListener("schooliq_demo_mode_changed", checkState);
    return () => {
      window.removeEventListener("schooliq_demo_mode_changed", checkState);
    };
  }, []);

  if (!active) return null;

  const hardware = activeModule
    ? MODULE_HARDWARE_MAP[activeModule as ModuleKey]
    : null;


  const handleReset = () => {
    resetDemoData();
    setResetMessage("Demo sandbox data reset to pristine initial state!");
    setTimeout(() => setResetMessage(null), 3000);
  };

  const handleExit = () => {
    exitDemoMode();
    router.push("/master-admin/modules");
  };

  return (
    <div className="bg-gradient-to-r from-amber-600 via-amber-700 to-orange-700 text-white px-4 py-2 text-xs shadow-md border-b border-amber-500/40 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2.5">
        {/* Left: Info */}
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
            <FlaskConical className="w-3.5 h-3.5 text-amber-100" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black uppercase tracking-wider text-[10px] bg-amber-900/60 px-2 py-0.5 rounded-full border border-amber-400/40">
                Sandbox Demo Environment Active
              </span>
              <span className="font-bold text-amber-100">
                {DEMO_SANDBOX_TENANT.name}
              </span>
            </div>
            <p className="text-[11px] text-amber-100/90 mt-0.5">
              Isolated testing playground with synthetic records. Any actions here will <strong className="text-white underline">never</strong> affect production schools.
            </p>
          </div>
        </div>

        {/* Hardware Status Note */}
        {hardware && (
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-950/40 border border-amber-400/30 text-[11px] text-amber-200">
            <Cpu className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>
              Device Note: <strong>{hardware.name}</strong> physical connection unverified in web browser sandbox.
            </span>
          </div>
        )}

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {resetMessage && (
            <span className="text-[11px] text-emerald-200 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {resetMessage}
            </span>
          )}

          <Button
            size="sm"
            variant="outline"
            onClick={handleReset}
            className="text-xs h-7 bg-white/10 hover:bg-white/20 text-white border-white/30 font-bold"
          >
            <RotateCcw className="w-3 h-3 mr-1" />
            Reset Demo Data
          </Button>

          <Button
            size="sm"
            onClick={handleExit}
            className="text-xs h-7 bg-white text-amber-900 hover:bg-amber-50 font-bold shadow-xs"
          >
            <X className="w-3.5 h-3.5 mr-1" />
            Exit Demo
          </Button>
        </div>
      </div>
    </div>
  );
};
