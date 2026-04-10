"use client";

import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";

const MONTH_NAMES_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTH_NAMES_AR = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const DAY_NAMES_EN = ["Su","Mo","Tu","We","Th","Fr","Sa"];
const DAY_NAMES_AR = ["أح","اث","ثل","أر","خم","جم","سب"];

interface Props {
  rentType?: "daily" | "monthly" | "yearly"; // Type of rental unit
  pricePerUnit: number; // Price per day/month/year
  onDatesChange?: (checkIn: Date | null, checkOut: Date | null, unitCount: number) => void;
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

function isBefore(a: Date, b: Date) {
  return startOfDay(a) < startOfDay(b);
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function firstWeekday(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

export default function SmartDateRangePicker({ rentType = "daily", pricePerUnit, onDatesChange }: Props) {
  const { lang, darkMode: dm } = useAppStore();
  const t = (en: string, ar: string) => lang === "ar" ? ar : en;
  const ac = dm ? "#fbbf24" : "#ba0036";
  const acGrad = dm ? "linear-gradient(135deg, #b45309, #d97706)" : "linear-gradient(135deg, #ba0036, #FF385C)";
  const acTint = dm ? "rgba(251,191,36,0.1)" : "rgba(186,0,54,0.08)";
  const acShadow = dm ? "0 2px 10px rgba(180,83,9,0.4)" : "0 2px 10px rgba(186,0,54,0.4)";

  const today = startOfDay(new Date());
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [hover, setHover] = useState<Date | null>(null);
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState<"in" | "out">("in");

  // ══════════════════════════════════════════════════════════════
  // DAILY BOOKING LOGIC
  // ══════════════════════════════════════════════════════════════
  function handleDayClick(day: Date) {
    if (isBefore(day, today)) return;

    if (picking === "in") {
      setCheckIn(day);
      setCheckOut(null);
      setPicking("out");
      onDatesChange?.(day, null, 0);
    } else {
      if (checkIn && isBefore(day, checkIn)) {
        setCheckIn(day);
        setCheckOut(null);
        setPicking("out");
        onDatesChange?.(day, null, 0);
      } else {
        setCheckOut(day);
        setPicking("in");
        const nights = Math.round((day.getTime() - checkIn!.getTime()) / 86400000);
        onDatesChange?.(checkIn, day, nights);
        setOpen(false);
      }
    }
  }

  // ══════════════════════════════════════════════════════════════
  // MONTHLY BOOKING LOGIC
  // ══════════════════════════════════════════════════════════════
  function handleMonthClick(year: number, month: number) {
    const monthDate = new Date(year, month, 1);

    if (picking === "in") {
      setCheckIn(monthDate);
      setCheckOut(null);
      setPicking("out");
      onDatesChange?.(monthDate, null, 0);
    } else {
      if (checkIn && (year < checkIn.getFullYear() || (year === checkIn.getFullYear() && month < checkIn.getMonth()))) {
        // Selected month is before check-in, restart
        setCheckIn(monthDate);
        setCheckOut(null);
        setPicking("out");
        onDatesChange?.(monthDate, null, 0);
      } else {
        setCheckOut(monthDate);
        setPicking("in");

        // Calculate months between
        const monthsDiff = (year - checkIn!.getFullYear()) * 12 + (month - checkIn!.getMonth());
        onDatesChange?.(checkIn, monthDate, monthsDiff);
        setOpen(false);
      }
    }
  }

  // ══════════════════════════════════════════════════════════════
  // YEARLY BOOKING LOGIC
  // ══════════════════════════════════════════════════════════════
  function handleYearClick(year: number) {
    const yearDate = new Date(year, 0, 1);

    if (picking === "in") {
      setCheckIn(yearDate);
      setCheckOut(null);
      setPicking("out");
      onDatesChange?.(yearDate, null, 0);
    } else {
      if (year < checkIn!.getFullYear()) {
        setCheckIn(yearDate);
        setCheckOut(null);
        setPicking("out");
        onDatesChange?.(yearDate, null, 0);
      } else {
        setCheckOut(yearDate);
        setPicking("in");
        const yearsDiff = year - checkIn!.getFullYear();
        onDatesChange?.(checkIn, yearDate, yearsDiff);
        setOpen(false);
      }
    }
  }

  function clearDates() {
    setCheckIn(null);
    setCheckOut(null);
    setPicking("in");
    onDatesChange?.(null, null, 0);
  }

  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  }

  function nextMonth() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  }

  function formatDate(d: Date | null) {
    if (!d) return null;
    const months = lang === "ar" ? MONTH_NAMES_AR : MONTH_NAMES_EN;
    return `${d.getDate()} ${months[d.getMonth()]}`;
  }

  function formatMonth(year: number, month: number) {
    const months = lang === "ar" ? MONTH_NAMES_AR : MONTH_NAMES_EN;
    return `${months[month]} ${year}`;
  }

  // Calculate unit count
  const calculateUnitCount = () => {
    if (!checkIn || !checkOut) return null;

    if (rentType === "daily") {
      return Math.round((checkOut.getTime() - checkIn.getTime()) / 86400000);
    } else if (rentType === "monthly") {
      return (checkOut.getFullYear() - checkIn.getFullYear()) * 12 + (checkOut.getMonth() - checkIn.getMonth());
    } else if (rentType === "yearly") {
      return checkOut.getFullYear() - checkIn.getFullYear();
    }
    return null;
  };

  const unitCount = calculateUnitCount();
  const unitLabel = rentType === "daily" ? t("nights", "ليالٍ") : rentType === "monthly" ? t("months", "أشهر") : t("years", "سنوات");
  const inputLabel = rentType === "daily" ? t("Check-in", "تسجيل الوصول") : rentType === "monthly" ? t("Start Month", "شهر البداية") : t("Start Year", "سنة البداية");
  const outputLabel = rentType === "daily" ? t("Check-out", "تسجيل المغادرة") : rentType === "monthly" ? t("End Month", "شهر النهاية") : t("End Year", "سنة النهاية");

  // Daily calendar grid
  const total = daysInMonth(viewYear, viewMonth);
  const firstDay = firstWeekday(viewYear, viewMonth);
  const days: (Date | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: total }, (_, i) => new Date(viewYear, viewMonth, i + 1)),
  ];

  const monthLabel = (lang === "ar" ? MONTH_NAMES_AR : MONTH_NAMES_EN)[viewMonth];
  const dayNames = lang === "ar" ? DAY_NAMES_AR : DAY_NAMES_EN;

  // Monthly grid (all months of selected year)
  const monthsInYear = Array.from({ length: 12 }, (_, i) => ({ month: i, year: viewYear }));

  // Yearly grid (10 years)
  const yearsRange = Array.from({ length: 10 }, (_, i) => viewYear + i);

  return (
    <div className="mb-4">
      {/* Input Row */}
      <div className="grid grid-cols-2 rounded-xl overflow-hidden border-2 transition-all mb-3" style={{ borderColor: open ? ac : (dm ? "#3f3f46" : "#e4e4e7") }}>
        <button
          type="button"
          onClick={() => { setPicking("in"); setOpen(true); }}
          className={`flex flex-col items-start px-3 py-2.5 text-start transition-colors border-e ${dm ? "hover:bg-zinc-800 border-zinc-700" : "hover:bg-zinc-50 border-zinc-200"}`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-widest mb-0.5 ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
            {inputLabel}
          </span>
          <span className={`text-sm font-bold ${checkIn ? (dm ? "text-zinc-200" : "text-zinc-900") : (dm ? "text-zinc-500" : "text-zinc-400")}`}>
            {checkIn ? (rentType === "daily" ? formatDate(checkIn) : rentType === "monthly" ? formatMonth(checkIn.getFullYear(), checkIn.getMonth()) : checkIn.getFullYear()) : t("Add date", "أضف تاريخاً")}
          </span>
        </button>

        <button
          type="button"
          onClick={() => { if (checkIn) { setPicking("out"); setOpen(true); } else { setPicking("in"); setOpen(true); } }}
          className={`flex flex-col items-start px-3 py-2.5 text-start transition-colors ${dm ? "hover:bg-zinc-800" : "hover:bg-zinc-50"}`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-widest mb-0.5 ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
            {outputLabel}
          </span>
          <span className={`text-sm font-bold ${checkOut ? (dm ? "text-zinc-200" : "text-zinc-900") : (dm ? "text-zinc-500" : "text-zinc-400")}`}>
            {checkOut ? (rentType === "daily" ? formatDate(checkOut) : rentType === "monthly" ? formatMonth(checkOut.getFullYear(), checkOut.getMonth()) : checkOut.getFullYear()) : t("Add date", "أضف تاريخاً")}
          </span>
        </button>
      </div>

      {/* Calendar/Month/Year Picker Panel */}
      {open && (
        <div className={`rounded-2xl border overflow-hidden shadow-xl ${dm ? "border-zinc-700 bg-[#1a1a1d]" : "border-zinc-200 bg-white"}`}>
          {/* Header */}
          <div className="px-4 pt-4 pb-3" style={{ background: dm ? "linear-gradient(110deg, #1a1400, #2d1f00)" : "linear-gradient(110deg, #1a0a0d, #2d0f17)" }}>
            <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: dm ? "rgba(251,191,36,0.7)" : "rgba(255,160,178,0.7)" }}>
              {picking === "in" ? t("Select start", "اختر البداية") : t("Select end", "اختر النهاية")}
            </p>
            {rentType !== "yearly" && (
              <div className="flex items-center justify-between">
                <button type="button" onClick={prevMonth} className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors text-white">
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>chevron_left</span>
                </button>
                <span className="text-white font-extrabold text-sm" style={{ fontFamily: "var(--font-headline)" }}>
                  {rentType === "daily" ? `${monthLabel} ${viewYear}` : viewYear}
                </span>
                <button type="button" onClick={nextMonth} className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors text-white">
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>chevron_right</span>
                </button>
              </div>
            )}
          </div>

          <div className="px-3 pb-4 pt-3">
            {/* DAILY PICKER */}
            {rentType === "daily" && (
              <>
                {/* Day names */}
                <div className="grid grid-cols-7 mb-1">
                  {dayNames.map(d => (
                    <div key={d} className={`text-center text-[10px] font-bold py-1 ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
                      {d}
                    </div>
                  ))}
                </div>

                {/* Day cells */}
                <div className="grid grid-cols-7 gap-y-0.5">
                  {days.map((day, i) => {
                    if (!day) return <div key={i} />;

                    const isPast = isBefore(day, today);
                    const isToday = sameDay(day, today);
                    const start = checkIn && sameDay(day, checkIn);
                    const end = checkOut && sameDay(day, checkOut);
                    const inRange = checkIn && checkOut && day > checkIn && day < checkOut;
                    const isSelected = start || end;

                    return (
                      <div key={i} className="relative flex items-center justify-center">
                        {(inRange || (start && checkOut) || (end && checkIn)) && (
                          <div className="absolute inset-y-0.5" style={{ background: acTint, left: start ? "50%" : 0, right: end ? "50%" : 0, zIndex: 0 }} />
                        )}
                        <button
                          type="button"
                          disabled={isPast}
                          onClick={() => handleDayClick(day)}
                          onMouseEnter={() => setHover(day)}
                          onMouseLeave={() => setHover(null)}
                          className="relative z-10 w-8 h-8 flex items-center justify-center text-sm font-semibold rounded-full transition-all"
                          style={{
                            background: isSelected ? acGrad : isToday ? acTint : "transparent",
                            color: isSelected ? "white" : isPast ? (dm ? "#3f3f46" : "#d4d4d8") : isToday ? ac : (dm ? "#e4e4e7" : "#1a1a1a"),
                            fontWeight: isSelected || isToday ? 800 : 500,
                            boxShadow: isSelected ? acShadow : "none",
                            cursor: isPast ? "not-allowed" : "pointer",
                          }}
                        >
                          {day.getDate()}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* MONTHLY PICKER */}
            {rentType === "monthly" && (
              <div className="grid grid-cols-3 gap-2">
                {monthsInYear.map(({ month, year }) => {
                  const monthDate = new Date(year, month, 1);
                  const isPast = isBefore(monthDate, today);
                  const start = checkIn && checkIn.getFullYear() === year && checkIn.getMonth() === month;
                  const end = checkOut && checkOut.getFullYear() === year && checkOut.getMonth() === month;
                  const inRange = checkIn && checkOut && monthDate > checkIn && monthDate < checkOut;
                  const isSelected = start || end;
                  const monthNames = lang === "ar" ? MONTH_NAMES_AR : MONTH_NAMES_EN;

                  return (
                    <button
                      key={`${year}-${month}`}
                      type="button"
                      disabled={isPast}
                      onClick={() => handleMonthClick(year, month)}
                      className="py-3 px-2 rounded-lg font-semibold text-sm transition-all"
                      style={{
                        background: isSelected ? acGrad : inRange ? acTint : isPast ? (dm ? "#1f1f23" : "#f5f5f5") : "transparent",
                        color: isSelected ? "white" : isPast ? (dm ? "#3f3f46" : "#d4d4d8") : (dm ? "#e4e4e7" : "#1a1a1a"),
                        border: inRange && !isSelected ? `1px solid ${ac}` : "1px solid transparent",
                        cursor: isPast ? "not-allowed" : "pointer",
                      }}
                    >
                      {monthNames[month].substring(0, 3)}
                    </button>
                  );
                })}
              </div>
            )}

            {/* YEARLY PICKER */}
            {rentType === "yearly" && (
              <div className="grid grid-cols-3 gap-2">
                {yearsRange.map((year) => {
                  const yearDate = new Date(year, 0, 1);
                  const isPast = isBefore(yearDate, today);
                  const start = checkIn && checkIn.getFullYear() === year;
                  const end = checkOut && checkOut.getFullYear() === year;
                  const inRange = checkIn && checkOut && year > checkIn.getFullYear() && year < checkOut.getFullYear();
                  const isSelected = start || end;

                  return (
                    <button
                      key={year}
                      type="button"
                      disabled={isPast}
                      onClick={() => handleYearClick(year)}
                      className="py-3 px-2 rounded-lg font-semibold text-sm transition-all"
                      style={{
                        background: isSelected ? acGrad : inRange ? acTint : isPast ? (dm ? "#1f1f23" : "#f5f5f5") : "transparent",
                        color: isSelected ? "white" : isPast ? (dm ? "#3f3f46" : "#d4d4d8") : (dm ? "#e4e4e7" : "#1a1a1a"),
                        border: inRange && !isSelected ? `1px solid ${ac}` : "1px solid transparent",
                        cursor: isPast ? "not-allowed" : "pointer",
                      }}
                    >
                      {year}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Footer */}
            <div className={`mt-3 pt-3 border-t flex items-center justify-between ${dm ? "border-zinc-700" : "border-zinc-100"}`}>
              {unitCount !== null ? (
                <span className={`text-xs font-bold ${dm ? "text-zinc-300" : "text-zinc-600"}`}>
                  <span className="material-symbols-outlined text-xs align-middle me-1" style={{ color: ac, fontVariationSettings: "'FILL' 1" }}>
                    {rentType === "daily" ? "nights_stay" : rentType === "monthly" ? "calendar_month" : "event_repeat"}
                  </span>
                  {unitCount} {t(unitCount === 1 ? unitLabel.slice(0, -1) : unitLabel, unitLabel)}
                </span>
              ) : (
                <span className={`text-xs ${dm ? "text-zinc-500" : "text-zinc-400"}`}>
                  {picking === "in" ? t("Pick start date", "اختر تاريخ البداية") : t("Pick end date", "اختر تاريخ النهاية")}
                </span>
              )}
              <button
                type="button"
                onClick={clearDates}
                className={`text-xs font-bold underline transition-colors ${dm ? "text-zinc-500 hover:text-amber-400" : "text-zinc-400 hover:text-[#ba0036]"}`}
              >
                {t("Clear", "مسح")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
