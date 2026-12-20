export interface UnitDef { id: string; label: string; symbol: string; /** factor to base unit; temp handled specially */ factor?: number; }
export interface ConverterDef { id: string; label: string; base: string; units: UnitDef[]; formula: string; note?: string; examples: [number, string, string][]; kind: "linear" | "temperature" | "data-note"; }

const L = (id: string, label: string, symbol: string, factor?: number): UnitDef => ({ id, label, symbol, factor });

export const CONVERTERS: Record<string, ConverterDef> = {
  length: {
    id: "length", label: "Length", base: "m", kind: "linear",
    formula: "result = value × factor(from) ÷ factor(to), with metres as the base unit.",
    units: [
      L("mm", "Millimetres", "mm", 0.001), L("cm", "Centimetres", "cm", 0.01), L("m", "Metres", "m", 1),
      L("km", "Kilometres", "km", 1000), L("in", "Inches", "in", 0.0254), L("ft", "Feet", "ft", 0.3048),
      L("yd", "Yards", "yd", 0.9144), L("mi", "Miles", "mi", 1609.344), L("nmi", "Nautical miles", "nmi", 1852),
    ],
    examples: [[1, "mi", "km"], [100, "cm", "m"], [12, "in", "ft"], [5, "km", "mi"]],
  },
  weight: {
    id: "weight", label: "Weight / Mass", base: "kg", kind: "linear",
    formula: "result = value × factor(from) ÷ factor(to), with kilograms as the base unit.",
    units: [
      L("mg", "Milligrams", "mg", 1e-6), L("g", "Grams", "g", 0.001), L("kg", "Kilograms", "kg", 1),
      L("t", "Metric tonnes", "t", 1000), L("oz", "Ounces", "oz", 0.028349523125),
      L("lb", "Pounds", "lb", 0.45359237), L("st", "Stones", "st", 6.35029318),
    ],
    examples: [[1, "kg", "lb"], [70, "kg", "st"], [1000, "g", "kg"], [16, "oz", "lb"]],
  },
  temperature: {
    id: "temperature", label: "Temperature", base: "°C", kind: "temperature",
    formula: "°C→°F: (°C × 9/5) + 32 · °C→K: °C + 273.15 · °F→K: (°F − 32) × 5/9 + 273.15. Inverses apply the reverse operations.",
    note: "Kelvin values below 0 K are physically impossible; results are still calculated mathematically.",
    units: [L("c", "Celsius", "°C"), L("f", "Fahrenheit", "°F"), L("k", "Kelvin", "K")],
    examples: [[100, "c", "f"], [32, "f", "c"], [0, "c", "k"], [212, "f", "k"]],
  },
  speed: {
    id: "speed", label: "Speed", base: "m/s", kind: "linear",
    formula: "result = value × factor(from) ÷ factor(to), with metres per second as the base unit.",
    units: [
      L("ms", "Metres per second", "m/s", 1), L("kmh", "Kilometres per hour", "km/h", 1 / 3.6),
      L("mph", "Miles per hour", "mph", 0.44704), L("kn", "Knots", "kn", 1852 / 3600), L("fts", "Feet per second", "ft/s", 0.3048),
    ],
    examples: [[100, "kmh", "mph"], [60, "mph", "kmh"], [10, "ms", "kmh"], [20, "kn", "kmh"]],
  },
  area: {
    id: "area", label: "Area", base: "m²", kind: "linear",
    formula: "result = value × factor(from) ÷ factor(to), with square metres as the base unit.",
    units: [
      L("mm2", "Square millimetres", "mm²", 1e-6), L("cm2", "Square centimetres", "cm²", 1e-4),
      L("m2", "Square metres", "m²", 1), L("km2", "Square kilometres", "km²", 1e6), L("ha", "Hectares", "ha", 10000),
      L("acre", "Acres", "acre", 4046.8564224), L("ft2", "Square feet", "ft²", 0.09290304),
      L("yd2", "Square yards", "yd²", 0.83612736), L("mi2", "Square miles", "mi²", 2589988.110336),
    ],
    examples: [[1, "acre", "m2"], [1, "ha", "acre"], [100, "m2", "ft2"], [1, "km2", "mi2"]],
  },
  volume: {
    id: "volume", label: "Volume", base: "L", kind: "linear",
    formula: "result = value × factor(from) ÷ factor(to), with litres as the base unit. US customary units use US definitions; Imperial gallons are distinct.",
    note: "Cups, tablespoons and teaspoons here are US customary measures.",
    units: [
      L("ml", "Millilitres", "mL", 0.001), L("l", "Litres", "L", 1), L("m3", "Cubic metres", "m³", 1000),
      L("usgal", "US gallons", "US gal", 3.785411784), L("impgal", "Imperial gallons", "Imp gal", 4.54609),
      L("usfloz", "US fluid ounces", "fl oz", 0.0295735295625), L("cup", "Cups (US)", "cup", 0.2365881765),
      L("tbsp", "Tablespoons (US)", "tbsp", 0.01478676478125), L("tsp", "Teaspoons (US)", "tsp", 0.00492892159375),
    ],
    examples: [[1, "usgal", "l"], [1, "impgal", "l"], [1000, "ml", "l"], [16, "usfloz", "cup"]],
  },
  time: {
    id: "time", label: "Time", base: "s", kind: "linear",
    formula: "result = value × factor(from) ÷ factor(to), with seconds as the base unit.",
    note: "Approximations: 1 month = 30.436875 days and 1 year = 365.2425 days (Gregorian average). Actual calendar months/years vary.",
    units: [
      L("ms", "Milliseconds", "ms", 0.001), L("s", "Seconds", "s", 1), L("min", "Minutes", "min", 60),
      L("h", "Hours", "h", 3600), L("d", "Days", "d", 86400), L("wk", "Weeks", "wk", 604800),
      L("mo", "Months (avg)", "mo", 2629746), L("yr", "Years (avg)", "yr", 31556952),
    ],
    examples: [[60, "s", "min"], [24, "h", "d"], [1, "yr", "d"], [7, "d", "wk"]],
  },
  data: {
    id: "data", label: "Data Storage", base: "B", kind: "data-note",
    formula: "result = value × factor(from) ÷ factor(to), with bytes as the base unit.",
    note: "KB/MB/GB… are decimal SI units (×1000). KiB/MiB/GiB… are binary IEC units (×1024). 1 byte = 8 bits.",
    units: [
      L("bit", "Bits", "bit", 1 / 8), L("B", "Bytes", "B", 1), L("KB", "Kilobytes (SI)", "KB", 1e3),
      L("MB", "Megabytes (SI)", "MB", 1e6), L("GB", "Gigabytes (SI)", "GB", 1e9), L("TB", "Terabytes (SI)", "TB", 1e12),
      L("PB", "Petabytes (SI)", "PB", 1e15), L("KiB", "Kibibytes (IEC)", "KiB", 1024), L("MiB", "Mebibytes (IEC)", "MiB", 1024 ** 2),
      L("GiB", "Gibibytes (IEC)", "GiB", 1024 ** 3), L("TiB", "Tebibytes (IEC)", "TiB", 1024 ** 4),
    ],
    examples: [[1, "GB", "MB"], [8, "bit", "B"], [1, "GiB", "MiB"], [1024, "KiB", "MB"]],
  },
  pressure: {
    id: "pressure", label: "Pressure", base: "Pa", kind: "linear",
    formula: "result = value × factor(from) ÷ factor(to), with pascals as the base unit (1 atm = 101325 Pa exactly).",
    units: [
      L("Pa", "Pascal", "Pa", 1), L("kPa", "Kilopascal", "kPa", 1000), L("bar", "Bar", "bar", 100000),
      L("atm", "Standard atmosphere", "atm", 101325), L("psi", "Pounds per square inch", "psi", 6894.757293168361),
      L("mmhg", "Millimetres of mercury", "mmHg", 101325 / 760),
    ],
    examples: [[1, "atm", "Pa"], [14.6959, "psi", "kPa"], [1, "bar", "psi"], [760, "mmhg", "atm"]],
  },
};

function toCelsius(v: number, from: string): number {
  if (from === "c") return v;
  if (from === "f") return (v - 32) * 5 / 9;
  return v - 273.15; // k
}
function fromCelsius(c: number, to: string): number {
  if (to === "c") return c;
  if (to === "f") return c * 9 / 5 + 32;
  return c + 273.15;
}
export function convert(defId: string, value: number, from: string, to: string): number {
  const def = CONVERTERS[defId];
  if (!def) throw new Error(`Unknown converter: ${defId}`);
  if (!isFinite(value)) return NaN;
  if (def.kind === "temperature") return fromCelsius(toCelsius(value, from), to);
  const a = def.units.find(u => u.id === from), b = def.units.find(u => u.id === to);
  if (!a?.factor || !b?.factor) throw new Error("Unknown unit");
  return value * a.factor / b.factor;
}
export function unitLabel(defId: string, id: string): string {
  return CONVERTERS[defId]?.units.find(u => u.id === id)?.label ?? id;
}
