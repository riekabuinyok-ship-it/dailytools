export type ConfettiShape = "rect" | "circle" | "streamer";
export type ConfettiOrigin = "left" | "right" | "center";

export interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  shape: ConfettiShape;
  rotation: number;
  spin: number;
  tilt: number;
  tiltSpeed: number;
  age: number;
  life: number;
  opacity: number;
  dead: boolean;
}

export interface BurstOptions {
  width: number;
  height: number;
  count: number;
  origin: ConfettiOrigin;
  colors?: readonly string[];
}

const SHAPES: ConfettiShape[] = ["rect", "rect", "circle", "streamer"];
const GRAVITY = 1100;
const DRAG = 1.4;
const FADE_FROM = 0.7;

export const CONFETTI_COLORS = [
  "#0037B0", "#006591", "#1D4ED8", "#047857", "#B45309", "#4338CA", "#0284C7", "#7F2500",
  "#F59E0B", "#FBBF24", "#FDE68A",
] as const;

const rand = (min: number, max: number) => min + Math.random() * (max - min);

export function createBurst({ width, height, count, origin, colors = CONFETTI_COLORS }: BurstOptions): ConfettiParticle[] {
  const originX = origin === "left" ? width * 0.02 : origin === "right" ? width * 0.98 : width / 2;
  const originY = origin === "center" ? height * 0.55 : height * 0.72;
  const minAngle = origin === "center" ? -150 : origin === "left" ? -75 : -155;
  const maxAngle = origin === "center" ? -30 : origin === "left" ? -25 : -105;
  return Array.from({ length: Math.max(0, Math.floor(count)) }, () => {
    const angle = (rand(minAngle, maxAngle) * Math.PI) / 180;
    const speed = rand(520, 1250);
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    const size = rand(7, 12);
    return {
      x: originX + rand(-12, 12),
      y: originY + rand(-12, 12),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      width: shape === "streamer" ? size * 0.4 : size,
      height: shape === "streamer" ? size * 3 : shape === "circle" ? size : size * 1.6,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape,
      rotation: rand(0, Math.PI * 2),
      spin: rand(-6, 6),
      tilt: rand(0, Math.PI * 2),
      tiltSpeed: rand(4, 11),
      age: 0,
      life: rand(2.4, 4.2),
      opacity: 1,
      dead: false,
    };
  });
}

export function stepParticles(particles: ConfettiParticle[], dt: number, floorY: number): void {
  const step = Math.max(0, dt);
  const damping = Math.max(0, 1 - DRAG * step);
  for (const p of particles) {
    if (p.dead) continue;
    p.age += step;
    p.vx *= damping;
    p.vy = p.vy * damping + GRAVITY * step;
    p.x += p.vx * step;
    p.y += p.vy * step;
    p.rotation += p.spin * step;
    p.tilt += p.tiltSpeed * step;
    const progress = p.age / p.life;
    p.opacity = progress > FADE_FROM ? Math.max(0, 1 - (progress - FADE_FROM) / (1 - FADE_FROM)) : 1;
    if (p.age >= p.life || p.y > floorY + 60) p.dead = true;
  }
}

export function drawConfetti(ctx: CanvasRenderingContext2D, particles: readonly ConfettiParticle[]): void {
  for (const p of particles) {
    if (p.dead || p.opacity <= 0) continue;
    const flip = Math.cos(p.tilt);
    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.scale(1, Math.abs(flip) < 0.15 ? 0.15 : flip);
    ctx.fillStyle = p.color;
    if (p.shape === "circle") {
      ctx.beginPath();
      ctx.arc(0, 0, p.width / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
    }
    ctx.restore();
  }
}

export function hasLiveParticles(particles: readonly ConfettiParticle[]): boolean {
  return particles.some(p => !p.dead);
}
