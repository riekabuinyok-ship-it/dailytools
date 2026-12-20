"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui";
import { CONFETTI_COLORS, createBurst, drawConfetti, hasLiveParticles, stepParticles, type ConfettiParticle } from "@/lib/confetti";

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function ConfettiCanvas({ burstKey }: { burstKey: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particles: ConfettiParticle[] = [];
    let raf = 0;
    let last = performance.now();
    let elapsed = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth, h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const spawn = () => {
      const w = window.innerWidth, h = window.innerHeight;
      const perSide = Math.round((w < 640 ? 70 : 140) / 2);
      particles = [
        ...createBurst({ width: w, height: h, count: perSide, origin: "left", colors: CONFETTI_COLORS }),
        ...createBurst({ width: w, height: h, count: perSide, origin: "right", colors: CONFETTI_COLORS }),
      ];
    };
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsed += dt;
      const w = window.innerWidth, h = window.innerHeight;
      stepParticles(particles, dt, h);
      ctx.clearRect(0, 0, w, h);
      drawConfetti(ctx, particles);
      if (hasLiveParticles(particles) && elapsed < 6) { raf = requestAnimationFrame(frame); return; }
      ctx.clearRect(0, 0, w, h);
    };

    resize();
    spawn();
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [burstKey]);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[70]" aria-hidden />;
}

export function WinnerPopup({ winner, title, allowRemove, burstKey, onClose, onSpinAgain, onRemoveWinner }: {
  winner: string;
  title: string;
  allowRemove: boolean;
  burstKey: number;
  onClose: () => void;
  onSpinAgain: () => void;
  onRemoveWinner: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const [host, setHost] = useState<Element | null>(() => (typeof document === "undefined" ? null : document.fullscreenElement ?? document.body));

  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useEffect(() => {
    const update = () => setHost(document.fullscreenElement ?? document.body);
    update();
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onCloseRef.current(); return; }
      if (e.key !== "Tab") return;
      const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!nodes?.length) return;
      const first = nodes[0], last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === dialogRef.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previous?.focus?.();
    };
  }, []);

  if (!host) return null;
  const nameSize = winner.length > 22 ? "text-headline-md sm:text-headline-lg" : "text-headline-lg-mobile sm:text-headline-lg";

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-gutter-md">
      <div className="animate-winner-fade absolute inset-0 bg-inverse-surface/60" onClick={onClose} aria-hidden />
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={`Selected winner: ${winner}`} tabIndex={-1}
        className="animate-winner-pop relative z-10 w-full max-w-md rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-xl text-center shadow-xl outline-none">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary text-on-primary">
          <Icon name="emoji_events" className="text-[28px]" />
        </span>
        <p className="mt-gutter-md font-mono text-label-sm uppercase text-on-surface-variant">{title}</p>
        <p className={`mt-gutter-xs break-words font-headline text-on-surface ${nameSize}`}>{winner}</p>
        <div className="mt-gutter-lg flex flex-wrap items-center justify-center gap-gutter-sm">
          <Button type="button" size="lg" onClick={onSpinAgain}><Icon name="play_arrow" className="text-[18px]" /> Spin again</Button>
          <Button type="button" size="lg" variant="secondary" onClick={onClose}>Close</Button>
          {allowRemove && <Button type="button" size="lg" variant="ghost" onClick={onRemoveWinner}>Remove winner</Button>}
        </div>
        <p className="mt-gutter-md font-body text-body-sm text-on-surface-variant">Press Esc or click outside to close.</p>
      </div>
      <ConfettiCanvas burstKey={burstKey} />
    </div>,
    host,
  );
}
