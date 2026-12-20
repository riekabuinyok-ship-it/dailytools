import { describe, expect, it } from "vitest";
import { CONFETTI_COLORS, createBurst, hasLiveParticles, stepParticles, type ConfettiParticle } from "../confetti";

const SHAPES = ["rect", "circle", "streamer"];

describe("confetti", () => {
  it("spawns the requested number of particles inside the palette, flying up and inwards", () => {
    const left = createBurst({ width: 1200, height: 800, count: 40, origin: "left" });
    const right = createBurst({ width: 1200, height: 800, count: 40, origin: "right" });
    const centre = createBurst({ width: 1200, height: 800, count: 40, origin: "center" });
    expect(left).toHaveLength(40);
    expect(right).toHaveLength(40);
    expect(centre).toHaveLength(40);

    for (const p of [...left, ...right, ...centre]) {
      expect(CONFETTI_COLORS).toContain(p.color as (typeof CONFETTI_COLORS)[number]);
      expect(SHAPES).toContain(p.shape);
      expect(p.width).toBeGreaterThan(0);
      expect(p.height).toBeGreaterThan(0);
      expect(p.life).toBeGreaterThan(0);
      expect(p.opacity).toBe(1);
      expect(p.dead).toBe(false);
      expect(p.vy).toBeLessThan(0);
    }
    expect(left.every(p => p.vx > 0)).toBe(true);
    expect(right.every(p => p.vx < 0)).toBe(true);
    expect(centre.some(p => p.vx > 0) && centre.some(p => p.vx < 0)).toBe(true);
    expect(left.every(p => p.x < 1200 * 0.1)).toBe(true);
    expect(right.every(p => p.x > 1200 * 0.9)).toBe(true);
  });

  it("never spawns a negative or fractional particle count", () => {
    expect(createBurst({ width: 800, height: 600, count: 0, origin: "left" })).toHaveLength(0);
    expect(createBurst({ width: 800, height: 600, count: -5, origin: "left" })).toHaveLength(0);
    expect(createBurst({ width: 800, height: 600, count: 7.9, origin: "left" })).toHaveLength(7);
  });

  it("steps particles with gravity, fades them out and retires them", () => {
    const [p] = createBurst({ width: 1000, height: 700, count: 1, origin: "left" });
    const particle: ConfettiParticle = { ...p, vx: 100, vy: -200, age: 0, life: 2, rotation: 0, spin: 1, tilt: 0, tiltSpeed: 1 };
    stepParticles([particle], 0.1, 1e9);
    expect(particle.age).toBeCloseTo(0.1);
    expect(particle.x).toBeGreaterThan(p.x);
    expect(particle.y).toBeLessThan(p.y);
    expect(particle.vy).toBeGreaterThan(-200);
    expect(particle.rotation).toBeGreaterThan(0);
    expect(particle.opacity).toBe(1);
    expect(particle.dead).toBe(false);

    stepParticles([particle], 1.5, 1e9);
    expect(particle.opacity).toBeLessThan(1);
    expect(particle.opacity).toBeGreaterThanOrEqual(0);
    expect(particle.dead).toBe(false);

    stepParticles([particle], 1, 1e9);
    expect(particle.dead).toBe(true);
    expect(hasLiveParticles([particle])).toBe(false);
  });

  it("retires particles that fall below the floor and ignores negative time steps", () => {
    const [p] = createBurst({ width: 1000, height: 700, count: 1, origin: "left" });
    const falling: ConfettiParticle = { ...p, y: 750, vy: 900 };
    stepParticles([falling], 0.05, 700);
    expect(falling.dead).toBe(true);

    const still: ConfettiParticle = { ...p };
    const before = { ...still };
    stepParticles([still], -1, 700);
    expect(still).toEqual(before);
  });

  it("reports live particles while any are still flying", () => {
    const burst = createBurst({ width: 1000, height: 700, count: 5, origin: "center" });
    expect(hasLiveParticles(burst)).toBe(true);
    for (let i = 0; i < 200 && hasLiveParticles(burst); i++) stepParticles(burst, 0.05, 700);
    expect(hasLiveParticles(burst)).toBe(false);
  });
});
