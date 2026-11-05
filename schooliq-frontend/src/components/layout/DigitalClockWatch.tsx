"use client";

import React, { useState, useEffect } from "react";

// 7-Segment mapping for digits 0-9 [a, b, c, d, e, f, g]
const SEGMENTS: Record<string, number[]> = {
  "0": [1, 1, 1, 1, 1, 1, 0],
  "1": [0, 1, 1, 0, 0, 0, 0],
  "2": [1, 1, 0, 1, 1, 0, 1],
  "3": [1, 1, 1, 1, 0, 0, 1],
  "4": [0, 1, 1, 0, 0, 1, 1],
  "5": [1, 0, 1, 1, 0, 1, 1],
  "6": [1, 0, 1, 1, 1, 1, 1],
  "7": [1, 1, 1, 0, 0, 0, 0],
  "8": [1, 1, 1, 1, 1, 1, 1],
  "9": [1, 1, 1, 1, 0, 1, 1],
};

const SevenSegmentDigit: React.FC<{ char: string }> = ({ char }) => {
  const seg = SEGMENTS[char] || [0, 0, 0, 0, 0, 0, 0];
  const activeColor = "#FF1A35"; // Digital 3D Neon Red
  const inactiveColor = "#1A0508"; // Recessed LCD dark unlit silhouette

  return (
    <svg
      viewBox="0 0 19 32"
      className="w-4 h-7 sm:w-4.5 sm:h-8 shrink-0"
      style={{
        transform: "skewX(-3.5deg)",
        filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.8))",
      }}
    >
      <defs>
        {/* 3D Neon Glow Filter */}
        <filter id="neonGlowRed" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* a - Top */}
      <path
        d="M 3 1.8 L 16 1.8 L 14 3.8 L 5 3.8 Z"
        fill={seg[0] ? activeColor : inactiveColor}
        filter={seg[0] ? "url(#neonGlowRed)" : undefined}
      />
      {/* b - Top Right */}
      <path
        d="M 16.5 2.5 L 16.5 14.2 L 14.5 12.8 L 14.5 4.5 Z"
        fill={seg[1] ? activeColor : inactiveColor}
        filter={seg[1] ? "url(#neonGlowRed)" : undefined}
      />
      {/* c - Bottom Right */}
      <path
        d="M 16.5 17.2 L 16.5 29 L 14.5 27.2 L 14.5 18.8 Z"
        fill={seg[2] ? activeColor : inactiveColor}
        filter={seg[2] ? "url(#neonGlowRed)" : undefined}
      />
      {/* d - Bottom */}
      <path
        d="M 3 29.8 L 16 29.8 L 14 27.8 L 5 27.8 Z"
        fill={seg[3] ? activeColor : inactiveColor}
        filter={seg[3] ? "url(#neonGlowRed)" : undefined}
      />
      {/* e - Bottom Left */}
      <path
        d="M 2.2 17.2 L 4.2 18.8 L 4.2 27.2 L 2.2 29 Z"
        fill={seg[4] ? activeColor : inactiveColor}
        filter={seg[4] ? "url(#neonGlowRed)" : undefined}
      />
      {/* f - Top Left */}
      <path
        d="M 2.2 2.5 L 4.2 4.5 L 4.2 12.8 L 2.2 14.2 Z"
        fill={seg[5] ? activeColor : inactiveColor}
        filter={seg[5] ? "url(#neonGlowRed)" : undefined}
      />
      {/* g - Middle */}
      <path
        d="M 3.8 15.8 L 5.2 14.4 L 13.8 14.4 L 15.2 15.8 L 13.8 17.2 L 5.2 17.2 Z"
        fill={seg[6] ? activeColor : inactiveColor}
        filter={seg[6] ? "url(#neonGlowRed)" : undefined}
      />
    </svg>
  );
};

