"use client";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const AXIS = { stroke: "rgb(var(--on-surface-variant))", fontSize: 12 };
const TOOLTIP = { contentStyle: { background: "rgb(var(--surface-container-lowest))", border: "1px solid rgb(var(--outline-variant))", borderRadius: 6, fontSize: 12 } };
const COLORS = ["#0037B0", "#006591", "#1D4ED8", "#047857", "#B45309", "#4338CA", "#0284C7", "#7F2500"];

export function DailyTrafficChart({ data }: { data: { day: string; visitors: number; pageViews: number; toolUses: number }[] }) {
  if (!data.length) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--outline-variant))" />
        <XAxis dataKey="day" {...AXIS} tickFormatter={d => d.slice(5)} />
        <YAxis {...AXIS} allowDecimals={false} />
        <Tooltip {...TOOLTIP} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Area type="monotone" dataKey="pageViews" name="Page views" stroke="#0037B0" fill="#0037B0" fillOpacity={0.15} />
        <Area type="monotone" dataKey="visitors" name="Visitors" stroke="#047857" fill="#047857" fillOpacity={0.15} />
        <Area type="monotone" dataKey="toolUses" name="Tool uses" stroke="#B45309" fill="#B45309" fillOpacity={0.15} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function ToolUsageChart({ data }: { data: { name: string; uses: number; views: number }[] }) {
  if (!data.length) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--outline-variant))" />
        <XAxis dataKey="name" {...AXIS} interval={0} angle={-20} textAnchor="end" height={60} />
        <YAxis {...AXIS} allowDecimals={false} />
        <Tooltip {...TOOLTIP} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="views" name="Views" fill="#006591" radius={[3, 3, 0, 0]} />
        <Bar dataKey="uses" name="Uses" fill="#0037B0" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DistributionPie({ data, nameKey = "name" }: { data: { [k: string]: string | number }[]; nameKey?: string }) {
  if (!data.length) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie data={data} dataKey="sessions" nameKey={nameKey} innerRadius={45} outerRadius={80} paddingAngle={2}>
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip {...TOOLTIP} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function SourceBarChart({ data }: { data: { source: string; sessions: number }[] }) {
  if (!data.length) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--outline-variant))" />
        <XAxis type="number" {...AXIS} allowDecimals={false} />
        <YAxis type="category" dataKey="source" width={130} {...AXIS} />
        <Tooltip {...TOOLTIP} />
        <Bar dataKey="sessions" name="Sessions" fill="#0037B0" radius={[0, 3, 3, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function Empty() {
  return <p className="py-12 text-center font-body text-body-sm text-on-surface-variant">No data for this period yet.</p>;
}

/** Daily trend of genuine successful tool activities (never page views). */
export function ActivityTrendChart({ data }: { data: { day: string; uses: number }[] }) {
  if (!data.some(d => d.uses > 0)) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--outline-variant))" />
        <XAxis dataKey="day" {...AXIS} tickFormatter={d => d.slice(5)} />
        <YAxis {...AXIS} allowDecimals={false} />
        <Tooltip {...TOOLTIP} />
        <Bar dataKey="uses" name="Completed activities" fill="#0037B0" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Google Search Console performance over time (real API data only). */
export function SearchPerformanceChart({ data }: { data: { day: string; clicks: number; impressions: number }[] }) {
  if (!data.length) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--outline-variant))" />
        <XAxis dataKey="day" {...AXIS} tickFormatter={d => d.slice(5)} />
        <YAxis {...AXIS} allowDecimals={false} />
        <Tooltip {...TOOLTIP} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Area type="monotone" dataKey="impressions" name="Impressions" stroke="#006591" fill="#006591" fillOpacity={0.15} />
        <Area type="monotone" dataKey="clicks" name="Clicks" stroke="#0037B0" fill="#0037B0" fillOpacity={0.15} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
