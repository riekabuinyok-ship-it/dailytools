"use client";
import { Icon } from "@/components/icon";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Card, Checkbox, CopyButton, Input, Label, Textarea, WinnerBanner } from "@/components/ui";
import { parseList, makeTeams, pickWinners, randomNumbers, ClassroomPicker, dedupeKeepOrder, spinRotation, wheelPointerIndex } from "@/lib/random";
import { secureRandomInt, shuffleSecure } from "@/lib/utils";
import { trackToolEvent } from "@/lib/analytics";
import { recordToolActivity } from "@/lib/tool-usage";
import { WinnerPopup } from "@/components/wheel-celebration";

// Harmonious cobalt wheel palette (matches the design system)
const SLICE_PALETTE = ["#0037B0", "#006591", "#1D4ED8", "#047857", "#B45309", "#4338CA", "#0284C7", "#7F2500"];
const CELEBRATE_KEY = "dt-wheel-celebrate";

export function SpinWheel({ title, initial, allowRemove = true, storageKey }: { title: string; initial: string[]; allowRemove?: boolean; storageKey?: string }) {
  const [text, setText] = useState(() => initial.join("\n"));
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [autoRemove, setAutoRemove] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState(true);
  const [popupOpen, setPopupOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const mutedRef = useRef(false);
  const celebrateRef = useRef(true);
  const celebrateLoaded = useRef(false);
  const pendingRemove = useRef<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const audioRef = useRef<AudioContext | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const entries = useMemo(() => dedupeKeepOrder(parseList(text)), [text]);
  const entriesKey = entries.join("\n");

  // Slice colours are assigned randomly and re-shuffled when the list changes.
  // They start empty so server and client markup match, then fill in after mount.
  const [colors, setColors] = useState<string[]>([]);
  useEffect(() => {
    const pool = shuffleSecure(SLICE_PALETTE);
    setColors(entries.map((_, i) => pool[i % pool.length]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entriesKey]);
  const colorAt = (i: number) => colors[i] ?? SLICE_PALETTE[i % SLICE_PALETTE.length];

  useEffect(() => { mutedRef.current = muted; }, [muted]);
  useEffect(() => { celebrateRef.current = celebrate; }, [celebrate]);
  useEffect(() => {
    if (celebrateLoaded.current) { try { localStorage.setItem(CELEBRATE_KEY, celebrate ? "1" : "0"); } catch {} return; }
    celebrateLoaded.current = true;
    try { if (localStorage.getItem(CELEBRATE_KEY) === "0") setCelebrate(false); } catch {}
  }, [celebrate]);
  // Restore saved entries / shared wheel after mount.
  useEffect(() => {
    if (location.hash.startsWith("#wheel=")) {
      try { const decoded = decodeURIComponent(escape(atob(location.hash.slice(7)))); if (decoded.trim()) setText(decoded); } catch {}
      return;
    }
    if (!storageKey) return;
    try { const saved = localStorage.getItem(storageKey); if (saved) setText(saved); } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);
  useEffect(() => { if (storageKey) { try { localStorage.setItem(storageKey, text); } catch {} } }, [text, storageKey]);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  };

  const draw = useCallback((rot: number) => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const size = canvas.width, cx = size / 2, cy = size / 2, radius = size / 2 - 6;
    ctx.clearRect(0, 0, size, size);

    if (!entries.length) {
      ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = "#EDEDF9"; ctx.fill();
      ctx.fillStyle = "#434655";
      ctx.font = '600 18px "Instrument Sans", system-ui, sans-serif';
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("Add names to spin", cx, cy);
      return;
    }

    const arc = (Math.PI * 2) / entries.length;
    entries.forEach((name, i) => {
      const start = rot + i * arc;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, radius, start, start + arc); ctx.closePath();
      ctx.fillStyle = colorAt(i); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = "#FFFFFF"; ctx.stroke();

      ctx.save(); ctx.translate(cx, cy); ctx.rotate(start + arc / 2);
      ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillStyle = "#FFFFFF";
      const fontSize = entries.length > 14 ? 14 : entries.length > 8 ? 16 : 20;
      ctx.font = `700 ${fontSize}px "Space Grotesk", system-ui, sans-serif`;
      const label = name.length > 14 ? name.slice(0, 13) + "…" : name;
      ctx.fillText(label, radius - 28, 0);
      ctx.restore();
    });
  }, [entries, colors]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { draw(rotation); }, [draw, rotation]);

  const tick = () => {
    if (mutedRef.current) return;
    try {
      audioRef.current ??= new (window.AudioContext || (window as any).webkitAudioContext)();
      const ctx = audioRef.current; const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "square"; o.frequency.value = 880;
      g.gain.setValueAtTime(0.04, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.06);
    } catch {}
  };

  const fanfare = () => {
    if (mutedRef.current) return;
    try {
      audioRef.current ??= new (window.AudioContext || (window as any).webkitAudioContext)();
      const ctx = audioRef.current;
      if (ctx.state === "suspended") void ctx.resume();
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const at = ctx.currentTime + i * 0.09;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "triangle"; o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.08, at + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, at + (i === 3 ? 0.5 : 0.22));
        o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + 0.55);
      });
    } catch {}
  };

  const dropEntry = (name: string) => setText(curr => curr.split(/\r?\n/).filter(n => n.trim() !== name).join("\n"));

  const spinList = (source: string[]) => {
    if (spinning) return;
    if (source.length < 2) { showToast("Add at least 2 names to spin."); return; }
    const count = source.length;
    const winIdx = secureRandomInt(count);
    const totalDeg = spinRotation(rotation, winIdx, count);
    const start = performance.now(), duration = 3800;
    const startDeg = (rotation * 180) / Math.PI;
    let lastSeg = -1;
    setSpinning(true); setWinner(null); setPopupOpen(false); pendingRemove.current = null;
    trackToolEvent("wheel_spin");

    const animate = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4); // easeOutQuart
      const curRad = ((startDeg + totalDeg * eased) * Math.PI) / 180;
      setRotation(curRad);
      const segIdx = wheelPointerIndex(curRad, count);
      if (segIdx !== lastSeg) { lastSeg = segIdx; if (t < 1) tick(); }
      if (t < 1) { rafRef.current = requestAnimationFrame(animate); return; }

      setSpinning(false);
      // The displayed winner always matches the segment under the pointer.
      const shown = source[wheelPointerIndex(curRad, count)] ?? source[winIdx];
      setWinner(shown);
      // Only the real completed animation time counts towards spinning hours — never idle time.
      recordToolActivity(undefined, (now - start) / 1000);
      trackToolEvent("tool_use"); trackToolEvent("tool_result");
      setHistory(prev => [shown, ...prev].slice(0, 6));
      if (celebrateRef.current) { setBurstKey(k => k + 1); setPopupOpen(true); fanfare(); }
      if (autoRemove) { if (celebrateRef.current) pendingRemove.current = shown; else setTimeout(() => dropEntry(shown), 900); }
    };
    rafRef.current = requestAnimationFrame(animate);
  };
  const spin = () => spinList(entries);
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const closePopup = () => {
    setPopupOpen(false);
    const name = pendingRemove.current; pendingRemove.current = null;
    if (name) dropEntry(name);
  };
  const spinAgainFromPopup = () => {
    const name = pendingRemove.current; pendingRemove.current = null;
    setPopupOpen(false);
    if (!name) { spin(); return; }
    const next = entries.filter(e => e !== name);
    setText(next.join("\n")); spinList(next);
  };
  const removeWinnerFromPopup = () => { pendingRemove.current = null; setPopupOpen(false); removeWinner(); };

  const removeEntry = (name: string) => {
    if (spinning) return;
    setText(entries.filter(e => e !== name).join("\n"));
  };
  const removeWinner = () => { if (winner) { removeEntry(winner); setWinner(null); } };
  const shuffleEntries = () => { if (!spinning) setText(shuffleSecure(entries).join("\n")); };
  const sortEntries = () => { if (!spinning) setText([...entries].sort((a, b) => a.localeCompare(b)).join("\n")); };
  const reset = () => {
    if (spinning) return;
    setText(initial.join("\n")); setWinner(null); setHistory([]); setRotation(0);
    showToast("Reset to default names.");
  };
  const share = async () => {
    const hash = btoa(unescape(encodeURIComponent(entries.join("\n"))));
    const url = `${location.origin}${location.pathname}#wheel=${hash}`;
    try { await navigator.clipboard.writeText(url); trackToolEvent("tool_shared"); showToast("Shareable wheel link copied!"); }
    catch { showToast("Could not copy the link — copy it from the address bar after sharing."); }
  };

  return (
    <div className="grid grid-cols-1 items-start gap-gutter-xl rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg lg:grid-cols-12 lg:p-gutter-xl">
      {/* Wheel stage */}
      <div className="flex flex-col items-center gap-gutter-lg lg:col-span-7">
        {winner && (
          <div className="flex w-full flex-col justify-between gap-gutter-md rounded border border-primary bg-secondary-container p-gutter-md sm:flex-row sm:items-center" role="status" aria-live="polite">
            <div className="flex items-center gap-gutter-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-primary text-on-primary"><Icon name="emoji_events" className="text-[20px]" /></span>
              <div>
                <span className="block font-mono text-label-sm uppercase text-on-secondary-container">Selected winner</span>
                <span className="font-headline text-headline-md text-on-surface">{winner}</span>
              </div>
            </div>
            <div className="flex items-center gap-gutter-xs">
              {allowRemove && (
                <button type="button" onClick={removeWinner} className="rounded-sm border border-outline-variant bg-surface-container-lowest px-3 py-1.5 font-body text-label-lg text-on-surface transition-colors duration-state-change hover:border-error hover:text-error">
                  Remove winner
                </button>
              )}
              <button type="button" onClick={spin} disabled={spinning} className="rounded-sm bg-primary px-3 py-1.5 font-body text-label-lg text-on-primary transition-colors duration-state-change hover:bg-primary-container disabled:opacity-50">
                Spin again
              </button>
            </div>
          </div>
        )}

        <div ref={stageRef} className="wheel-fullscreen relative flex w-full max-w-[440px] items-center justify-center py-gutter-sm">
          {/* Pointer pin sits outside the rim so slice labels are never clipped */}
          <div className="pointer-events-none absolute -top-1 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center" aria-hidden>
            <svg width="36" height="40" viewBox="0 0 36 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 38L4 12C2.5 9.2 4.5 4 8 4H28C31.5 4 33.5 9.2 32 12L18 38Z" fill="#0037B0" stroke="#FFFFFF" strokeWidth="3" />
              <circle cx="18" cy="12" r="3.5" fill="#FFFFFF" />
            </svg>
          </div>
          <div className="relative aspect-square w-full rounded-full border border-outline-variant bg-surface-container p-2">
            <canvas ref={canvasRef} width={520} height={520} onClick={spin} className="block h-full w-full cursor-pointer rounded-full" role="img" aria-label={`${title} wheel${winner ? `, winner ${winner}` : ""}`} />
            <button type="button" onClick={spin} aria-label="Spin the wheel" disabled={spinning}
              className="absolute left-1/2 top-1/2 z-10 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-primary bg-surface-container-lowest font-headline text-label-lg text-primary transition-transform duration-state-change hover:scale-105 active:scale-95 disabled:opacity-50">
              {spinning ? "…" : "SPIN"}
            </button>
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center justify-center gap-gutter-sm">
          <button type="button" onClick={spin} disabled={spinning || entries.length < 2}
            className="inline-flex items-center justify-center gap-gutter-sm rounded-sm bg-primary px-gutter-xl py-3 font-body text-label-lg text-on-primary transition-colors duration-state-change hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-50">
            <Icon name="play_arrow" className="text-[18px]" /> {spinning ? "Spinning…" : "Spin wheel"}
          </button>
          <button type="button" onClick={() => setMuted(!muted)} aria-label="Toggle sound effects" aria-pressed={!muted}
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-outline-variant bg-surface-container-lowest text-on-surface transition-colors duration-state-change hover:border-primary hover:text-primary">
            <Icon name={muted ? "volume_off" : "volume_up"} className="text-[20px]" />
          </button>
          <button type="button" onClick={() => setCelebrate(c => !c)} aria-label="Toggle celebration popup" aria-pressed={celebrate}
            title={celebrate ? "Celebration popup on" : "Celebration popup off"}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-sm border border-outline-variant bg-surface-container-lowest transition-colors duration-state-change hover:border-primary ${celebrate ? "text-primary" : "text-on-surface-variant opacity-60"}`}>
            <Icon name="auto_awesome" className="text-[20px]" />
          </button>
          <button type="button" onClick={reset} disabled={spinning}
            className="inline-flex items-center justify-center gap-gutter-xs rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-md py-3 font-body text-label-lg text-on-surface transition-colors duration-state-change hover:border-primary hover:text-primary disabled:opacity-50">
            <Icon name="refresh" className="text-[18px]" /> Reset
          </button>
          <button type="button" onClick={() => stageRef.current?.requestFullscreen?.().catch(() => {})}
            className="inline-flex items-center justify-center gap-gutter-xs rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-md py-3 font-body text-label-lg text-on-surface transition-colors duration-state-change hover:border-primary hover:text-primary">
            <Icon name="fullscreen" className="text-[18px]" /> Fullscreen
          </button>
          <button type="button" onClick={share}
            className="inline-flex items-center justify-center gap-gutter-xs rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-md py-3 font-body text-label-lg text-primary transition-colors duration-state-change hover:border-primary hover:bg-secondary-container">
            <Icon name="share" className="text-[18px]" /> Share link
          </button>
        </div>
      </div>

      {/* Entries panel */}
      <div className="flex flex-col gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-lg lg:col-span-5">
        <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <h2 className="font-headline text-title-lg text-on-surface">Entries</h2>
            <span className="rounded-full bg-primary px-2.5 py-0.5 font-mono text-label-sm tabular-nums text-on-primary">{entries.length}</span>
          </div>
          <div className="flex items-center gap-gutter-xs">
            <button type="button" onClick={shuffleEntries} title="Shuffle names" className="inline-flex items-center gap-1 rounded-sm border border-outline-variant bg-surface-container-lowest px-2.5 py-1 font-mono text-label-sm text-on-surface-variant transition-colors duration-state-change hover:border-primary hover:text-primary">
              <Icon name="shuffle" className="text-[14px]" /> Shuffle
            </button>
            <button type="button" onClick={sortEntries} title="Sort alphabetically" className="inline-flex items-center gap-1 rounded-sm border border-outline-variant bg-surface-container-lowest px-2.5 py-1 font-mono text-label-sm text-on-surface-variant transition-colors duration-state-change hover:border-primary hover:text-primary">
              <Icon name="sort_by_alpha" className="text-[14px]" /> Sort
            </button>
          </div>
        </div>

        <label htmlFor={`wheel-${title}`} className="flex flex-col gap-gutter-xs">
          <span className="font-body text-body-sm text-on-surface-variant">One name per line — duplicates are automatically removed.</span>
          <textarea id={`wheel-${title}`} rows={8} value={text} onChange={e => setText(e.target.value)} disabled={spinning} placeholder="Enter names, one per line…"
            className="w-full resize-y rounded-sm border border-outline-variant bg-surface-container-lowest p-gutter-md font-body text-body-md leading-relaxed text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60" />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-gutter-md rounded-sm border border-outline-variant bg-surface-container-lowest p-gutter-sm">
          <span className="font-body text-body-sm text-on-surface">Remove winner automatically after spin</span>
          <Checkbox checked={autoRemove} onChange={e => setAutoRemove(e.target.checked)} />
        </label>

        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm uppercase text-on-surface-variant">Active slices</span>
          <div className="flex flex-wrap gap-gutter-xs">
            {entries.map((name, i) => (
              <span key={name} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-2.5 py-1 font-body text-body-sm text-on-surface">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: colorAt(i) }} aria-hidden />
                {name}
                <button type="button" onClick={() => removeEntry(name)} aria-label={`Remove ${name}`} className="ml-0.5 leading-none text-on-surface-variant hover:text-error">&times;</button>
              </span>
            ))}
            {!entries.length && <span className="font-body text-body-sm text-on-surface-variant">No entries yet.</span>}
          </div>
        </div>

        {history.length > 0 && (
          <div className="flex flex-col gap-gutter-xs border-t border-outline-variant pt-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-mono text-label-sm uppercase text-on-surface-variant">Recent winners</span>
              <button type="button" onClick={() => setHistory([])} className="font-mono text-label-sm text-primary hover:underline">Clear</button>
            </div>
            <div className="flex flex-wrap gap-gutter-xs">
              {history.map((w, i) => <span key={`${w}-${i}`} className="rounded-full bg-surface-container px-2.5 py-0.5 font-mono text-label-sm text-on-surface">{w}</span>)}
            </div>
          </div>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 z-40 flex max-w-sm items-center gap-gutter-sm rounded border border-outline-variant bg-inverse-surface px-gutter-md py-3 text-inverse-on-surface" role="status">
          <Icon name="bolt" className="text-[20px] text-accent" />
          <span className="font-body text-body-sm">{toast}</span>
        </div>
      )}

      {popupOpen && winner && (
        <WinnerPopup winner={winner} title={title} allowRemove={allowRemove} burstKey={burstKey}
          onClose={closePopup} onSpinAgain={spinAgainFromPopup} onRemoveWinner={removeWinnerFromPopup} />
      )}
    </div>
  );
}
export function WheelOfNames() { return <SpinWheel title="Wheel of Names" initial={["Alice", "Ben", "Cara", "Dan", "Eve", "Frank"]} storageKey="dt-wheel-names" />; }
export function YesNoWheel() { return <SpinWheel title="Yes or No Wheel" initial={["Yes", "No"]} allowRemove={false} storageKey="dt-wheel-yesno" />; }

export function RandomPicker() {
  return <Card><RandomPickerReal /></Card>;
}
function RandomPickerReal() {
  const [text, setText] = useState(""); const [winner, setWinner] = useState(""); const [pool, setPool] = useState<string[]>([]); const [eliminate, setEliminate] = useState(false);
  const pick = () => {
    const list = dedupeKeepOrder(parseList(text)); if (list.length < 2) return;
    const source = eliminate && pool.length ? pool : list;
    const w = source[secureRandomInt(source.length)];
    setWinner(w); if (eliminate) setPool(source.filter(s => s !== w)); recordToolActivity(); trackToolEvent("tool_use"); trackToolEvent("tool_result");
  };
  return <div className="mt-2">
    <Label htmlFor="rp-names">Names to pick from (one per line)</Label>
    <Textarea id="rp-names" rows={6} value={text} onChange={e => { setText(e.target.value); setPool([]); setWinner(""); }} placeholder={"Alice\nBen\nCara"} />
    <label className="mt-3 flex items-center gap-2 text-sm"><Checkbox checked={eliminate} onChange={(e: any) => setEliminate(e.target.checked)} /> Eliminate winner each round (no repeats until reset)</label>
    <div className="mt-3 flex gap-2"><Button onClick={pick} disabled={parseList(text).length < 2}>Pick a random winner</Button>{eliminate && <Button variant="secondary" onClick={() => { setPool([]); setWinner(""); }}>Reset pool</Button>}</div>
    {winner && <div className="mt-4"><WinnerBanner label="Picked" value={winner}>{eliminate && <span className="text-xs font-semibold text-white/90">{pool.length} remaining in pool</span>}</WinnerBanner></div>}
  </div>;
}
export function TeamPicker() {
  const [text, setText] = useState(""); const [teamCount, setTeamCount] = useState(2); const [teams, setTeams] = useState<string[][]>([]); const [error, setError] = useState("");
  const run = () => { const list = dedupeKeepOrder(parseList(text)); if (list.length < teamCount) { setError("You need at least as many participants as teams."); return; } setError(""); const made = makeTeams(list, teamCount); setTeams(made); recordToolActivity({ results: made.length, participants: list.length }); trackToolEvent("tool_use"); trackToolEvent("tool_result"); };
  const flat = teams.flat();
  return <Card>
    <Label htmlFor="tp-names">Participants (one per line)</Label>
    <Textarea id="tp-names" rows={7} value={text} onChange={e => setText(e.target.value)} placeholder={"Alice\nBen\nCara\nDan\nEve\nFrank"} />
    <div className="mt-3 flex flex-wrap items-end gap-3">
      <div><Label htmlFor="tp-count">Number of teams</Label><Input id="tp-count" type="number" min={2} max={20} value={teamCount} onChange={e => setTeamCount(Math.max(1, +e.target.value || 1))} className="w-36" /></div>
      <Button onClick={run}>Make teams</Button>
    </div>
    {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}
    {teams.length > 0 && <div className="mt-5 grid gap-3 sm:grid-cols-2">
      {teams.map((team, i) => (
        <div key={i} className="rounded bg-surface-container-low p-4">
          <p className="flex items-center gap-2 font-bold"><span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-xs font-bold text-bg">{i + 1}</span> Team {i + 1}</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">{team.map(p => <li key={p} className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-on-surface shadow-sm">{p}</li>)}</ul>
        </div>
      ))}
      <div className="sm:col-span-2"><CopyButton text={() => teams.map((t, i) => `Team ${i + 1}: ${t.join(", ")}`).join("\n")} label="Copy teams" /> <span className="ml-2 text-xs text-on-surface-variant">{flat.length} participants assigned · no duplicates</span></div>
    </div>}
  </Card>;
}
export function GiveawayWinnerPicker() {
  const [text, setText] = useState(""); const [count, setCount] = useState(1); const [winners, setWinners] = useState<string[]>([]); const [error, setError] = useState("");
  const run = () => { try { setError(""); const drawn = pickWinners(parseList(text), count); setWinners(drawn); recordToolActivity({ results: drawn.length }); trackToolEvent("tool_use"); trackToolEvent("tool_result"); } catch (e: any) { setError(e.message); setWinners([]); } };
  return <Card>
    <Label htmlFor="gw-names">Entrants (one per line)</Label>
    <Textarea id="gw-names" rows={7} value={text} onChange={e => setText(e.target.value)} placeholder={"@alice\n@ben\n@cara"} />
    <div className="mt-3 flex flex-wrap items-end gap-3">
      <div><Label htmlFor="gw-count">Number of winners</Label><Input id="gw-count" type="number" min={1} max={50} value={count} onChange={e => setCount(Math.max(1, +e.target.value || 1))} className="w-40" /></div>
      <Button onClick={run}>Draw winners</Button>
    </div>
    {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}
    {winners.length > 0 && <div className="mt-5"><div className="flex flex-wrap gap-2">{winners.map(w => <span key={w} className="animate-pop rounded-full bg-secondary-container px-4 py-1.5 font-bold text-on-surface">{w}</span>)}</div>
      <div className="mt-3"><CopyButton text={winners.join("\n")} label="Copy winners" /></div></div>}
  </Card>;
}
export function RandomNumberGenerator() {
  const [min, setMin] = useState(1); const [max, setMax] = useState(100); const [count, setCount] = useState(1);
  const [dups, setDups] = useState(false); const [results, setResults] = useState<number[]>([]); const [error, setError] = useState("");
  const run = () => { try { setError(""); const numbers = randomNumbers(min, max, count, dups); setResults(numbers); recordToolActivity({ results: numbers.length }); trackToolEvent("tool_use"); trackToolEvent("tool_result"); } catch (e: any) { setError(e.message); setResults([]); } };
  return <Card>
    <div className="grid gap-3 sm:grid-cols-3">
      <div><Label htmlFor="rn-min">Minimum</Label><Input id="rn-min" type="number" value={min} onChange={e => setMin(+e.target.value || 0)} /></div>
      <div><Label htmlFor="rn-max">Maximum</Label><Input id="rn-max" type="number" value={max} onChange={e => setMax(+e.target.value || 0)} /></div>
      <div><Label htmlFor="rn-count">How many?</Label><Input id="rn-count" type="number" min={1} max={1000} value={count} onChange={e => setCount(Math.max(1, +e.target.value || 1))} /></div>
    </div>
    <label className="mt-3 flex items-center gap-2 text-sm"><Checkbox checked={dups} onChange={(e: any) => setDups(e.target.checked)} /> Allow duplicates</label>
    <div className="mt-3"><Button onClick={run}>Generate numbers</Button></div>
    {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}
    {results.length > 0 && <div className="mt-5"><div className="flex flex-wrap gap-2">{results.map((n, i) => <span key={i} className="animate-pop rounded bg-ink px-4 py-2 text-lg font-bold text-bg shadow-sm">{n}</span>)}</div>
      <div className="mt-3"><CopyButton text={results.join(", ")} label="Copy numbers" /></div></div>}
  </Card>;
}
export function DecisionMaker() {
  const [text, setText] = useState("Pizza\nSushi\nTacos"); const [winner, setWinner] = useState("");
  const pick = () => { const list = dedupeKeepOrder(parseList(text)); if (list.length >= 2) { setWinner(list[secureRandomInt(list.length)]); recordToolActivity(); trackToolEvent("tool_use"); trackToolEvent("tool_result"); } };
  return <Card>
    <Label htmlFor="dm-choices">Your choices (one per line)</Label>
    <Textarea id="dm-choices" rows={6} value={text} onChange={e => { setText(e.target.value); setWinner(""); }} />
    <div className="mt-3"><Button onClick={pick} disabled={parseList(text).length < 2}>Decide for me</Button></div>
    {winner && <div className="mt-4"><WinnerBanner label="Decision made" value={winner} dot="ochre" /></div>}
  </Card>;
}
export function ClassroomNamePicker() {
  const [text, setText] = useState(""); const pickerRef = useRef<ClassroomPicker | null>(null);
  const [picked, setPicked] = useState<string[]>([]); const [current, setCurrent] = useState(""); const [remaining, setRemaining] = useState(0);
  const names = useMemo(() => dedupeKeepOrder(parseList(text)), [text]);
  const namesKey = names.join("\n");
  // Rebuild the picker whenever the roster changes so the pool always matches the list on screen.
  useEffect(() => { pickerRef.current = new ClassroomPicker(names); setPicked([]); setCurrent(""); setRemaining(names.length); }, [namesKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const rebuild = () => { pickerRef.current = new ClassroomPicker(names); setPicked([]); setCurrent(""); setRemaining(names.length); };
  const pick = () => {
    const p = pickerRef.current; if (!p || !p.total) return;
    const startsNewRound = p.remainingCount === 0;
    const name = p.pick(); if (!name) return;
    setCurrent(name); setPicked(prev => (startsNewRound ? [name] : [...prev, name])); recordToolActivity(); trackToolEvent("tool_use"); trackToolEvent("tool_result");
    setRemaining(p.remainingCount);
  };
  return <Card>
    <Label htmlFor="cl-names">Student names (one per line)</Label>
    <Textarea id="cl-names" rows={7} value={text} onChange={e => setText(e.target.value)} placeholder={"Alice\nBen\nCara"} />
    <div className="mt-3 flex flex-wrap gap-2">
      <Button onClick={pick} disabled={parseList(text).length < 1}>Pick a student</Button>
      <Button variant="secondary" onClick={rebuild}>Reset selection history</Button>
    </div>
    <p className="mt-2 text-xs text-on-surface-variant">No student repeats until everyone has been picked; then the pool resets automatically.</p>
    {current && <div className="mt-4"><WinnerBanner label="Selected student" value={current} dot="rose" /></div>}
    {picked.length > 0 && <p className="mt-3 text-sm text-on-surface-variant">Picked so far: {picked.join(", ")} ({remaining} remaining this round)</p>}
  </Card>;
}
