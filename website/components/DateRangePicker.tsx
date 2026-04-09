"use client";

import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";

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
  // 0=Sun … 6=Sat
  return new Date(year, month, 1).getDay();
}

const MONTH_NAMES_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTH_NAMES_AR = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const DAY_NAMES_EN = ["Su","Mo","Tu","We","Th","Fr","Sa"];
const DAY_NAMES_AR = ["أح","اث","ثل","أر","خم","جم","سب"];

interface Props {
  onDatesChange?: (checkIn: Date | null, checkOut: Date | null) => void;
}

export default function DateRangePicker({ onDatesChange }: Props) {
  const { lang } = useAppStore();
  const t = (en: string, ar: string) => lang === "ar" ? ar : en;

  const today = startOfDay(new Date());
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [hover, setHover] = useState<Date | null>(null);
  const [open, setOpen] = useState(false);
  // "in" = picking check-in, "out" = picking check-out
  const [picking, setPicking] = useState<"in" | "out">("in");

  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  }

  function handleDayClick(day: Date) {
    if (isBefore(day, today)) return; // past — disabled

    if (picking === "in") {
      setCheckIn(day);
      setCheckOut(null);
      setPicking("out");
      onDatesChange?.(day, null);
    } else {
      if (checkIn && isBefore(day, checkIn)) {
        // clicked before check-in → restart
        setCheckIn(day);
        setCheckOut(null);
        setPicking("out");
        onDatesChange?.(day, null);
      } else {
        setCheckOut(day);
        setPicking("in");
        setOpen(false);
        onDatesChange?.(checkIn, day);
      }
    }
  }

  function clearDates() {
    setCheckIn(null);
    setCheckOut(null);
    setPicking("in");
    onDatesChange?.(null, null);
  }

  function isInRange(day: Date): boolean {
    const end = picking === "out" && hover ? hover : checkOut;
    if (!checkIn || !end) return false;
    const d = startOfDay(day);
    const a = startOfDay(checkIn);
    const b = startOfDay(end);
    return d > (a < b ? a : b) && d < (a < b ? b : a);
  }

  function isRangeStart(day: Date) { return !!checkIn && sameDay(day, checkIn); }
  function isRangeEnd(day: Date) {
    const end = picking === "out" && hover ? hover : checkOut;
    return !!end && sameDay(day, end);
  }

  function formatDate(d: Date | null) {
    if (!d) return null;
    const months = lang === "ar" ? MONTH_NAMES_AR : MONTH_NAMES_EN;
    return `${d.getDate()} ${months[d.getMonth()]}`;
  }

  const total = daysInMonth(viewYear, viewMonth);
  const firstDay = firstWeekday(viewYear, viewMonth);
  const days: (Date | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: total }, (_, i) => new Date(viewYear, viewMonth, i + 1)),
  ];

  const monthLabel = (lang === "ar" ? MONTH_NAMES_AR : MONTH_NAMES_EN)[viewMonth];
  const dayNames = lang === "ar" ? DAY_NAMES_AR : DAY_NAMES_EN;

  const nights = checkIn && checkOut
    ? Math.round((checkOut.getTime() - checkIn.getTime()) / 86400000)
    : null;

  return (
    <div className="mb-4">
      {/* Check-in / Check-out inputs */}
      <div
        className="grid grid-cols-2 rounded-xl overflow-hidden border-2 transition-all mb-3"
        style={{ borderColor: open ? "#ba0036" : "#e4e4e7" }}
      >
        {/* Check-in */}
        <button
          type="button"
          onClick={() => { setPicking("in"); setOpen(true); }}
          className="flex flex-col items-start px-3 py-2.5 text-start hover:bg-zinc-50 transition-colors border-e border-zinc-200"
        >
          <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-0.5">
            {t("Check-in", "تسجيل الوصول")}
          </span>
          <span className={`text-sm font-bold ${checkIn ? "text-zinc-900" : "text-zinc-400"}`}>
            {checkIn ? formatDate(checkIn) : t("Add date", "أضف تاريخاً")}
          </span>
        </button>

        {/* Check-out */}
        <button
          type="button"
          onClick={() => { if (checkIn) { setPicking("out"); setOpen(true); } else { setPicking("in"); setOpen(true); } }}
          className="flex flex-col items-start px-3 py-2.5 text-start hover:bg-zinc-50 transition-colors"
        >
          <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-0.5">
            {t("Check-out", "تسجيل المغادرة")}
          </span>
          <span className={`text-sm font-bold ${checkOut ? "text-zinc-900" : "text-zinc-400"}`}>
            {checkOut ? formatDate(checkOut) : t("Add date", "أضف تاريخاً")}
          </span>
        </button>
      </div>

      {/* Calendar panel */}
      {open && (
        <div
          className="rounded-2xl border border-zinc-200 overflow-hidden shadow-xl"
          style={{ background: "white" }}
        >
          {/* Header */}
          <div
            className="px-4 pt-4 pb-3"
            style={{ background: "linear-gradient(110deg, #1a0a0d, #2d0f17)" }}
          >
            <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: "rgba(255,160,178,0.7)" }}>
              {picking === "in"
                ? t("Select check-in date", "اختر تاريخ الوصول")
                : t("Select check-out date", "اختر تاريخ المغادرة")}
            </p>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={prevMonth}
                className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors text-white"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>chevron_left</span>
              </button>
              <span className="text-white font-extrabold text-sm" style={{ fontFamily: "var(--font-headline)" }}>
                {monthLabel} {viewYear}
              </span>
              <button
                type="button"
                onClick={nextMonth}
                className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors text-white"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>chevron_right</span>
              </button>
            </div>
          </div>

          <div className="px-3 pb-4 pt-3">
            {/* Day names */}
            <div className="grid grid-cols-7 mb-1">
              {dayNames.map(d => (
                <div key={d} className="text-center text-[10px] font-bold text-zinc-400 py-1">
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
                const start = isRangeStart(day);
                const end = isRangeEnd(day);
                const inRange = isInRange(day);
                const isSelected = start || end;

                return (
                  <div key={i} className="relative flex items-center justify-center">
                    {/* Range highlight strip */}
                    {(inRange || (start && (checkOut || (hover && picking === "out"))) || (end && checkIn)) && (
                      <div
                        className="absolute inset-y-0.5"
                        style={{
                          background: "rgba(186,0,54,0.08)",
                          left: start ? "50%" : 0,
                          right: end ? "50%" : 0,
                          zIndex: 0,
                        }}
                      />
                    )}
                    <button
                      type="button"
                      disabled={isPast}
                      onClick={() => handleDayClick(day)}
                      onMouseEnter={() => setHover(day)}
                      onMouseLeave={() => setHover(null)}
                      className="relative z-10 w-8 h-8 flex items-center justify-center text-sm font-semibold rounded-full transition-all"
                      style={{
                        background: isSelected
                          ? "linear-gradient(135deg, #ba0036, #FF385C)"
                          : isToday
                          ? "rgba(186,0,54,0.08)"
                          : "transparent",
                        color: isSelected
                          ? "white"
                          : isPast
                          ? "#d4d4d8"
                          : isToday
                          ? "#ba0036"
                          : "#1a1a1a",
                        fontWeight: isSelected || isToday ? 800 : 500,
                        boxShadow: isSelected ? "0 2px 10px rgba(186,0,54,0.4)" : "none",
                        cursor: isPast ? "not-allowed" : "pointer",
                      }}
                    >
                      {day.getDate()}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
              {nights !== null ? (
                <span className="text-xs font-bold text-zinc-600">
                  <span className="material-symbols-outlined text-xs align-middle me-1 text-[#ba0036]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    nights_stay
                  </span>
                  {nights} {t(nights === 1 ? "night" : "nights", nights === 1 ? "ليلة" : "ليالٍ")}
                </span>
              ) : (
                <span className="text-xs text-zinc-400">
                  {picking === "in"
                    ? t("Pick a check-in date", "اختر تاريخ الوصول")
                    : t("Now pick check-out", "اختر تاريخ المغادرة")}
                </span>
              )}
              <button
                type="button"
                onClick={clearDates}
                className="text-xs font-bold underline text-zinc-400 hover:text-[#ba0036] transition-colors"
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
