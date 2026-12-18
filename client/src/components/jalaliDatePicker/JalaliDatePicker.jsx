import { useMemo, useState } from "react";
import "./JalaliDatePicker.css";

const formatter = new Intl.DateTimeFormat("en-u-ca-persian", { year: "numeric", month: "numeric", day: "numeric" });
const monthNames = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
const partsOf = (date) => {
  const parts = formatter.formatToParts(date);
  return Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, Number(part.value)]));
};
const parseIso = (value) => value ? new Date(`${value}T12:00:00`) : new Date();
const toIso = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

function JalaliDatePicker({ value, onChange, min, max, label }) {
  const selected = parseIso(value);
  const selectedParts = partsOf(selected);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({ year: selectedParts.year, month: selectedParts.month });
  const monthDates = useMemo(() => {
    const result = [];
    const from = new Date(view.year + 621, 0, 1, 12);
    const to = new Date(view.year + 622, 2, 31, 12);
    for (const cursor = new Date(from); cursor <= to; cursor.setDate(cursor.getDate() + 1)) {
      const parts = partsOf(cursor);
      if (parts.year === view.year && parts.month === view.month) result.push({ iso: toIso(cursor), day: parts.day, weekday: (cursor.getDay() + 1) % 7 });
    }
    return result;
  }, [view]);
  const firstWeekday = monthDates[0]?.weekday || 0;
  function moveMonth(amount) {
    const date = parseIso(monthDates[0]?.iso || value);
    date.setDate(date.getDate() + amount * 35);
    const parts = partsOf(date);
    setView({ year: parts.year, month: parts.month });
  }
  const display = `${selectedParts.year}/${String(selectedParts.month).padStart(2, "0")}/${String(selectedParts.day).padStart(2, "0")}`;
  const weekdays = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
  return <div className="jalali-picker"><span className="jalali-picker__label">{label}</span><button type="button" className="jalali-picker__trigger" onClick={() => { setView({ year: selectedParts.year, month: selectedParts.month }); setOpen(!open); }} aria-expanded={open}>{display}<span aria-hidden="true">▦</span></button>
    {open && <div className="jalali-picker__calendar"><div className="jalali-picker__header"><button type="button" onClick={() => moveMonth(1)} aria-label="ماه بعد">‹</button><strong>{monthNames[view.month - 1]} {view.year.toLocaleString("fa-IR")}</strong><button type="button" onClick={() => moveMonth(-1)} aria-label="ماه قبل">›</button></div><div className="jalali-picker__grid">{weekdays.map(day=><span className="jalali-picker__weekday" key={day}>{day}</span>)}{Array.from({length:firstWeekday},(_,index)=><span key={`empty-${index}`} />)}{monthDates.map(day=><button type="button" key={day.iso} disabled={(min && day.iso < min) || (max && day.iso > max)} className={day.iso===value?"is-selected":""} onClick={()=>{onChange(day.iso);setOpen(false);}}>{day.day.toLocaleString("fa-IR")}</button>)}</div><button type="button" className="jalali-picker__close" onClick={()=>setOpen(false)}>بستن</button></div>}
  </div>;
}
export default JalaliDatePicker;
