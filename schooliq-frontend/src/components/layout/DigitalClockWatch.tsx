"use client";

import React, { useEffect, useState } from "react";

const FULL_DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const SHORT_MONTHS = [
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

export const DigitalClockWatch: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const mountTimer = setTimeout(() => setMounted(true), 0);
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => {
      clearTimeout(mountTimer);
      clearInterval(interval);
    };
  }, []);

  if (!mounted) {
    return (
      <div className="hidden lg:flex h-11 w-[176px] items-center justify-center rounded-full border border-[#0B5ED7]/40 bg-[#F0F7FF] dark:bg-[#0B1E47] text-[10px] font-bold text-[#0B1E47] dark:text-sky-200 shrink-0">
        Syncing...
      </div>
    );
  }

  const dayName = FULL_DAYS[now.getDay()];
  const monthName = SHORT_MONTHS[now.getMonth()];
  const dateNum = now.getDate();
  const yearNum = now.getFullYear();

  const rawHours = now.getHours();
  const isPM = rawHours >= 12;
  const hours12 = rawHours % 12 || 12;
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();

  const timeStr = `${String(hours12).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  const period = isPM ? "PM" : "AM";

  // Smooth live analog angles
  const minuteAngle = minutes * 6 + seconds * 0.1;
  const hourAngle = (hours12 % 12) * 30 + minutes * 0.5;

  return (
    <div
      suppressHydrationWarning
      title={`${dayName}, ${monthName} ${dateNum}, ${yearNum} • ${timeStr}:${String(seconds).padStart(2, "0")} ${period}`}
      className="relative hidden lg:flex items-center shrink-0 select-none pr-1.5 pb-1"
    >
      {/* Back deep SchoolIQ Navy offset layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[4px] bottom-0 left-[5px] right-0 rounded-full bg-[#051336] dark:bg-[#0284C7]"
      />
      {/* Middle electric SchoolIQ Blue offset layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[2px] bottom-[2px] left-[2.5px] right-[2.5px] rounded-full border-[1.2px] border-[#0B1E47] dark:border-[#38BDF8] bg-[#1D4ED8] dark:bg-[#0369A1]"
      />

      {/* Front SchoolIQ theme pill face */}
      <div className="relative z-10 flex items-center gap-2.5 rounded-full border-[1.4px] border-[#0B1E47] dark:border-[#38BDF8] bg-[#F0F7FF] dark:bg-[#0B1E47] px-2.5 py-1 shadow-xs">
        {/* Analog Clock in SchoolIQ Blue & Cyan */}
        <svg
          viewBox="0 0 40 40"
          className="h-[36px] w-[36px] shrink-0"
          aria-hidden="true"
        >
          <circle
            cx="20"
            cy="20"
            r="17.5"
            className="fill-white dark:fill-[#0F2752] stroke-[#0B5ED7] dark:stroke-[#38BDF8]"
            strokeWidth="1.9"
          />
          {/* Minute hand (long bright cyan-blue) */}
          <line
            x1="20"
            y1="20"
            x2="20"
            y2="5.5"
            className="stroke-[#0284C7] dark:stroke-[#38BDF8]"
            strokeWidth="1.5"
            strokeLinecap="round"
            transform={`rotate(${minuteAngle} 20 20)`}
          />
          {/* Hour hand (short deep blue) */}
          <line
            x1="20"
            y1="20"
            x2="20"
            y2="10.2"
            className="stroke-[#0B1E47] dark:stroke-[#E0F2FE]"
            strokeWidth="1.85"
            strokeLinecap="round"
            transform={`rotate(${hourAngle} 20 20)`}
          />
          {/* Center pivot dot */}
          <circle cx="20" cy="20" r="1.8" className="fill-[#0B5ED7] dark:fill-[#38BDF8]" />
        </svg>

        {/* Right Info Stack */}
        <div className="flex flex-col justify-center pr-2 leading-none">
          <span className="text-[8.5px] font-semibold tracking-tight text-[#1E40AF] dark:text-sky-300">
            {dayName}
          </span>
          <span className="mt-[2px] text-[11px] font-extrabold tracking-tight text-[#0B1E47] dark:text-white">
            {monthName} {dateNum}, {yearNum}
          </span>
          <div className="my-[2.5px] h-px w-full bg-[#BFDBFE] dark:bg-[#1E3A8A]" />
          <div className="flex items-baseline gap-1">
            <span className="text-[11px] font-extrabold tracking-tight text-[#0B1E47] dark:text-white tabular-nums">
              {timeStr}
            </span>
            <span className="text-[8px] font-extrabold tracking-wide text-[#0B5ED7] dark:text-[#38BDF8]">
              {period}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
