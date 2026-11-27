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
  const activeColor = "#045B9E"; // Crisp ANVAYROBO Royal Blue
  const inactiveColor = "#E2E8F0"; // Subtle light LCD unlit silhouette

  return (
    <svg
      viewBox="0 0 19 32"
      className="w-3.5 h-6 sm:w-4 sm:h-7 shrink-0"
      style={{
        transform: "skewX(-3deg)",
      }}
    >
      {/* a - Top */}
      <path
        d="M 3 1.8 L 16 1.8 L 14 3.8 L 5 3.8 Z"
        fill={seg[0] ? activeColor : inactiveColor}
      />
      {/* b - Top Right */}
      <path
        d="M 16.5 2.5 L 16.5 14.2 L 14.5 12.8 L 14.5 4.5 Z"
        fill={seg[1] ? activeColor : inactiveColor}
      />
      {/* c - Bottom Right */}
      <path
        d="M 16.5 17.2 L 16.5 29 L 14.5 27.2 L 14.5 18.8 Z"
        fill={seg[2] ? activeColor : inactiveColor}
      />
      {/* d - Bottom */}
      <path
        d="M 3 29.8 L 16 29.8 L 14 27.8 L 5 27.8 Z"
        fill={seg[3] ? activeColor : inactiveColor}
      />
      {/* e - Bottom Left */}
      <path
        d="M 2.2 17.2 L 4.2 18.8 L 4.2 27.2 L 2.2 29 Z"
        fill={seg[4] ? activeColor : inactiveColor}
      />
      {/* f - Top Left */}
      <path
        d="M 2.2 2.5 L 4.2 4.5 L 4.2 12.8 L 2.2 14.2 Z"
        fill={seg[5] ? activeColor : inactiveColor}
      />
      {/* g - Middle */}
      <path
        d="M 3.8 15.8 L 5.2 14.4 L 13.8 14.4 L 15.2 15.8 L 13.8 17.2 L 5.2 17.2 Z"
        fill={seg[6] ? activeColor : inactiveColor}
      />
    </svg>
  );
};

export const DigitalClockWatch: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [colonVisible, setColonVisible] = useState(true);

  useEffect(() => {
    const mountTimer = setTimeout(() => setMounted(true), 0);
    const interval = setInterval(() => {
      const cur = new Date();
      setNow(cur);
      setColonVisible((v) => !v);
    }, 1000);
    return () => {
      clearTimeout(mountTimer);
      clearInterval(interval);
    };
  }, []);

  if (!mounted) {
    return (
      <div className="hidden lg:flex items-center gap-2 h-11 px-3.5 rounded-2xl bg-white border border-slate-200 text-slate-500 text-xs font-mono select-none shrink-0 shadow-2xs">
        <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
        <span>Syncing Clock...</span>
      </div>
    );
  }

  const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const currentDayName = dayNames[now.getDay()];

  const rawHours = now.getHours();
  const isPM = rawHours >= 12;
  const hours12 = rawHours % 12 || 12;
  const hoursStr = String(hours12).padStart(2, "0");
  const minutesStr = String(now.getMinutes()).padStart(2, "0");
  const secondsStr = String(now.getSeconds()).padStart(2, "0");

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
      title={`SchoolIQ Clock: ${currentDayName}, ${day} ${month} ${year} • ${hoursStr}:${minutesStr}:${secondsStr} ${isPM ? "PM" : "AM"}`}
      className="hidden lg:inline-flex items-center gap-2 h-11 px-2.5 rounded-2xl select-none shrink-0 transition-transform hover:scale-[1.015] duration-200 relative overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)",
        boxShadow:
          "0 4px 14px -2px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
        border: "1px solid #E2E8F0",
      }}
    >
      {/* 1. DAY BADGE */}
      <div className="flex flex-col items-center justify-center px-2 py-1 rounded-xl shrink-0 bg-gradient-to-b from-sky-50 to-blue-50 border border-sky-200/80">
        <span className="text-[6.5px] font-mono font-bold tracking-widest text-[#0284C7] leading-none mb-0.5 uppercase">
          DAY
        </span>
        <span className="text-[11px] font-mono font-black tracking-wider leading-none text-[#045B9E]">
          {currentDayName}
        </span>
      </div>

      {/* 2. AM / PM INDICATOR */}
      <div className="flex flex-col justify-center gap-0.5 px-1.5 py-0.5 rounded-lg shrink-0 bg-slate-50 border border-slate-200/80">
        <span
          className={`text-[7.5px] font-mono font-black tracking-wider leading-none text-center ${
            !isPM ? "text-[#0264A5]" : "text-slate-300"
          }`}
        >
          AM
        </span>
        <span
          className={`text-[7.5px] font-mono font-black tracking-wider leading-none text-center ${
            isPM ? "text-[#0264A5]" : "text-slate-300"
          }`}
        >
          PM
        </span>
      </div>

      {/* 3. CLEAN WHITE 7-SEGMENT TIME DISPLAY */}
      <div className="flex items-center gap-0.5 px-2 py-1 rounded-xl shrink-0 bg-white border border-slate-200/90 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)]">
        <SevenSegmentDigit char={hoursStr[0]} />
        <SevenSegmentDigit char={hoursStr[1]} />

        {/* Blinking Colon */}
        <div className="flex flex-col justify-center gap-1.5 px-0.5">
          <span
            className="w-1 h-1 rounded-full transition-opacity duration-150"
            style={{
              backgroundColor: colonVisible ? "#0284C7" : "#E2E8F0",
            }}
          />
          <span
            className="w-1 h-1 rounded-full transition-opacity duration-150"
            style={{
              backgroundColor: colonVisible ? "#0284C7" : "#E2E8F0",
            }}
          />
        </div>

        <SevenSegmentDigit char={minutesStr[0]} />
        <SevenSegmentDigit char={minutesStr[1]} />

        {/* Ticking Seconds */}
        <div className="flex flex-col justify-center pl-1.5 border-l border-slate-200 ml-1">
          <span className="text-[6.5px] font-mono font-bold text-slate-400 leading-none mb-0.5">
            SEC
          </span>
          <span className="text-[10px] font-mono font-black text-[#0284C7] leading-none tabular-nums">
            {secondsStr}
          </span>
        </div>
      </div>

      {/* 4. DATE & YEAR PILL */}
      <div className="flex flex-col justify-center text-right font-mono px-2 py-0.5 rounded-xl shrink-0 bg-slate-50/90 border border-slate-200/80">
        <span className="text-[11px] font-mono font-extrabold text-slate-800 tracking-wide leading-tight">
          {day} {month}
        </span>
        <span className="text-[9px] font-mono font-bold text-[#0284C7] tracking-widest leading-tight">
          {year}
        </span>
      </div>
    </div>
  );
};