export const DigitalClockWatch: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [colonVisible, setColonVisible] = useState(true);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      const cur = new Date();
      setNow(cur);
      setColonVisible((v) => !v);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!mounted) {
    return (
      <div className="hidden lg:flex items-center gap-2 h-11 px-3.5 rounded-2xl bg-[#110306] border border-[#300C12] text-slate-500 text-xs font-mono select-none shrink-0 shadow-lg">
        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
        <span>Loading 3D Clock...</span>
      </div>
    );
  }

  // Current Day of Week (ONLY current day shown in 3D Yellow!)
  const dayNames = [
    "SUN",
    "MON",
    "TUE",
    "WED",
    "THU",
    "FRI",
    "SAT",
  ];
  const currentDayName = dayNames[now.getDay()];

  // 12-Hour format
  const rawHours = now.getHours();
  const isPM = rawHours >= 12;
  const hours12 = rawHours % 12 || 12;
  const hoursStr = String(hours12).padStart(2, "0");
  const minutesStr = String(now.getMinutes()).padStart(2, "0");
  const secondsStr = String(now.getSeconds()).padStart(2, "0");

  // Date
  const day = now.getDate();
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const month = months[now.getMonth()];
  const year = now.getFullYear();

  return (
    <div
      suppressHydrationWarning
      title={`3D Digital Chronometer: ${currentDayName}, ${day} ${month} ${year} • ${hoursStr}:${minutesStr}:${secondsStr} ${isPM ? "PM" : "AM"}`}
      className="hidden lg:inline-flex items-center gap-2.5 h-12 px-3 rounded-2xl select-none shrink-0 transition-transform hover:scale-[1.02] duration-200 relative group overflow-hidden"
      style={{
        // 3D Metallic Chassis with Dual-layer Bevel & Drop Shadow
        background:
          "linear-gradient(180deg, #260A10 0%, #120306 40%, #080103 100%)",
        boxShadow:
          "0 8px 20px -3px rgba(0, 0, 0, 0.65), 0 3px 6px -1px rgba(0, 0, 0, 0.4), inset 0 1.5px 1px 0 rgba(255, 255, 255, 0.22), inset 0 -2px 4px 0 rgba(0, 0, 0, 0.9)",
        border: "1px solid #4A121C",
      }}
    >
      {/* 3D Glass Reflection Specular Sheen (Top Half) */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-2xl opacity-40"
        style={{
          background:
            "linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.02) 60%, transparent 100%)",
        }}
      />

      {/* 1. CURRENT DAY ONLY — 3D EMBOSSED YELLOW BADGE */}
      <div
        className="flex flex-col items-center justify-center px-2 py-1 rounded-xl shrink-0"
        style={{
          background:
            "linear-gradient(180deg, #3D2D00 0%, #1C1400 45%, #0F0A00 100%)",
          border: "1px solid #A37F00",
          boxShadow:
            "inset 0 1px 1px rgba(255, 235, 59, 0.4), inset 0 -1.5px 2px rgba(0, 0, 0, 0.8), 0 2px 4px rgba(0, 0, 0, 0.6)",
        }}
      >
        <span className="text-[7px] font-mono font-bold tracking-widest text-[#B39200] leading-none mb-0.5 uppercase">
          DAY
        </span>
        <span
          className="text-xs font-mono font-black tracking-wider leading-none text-[#FFE500]"
          style={{
            textShadow:
              "0 0 8px rgba(255, 229, 0, 0.95), 0 0 16px rgba(255, 215, 0, 0.6), 0 1px 2px rgba(0,0,0,0.9)",
          }}
        >
          {currentDayName}
        </span>
      </div>

      {/* 2. 3D AM / PM PILL */}
      <div
        className="flex flex-col justify-center gap-0.5 px-1 py-0.5 rounded-lg shrink-0"
        style={{
          background: "rgba(0, 0, 0, 0.4)",
          boxShadow: "inset 0 1px 3px rgba(0, 0, 0, 0.9)",
          border: "1px solid #29080E",
        }}
      >
        <span
          className="text-[7.5px] font-mono font-black tracking-wider leading-none text-center"
          style={{
            color: !isPM ? "#FF1A35" : "#24060A",
            textShadow: !isPM ? "0 0 6px rgba(255, 26, 53, 0.9)" : "none",
          }}
        >
          AM
        </span>
        <span
          className="text-[7.5px] font-mono font-black tracking-wider leading-none text-center"
          style={{
            color: isPM ? "#FF1A35" : "#24060A",
            textShadow: isPM ? "0 0 6px rgba(255, 26, 53, 0.9)" : "none",
          }}
        >
          PM
        </span>
      </div>

      {/* 3. RECESSED 3D 7-SEGMENT MAIN TIME DISPLAY (RED LED) */}
      <div
        className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-xl shrink-0"
        style={{
          background: "#070102",
          boxShadow:
            "inset 0 3px 6px rgba(0, 0, 0, 0.95), inset 0 -1px 1px rgba(255, 255, 255, 0.05), 0 1px 1px rgba(255, 255, 255, 0.08)",
          border: "1px solid #26050A",
        }}
      >
        <SevenSegmentDigit char={hoursStr[0]} />
        <SevenSegmentDigit char={hoursStr[1]} />

        {/* 3D Blinking Colon */}
        <div className="flex flex-col justify-center gap-1.5 px-0.5 sm:px-1">
          <span
            className="w-1.5 h-1.5 rounded-xs transition-opacity duration-150"
            style={{
              backgroundColor: colonVisible ? "#FF1A35" : "#1A0508",
              boxShadow: colonVisible
                ? "0 0 8px rgba(255, 26, 53, 0.95), 0 0 2px #FF1A35"
                : "none",
            }}
          />
          <span
            className="w-1.5 h-1.5 rounded-xs transition-opacity duration-150"
            style={{
              backgroundColor: colonVisible ? "#FF1A35" : "#1A0508",
              boxShadow: colonVisible
                ? "0 0 8px rgba(255, 26, 53, 0.95), 0 0 2px #FF1A35"
                : "none",
            }}
          />
        </div>

        <SevenSegmentDigit char={minutesStr[0]} />
        <SevenSegmentDigit char={minutesStr[1]} />

        {/* Live Ticking Seconds (3D Micro-Pill) */}
        <div className="flex flex-col justify-center pl-1.5 border-l border-[#210508] ml-0.5">
          <span className="text-[6.5px] font-mono font-bold text-slate-500 leading-none mb-0.5">
            SEC
          </span>
          <span
            className="text-[10px] font-mono font-black text-[#FF1A35] leading-none tabular-nums"
            style={{
              textShadow: "0 0 6px rgba(255, 26, 53, 0.85)",
            }}
          >
            {secondsStr}
          </span>
        </div>
      </div>

      {/* 4. 3D EMBOSSED DATE & YEAR (RIGHT PANEL) */}
      <div
        className="flex flex-col justify-center text-right font-mono px-2 py-0.5 rounded-xl shrink-0"
        style={{
          background:
            "linear-gradient(180deg, #1C060B 0%, #0D0204 100%)",
          border: "1px solid #360B12",
          boxShadow:
            "inset 0 1px 1px rgba(255, 255, 255, 0.1), 0 2px 4px rgba(0, 0, 0, 0.5)",
        }}
      >
        <span
          className="text-[11.5px] font-mono font-black text-white tracking-wider leading-tight"
          style={{
            textShadow: "0 1px 3px rgba(0,0,0,0.9)",
          }}
        >
          {day} {month}
        </span>
        <span
          className="text-[9px] font-mono font-extrabold text-[#FF1A35] tracking-widest leading-tight"
          style={{
            textShadow: "0 0 6px rgba(255, 26, 53, 0.8)",
          }}
        >
          {year}
        </span>
      </div>
    </div>
  );
};
