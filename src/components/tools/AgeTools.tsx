"use client";
import { trackToolEvent } from "@/lib/analytics";
import { recordToolActivity } from "@/lib/tool-usage";
import { Icon } from "@/components/icon";
import { useMemo, useState } from "react";
import { Button, Card, CopyButton, Input, Label, Stat, WinnerBanner } from "@/components/ui";
import { ageBetween, formatLongDate, nextBirthday, parseDateInput, toInputValue, validateBirthDate } from "@/lib/age";

function todayStr() { return toInputValue(new Date()); }
function ErrorBox({ msg }: { msg: string }) {
  return msg ? <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950 dark:text-red-300">{msg}</p> : null;
}
export function AgeCalculator() {
  const [dob, setDob] = useState(""); const [target, setTarget] = useState(todayStr()); const [err, setErr] = useState("");
  const [result, setResult] = useState<any>(null);
  function calc() {
    const d = parseDateInput(dob), t = parseDateInput(target || todayStr());
    if (!d || !t) { setErr("Please enter valid dates."); setResult(null); return; }
    const v = validateBirthDate(d, t); if (v) { setErr(v); setResult(null); return; }
    setErr("");
    const age = ageBetween(d, t); const nb = nextBirthday(d, t);
    setResult({ ...age, dob: d, target: t, nb, bornWeekday: d.toLocaleDateString("en-US", { weekday: "long" }) });
    recordToolActivity();
    trackToolEvent("age_calculated"); trackToolEvent("tool_use"); trackToolEvent("tool_result");
  }
  return <Card>
    <div className="grid gap-4 sm:grid-cols-2">
      <div><Label htmlFor="ac-dob">Date of birth *</Label><Input id="ac-dob" type="date" value={dob} onChange={e => setDob(e.target.value)} required /></div>
      <div><Label htmlFor="ac-target">Age on date</Label><Input id="ac-target" type="date" value={target} onChange={e => setTarget(e.target.value)} /></div>
    </div><ErrorBox msg={err} />
    <div className="mt-4"><Button size="lg" onClick={calc}><Icon name="calendar_month" className="text-[16px]" /> Calculate age</Button></div>
    {result && <div className="mt-6">
      <WinnerBanner dot="sage" label="Your age" value={<>{result.years} <span className="text-xl font-bold">yrs</span> {result.months} <span className="text-xl font-bold">mo</span> {result.days} <span className="text-xl font-bold">days</span></>} />
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat tone="blue" label="Total months" value={result.totalMonths.toLocaleString()} />
        <Stat tone="blue" label="Total weeks" value={result.totalWeeks.toLocaleString()} />
        <Stat tone="blue" label="Total days" value={result.totalDays.toLocaleString()} />
        <Stat tone="rose" label="Total hours" value={result.totalHours.toLocaleString()} />
        <Stat tone="sage" label="Born on" value={result.bornWeekday} />
        <Stat tone="ochre" label="Next birthday" value={formatLongDate(result.nb.date)} />
        <Stat tone="ochre" label="Days to next birthday" value={result.nb.isToday ? "Today!" : result.nb.daysRemaining} />
      </div>
      <div className="mt-4"><CopyButton text={`Age: ${result.years}y ${result.months}m ${result.days}d (${result.totalDays.toLocaleString()} days lived)`} label="Copy summary" /></div>
    </div>}
  </Card>;
}
export function AgeDifferenceCalculator() {
  const [a, setA] = useState(""); const [b, setB] = useState(""); const [err, setErr] = useState("");
  const [result, setResult] = useState<ReturnType<typeof ageBetween> | null>(null);
  const run = () => {
    const da = parseDateInput(a), db = parseDateInput(b);
    if (!da || !db) { setErr("Please enter both dates of birth."); return; }
    setErr(""); const [early, late] = da < db ? [da, db] : [db, da]; setResult(ageBetween(early, late)); recordToolActivity(); trackToolEvent("age_calculated"); trackToolEvent("tool_use"); trackToolEvent("tool_result");
  };
  return <Card>
    <div className="grid gap-4 sm:grid-cols-2">
      <div><Label htmlFor="ad-a">First date of birth</Label><Input id="ad-a" type="date" value={a} onChange={e => setA(e.target.value)} /></div>
      <div><Label htmlFor="ad-b">Second date of birth</Label><Input id="ad-b" type="date" value={b} onChange={e => setB(e.target.value)} /></div>
    </div><ErrorBox msg={err} />
    <div className="mt-4"><Button size="lg" onClick={run}><Icon name="calendar_month" className="text-[16px]" /> Calculate difference</Button></div>
    {result && <div className="mt-6">
      <WinnerBanner dot="sage" label="Age gap" value={<>{result.years} <span className="text-xl font-bold">yrs</span> {result.months} <span className="text-xl font-bold">mo</span> {result.days} <span className="text-xl font-bold">days</span></>} />
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat tone="blue" label="Years apart" value={result.years} /><Stat tone="blue" label="Months" value={result.months} />
        <Stat tone="blue" label="Days" value={result.days} /><Stat tone="rose" label="Total days apart" value={result.totalDays.toLocaleString()} />
      </div>
    </div>}
  </Card>;
}
function BirthdayForm({ mode }: { mode: "days" | "next" }) {
  const [dob, setDob] = useState(""); const [err, setErr] = useState("");
  const nb = useMemo(() => { const d = parseDateInput(dob); return d ? nextBirthday(d) : null; }, [dob]);
  const run = () => { const d = parseDateInput(dob); if (!d) { setErr("Please enter a valid birthday."); return; } const v = validateBirthDate(d, new Date()); setErr(v ?? ""); if (!v) { recordToolActivity(); trackToolEvent("age_calculated"); trackToolEvent("tool_use"); trackToolEvent("tool_result"); } };
  return <Card>
    <Label htmlFor={`bd-${mode}`}>Your birthday (date of birth)</Label>
    <Input id={`bd-${mode}`} type="date" value={dob} onChange={e => setDob(e.target.value)} />
    <p className="mt-2 text-xs text-on-surface-variant">Policy: 29 February birthdays are observed on 1 March in non-leap years.</p>
    <div className="mt-4"><Button size="lg" onClick={run}><Icon name="cake" className="text-[16px]" /> Calculate</Button></div><ErrorBox msg={err} />
    {nb && !err && <div className="mt-6">
      {mode === "days"
        ? <WinnerBanner dot="ochre" label="Countdown" value={nb.isToday ? "Happy birthday — today!" : `${nb.daysRemaining} day${nb.daysRemaining === 1 ? "" : "s"}`} />
        : <WinnerBanner dot="ochre" label="Next birthday" value={formatLongDate(nb.date)} />}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat tone="ochre" label="Next birthday" value={formatLongDate(nb.date)} /><Stat tone="blue" label="Weekday" value={nb.weekday} />
        <Stat tone="sage" label="Days remaining" value={nb.isToday ? "Today" : nb.daysRemaining} /><Stat tone="rose" label="Turning age" value={nb.turningAge} />
      </div>
    </div>}
  </Card>;
}
export function DaysUntilBirthday() { return <BirthdayForm mode="days" />; }
export function NextBirthdayCalculator() { return <BirthdayForm mode="next" />; }
