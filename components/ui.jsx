import React from "react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceLine,
} from "recharts";
import { Minus } from "lucide-react";
import { COLORS } from "@/lib/constants";
import { fmtKEUR, clamp } from "@/lib/utils";


export function Card({ children, className = "", style = {} }) {
  return (
    <div className={`rounded-2xl ${className}`} style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.cardBorder}`, boxShadow: "0 1px 2px rgba(15,23,42,0.04)", ...style }}>
      {children}
    </div>
  );
}

export function Eyebrow({ children }) {
  return <div className="text-[12px] font-bold tracking-wider" style={{ color: COLORS.textSecondary, letterSpacing: "0.06em" }}>{children}</div>;
}

export function StatusDot({ status }) {
  const color = status === "good" ? COLORS.green : status === "warn" ? COLORS.orange : COLORS.red;
  return <span className="inline-block w-2 h-2 rounded-full" style={{ background: color }} />;
}

export function Pill({ children, color, bg }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold" style={{ color, background: bg }}>
      {children}
    </span>
  );
}

export function Gauge({ pct, label, color, size = 220 }) {
  // semi-circle gauge, pct in [0,100]
  const cx = size / 2, cy = size / 2 + 6, r = size / 2 - 18;
  const startAngle = 180, endAngle = 0; // degrees, left to right over the top
  const angleFor = (p) => startAngle - (p / 100) * (startAngle - endAngle);
  const polar = (angleDeg) => {
    const a = (angleDeg * Math.PI) / 180;
    return [cx - r * Math.cos(a), cy - r * Math.sin(a)];
  };
  const arcPath = (a0, a1) => {
    const [x0, y0] = polar(a0);
    const [x1, y1] = polar(a1);
    const largeArc = Math.abs(a1 - a0) > 180 ? 1 : 0;
    return `M ${x0} ${y0} A ${r} ${r} 0 ${largeArc} 1 ${x1} ${y1}`;
  };
  const needleAngle = angleFor(pct);
  const [nx, ny] = polar(needleAngle);
  const bandRed = arcPath(180, 108);
  const bandOrange = arcPath(108, 54);
  const bandGreen = arcPath(54, 0);

  return (
    <svg width={size} height={size / 2 + 30} viewBox={`0 0 ${size} ${size / 2 + 30}`}>
      <path d={bandRed} stroke={COLORS.red} strokeWidth="14" fill="none" strokeLinecap="round" opacity="0.85" />
      <path d={bandOrange} stroke={COLORS.orange} strokeWidth="14" fill="none" opacity="0.85" />
      <path d={bandGreen} stroke={COLORS.green} strokeWidth="14" fill="none" strokeLinecap="round" opacity="0.85" />
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={color} strokeWidth="3" />
      <circle cx={cx} cy={cy} r="6" fill={color} />
      <circle cx={nx} cy={ny} r="5" fill={color} />
    </svg>
  );
}

export function Thermometre({ label, value, budget, unitLabel = "kEUR" }) {
  const pct = budget ? (value / budget) * 100 : 0;
  const pctClamped = clamp(pct, 0, 100);
  const good = pct >= 95;
  return (
    <div className="py-3">
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-[15px]" style={{ color: COLORS.textPrimary }}>{label}</span>
        <span className="text-sm" style={{ color: COLORS.textSecondary }}>
          {fmtKEUR(value)} {unitLabel} / {fmtKEUR(budget)} {unitLabel}{" "}
          <span className="font-semibold" style={{ color: budget ? (good ? COLORS.greenText : COLORS.redText) : COLORS.textSecondary }}>
            ({budget ? pct.toFixed(0) : 0}%)
          </span>
        </span>
      </div>
      <div className="h-2 rounded-full w-full relative" style={{ background: "#eef0f5" }}>
        <div className="h-2 rounded-full absolute left-0 top-0" style={{ width: `${pctClamped}%`, background: budget ? (good ? COLORS.green : COLORS.activeBlue) : COLORS.gray }} />
      </div>
    </div>
  );
}

export function MiniSparkline({ data, dataKey, target, color = COLORS.activeBlue }) {
  return (
    <ResponsiveContainer width="100%" height={140}>
      <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef0f5" />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: COLORS.textSecondary }} axisLine={false} tickLine={false} interval={1} />
        <YAxis tick={{ fontSize: 11, fill: COLORS.textSecondary }} axisLine={false} tickLine={false} width={28} />
        {target != null && <ReferenceLine y={target} stroke={COLORS.orange} strokeDasharray="4 4" />}
        <Tooltip formatter={(v) => [`${(v * 100).toFixed(1)}%`, "Réel"]} />
        <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} dot={{ r: 3, fill: color }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function KpiCard({ title, value, cible, formula, data, dataKey, target, status = "neutral" }) {
  const dotColor = status === "good" ? COLORS.green : status === "warn" ? COLORS.orange : status === "bad" ? COLORS.red : COLORS.red;
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between mb-1">
        <div className="text-[15px] font-medium" style={{ color: COLORS.textPrimary }}>{title}</div>
        <span className="inline-block w-2.5 h-2.5 rounded-full mt-1" style={{ background: dotColor }} />
      </div>
      <div className="text-3xl font-bold mb-1" style={{ color: COLORS.textPrimary }}>{value}</div>
      <div className="text-sm mb-3" style={{ color: COLORS.textSecondary }}>Cible : {cible}</div>
      <MiniSparkline data={data} dataKey={dataKey} target={target} />
      <div className="flex items-center gap-1.5 mt-2 text-xs" style={{ color: COLORS.textSecondary }}>
        <span className="inline-flex items-center gap-1"><Minus size={12} style={{ color: COLORS.activeBlue }} /> Réel</span>
      </div>
      <div className="text-xs italic mt-1" style={{ color: COLORS.textSecondary }}>{formula}</div>
    </Card>
  );
}

export function EmptyState({ icon: Icon, title, subtitle }) {
  return (
    <Card className="p-12 flex flex-col items-center text-center">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: COLORS.blueBg }}>
        <Icon size={26} style={{ color: COLORS.activeBlue }} />
      </div>
      <div className="text-lg font-semibold mb-1" style={{ color: COLORS.textPrimary }}>{title}</div>
      <div className="text-sm max-w-md" style={{ color: COLORS.textSecondary }}>{subtitle}</div>
    </Card>
  );
}

export function SimpleTable({ columns, rows, renderCell }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr style={{ borderBottom: `1px solid ${COLORS.cardBorder}` }}>
            {columns.map((c) => (
              <th key={c.key} className="text-left font-semibold py-2.5 px-3 whitespace-nowrap" style={{ color: COLORS.textSecondary, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.04em" }}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} style={{ borderBottom: `1px solid #f1f2f6` }} className="hover:bg-slate-50">
              {columns.map((c) => (
                <td key={c.key} className="py-2.5 px-3 whitespace-nowrap" style={{ color: COLORS.textPrimary }}>
                  {renderCell ? renderCell(row, c.key) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={columns.length} className="py-8 text-center text-sm" style={{ color: COLORS.textSecondary }}>Aucune donnée</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function StatusBadgeFor(text) {
  const t = String(text || "");
  if (t.includes("🟢") || /solde|✅|ok/i.test(t)) return <Pill color={COLORS.greenText} bg={COLORS.greenBg}>{t.replace(/[✅🟢]/g, "").trim() || "OK"}</Pill>;
  if (t.includes("🟡") || /cours|relancer/i.test(t)) return <Pill color={COLORS.orangeText} bg={COLORS.orangeBg}>{t.replace(/[🟡]/g, "").trim()}</Pill>;
  if (t.includes("🔴") || /retard|critique/i.test(t)) return <Pill color={COLORS.redText} bg={COLORS.redBg}>{t.replace(/[🔴]/g, "").trim()}</Pill>;
  return <span>{t}</span>;
}

export function PageHeader({ title, subtitle }) {
  return (
    <div className="mb-6">
      <h1 className="text-[28px] font-bold" style={{ color: COLORS.textPrimary }}>{title}</h1>
      {subtitle && <p className="text-sm mt-1" style={{ color: COLORS.textSecondary }}>{subtitle}</p>}
    </div>
  );
}

export function KpiStat({ label, value, sub }) {
  return (
    <Card className="p-4">
      <div className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: COLORS.textSecondary }}>{label}</div>
      <div className="text-2xl font-bold" style={{ color: COLORS.textPrimary }}>{value}</div>
      {sub && <div className="text-xs mt-1" style={{ color: COLORS.textSecondary }}>{sub}</div>}
    </Card>
  );
}
