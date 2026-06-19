import React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { TrendingUp, Info } from "lucide-react";
import { COLORS } from "@/lib/constants";
import { fmtEUR, fmtKEUR } from "@/lib/utils";
import { currentMonthIndex, ytdSum } from "@/lib/metrics";
import { Card, EmptyState, SimpleTable, PageHeader } from "@/components/ui";


export function EcartsPage({ data, monthIdx }) {
  if (!data || !data.erp) {
    return (<div><PageHeader title="Analyse des écarts" /><EmptyState icon={TrendingUp} title="En attente de données" subtitle="Importez le fichier ERP pour comparer réalisé et budget." /></div>);
  }
  const erp = data.erp;
  const effIdx = monthIdx !== null ? monthIdx : currentMonthIndex(data);
  const rows = [
    { label: "CA Consulting", reel: ytdSum(erp.consulting.ca.months, effIdx), budget: erp.consulting.ca.budget },
    { label: "CA Food", reel: ytdSum(erp.food.ca.months, effIdx), budget: erp.food.ca.budget },
    { label: "EBE Consulting", reel: ytdSum(erp.consulting.ebe.months, effIdx), budget: erp.consulting.ebe.budget },
    { label: "EBE Food", reel: ytdSum(erp.food.ebe.months, effIdx), budget: erp.food.ebe.budget },
    { label: "Masse salariale Consulting", reel: ytdSum(erp.consulting.masseSalariale.months, effIdx), budget: erp.consulting.masseSalariale.budget },
    { label: "Masse salariale Food", reel: ytdSum(erp.food.masseSalariale.months, effIdx), budget: erp.food.masseSalariale.budget },
    { label: "Achats ext. Consulting", reel: ytdSum(erp.consulting.achatsExt.months, effIdx), budget: erp.consulting.achatsExt.budget },
    { label: "Achats ext. Food", reel: ytdSum(erp.food.achatsExt.months, effIdx), budget: erp.food.achatsExt.budget },
  ];
  return (
    <div>
      <PageHeader title="Analyse des écarts" subtitle="Réalisé vs Budget — cumul jusqu'au mois sélectionné" />
      <Card className="p-5 mb-6">
        <ResponsiveContainer width="100%" height={360}>
          <BarChart data={rows} layout="vertical" margin={{ left: 150, top: 10, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eef0f5" />
            <XAxis type="number" tickFormatter={(v) => fmtKEUR(v)} tick={{ fontSize: 11, fill: COLORS.textSecondary }} axisLine={false} />
            <YAxis type="category" dataKey="label" width={150} tick={{ fontSize: 12, fill: COLORS.textPrimary }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v) => fmtEUR(v)} />
            <Bar dataKey="reel" name="Réalisé" fill={COLORS.activeBlue} radius={[0, 4, 4, 0]} barSize={14} />
            <Bar dataKey="budget" name="Budget" fill={COLORS.gray} radius={[0, 4, 4, 0]} barSize={14} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
      <Card className="p-4">
        <SimpleTable
          columns={[{ key: "label", label: "Poste" }, { key: "reel", label: "Réalisé" }, { key: "budget", label: "Budget" }, { key: "ecart", label: "Écart" }]}
          rows={rows.map(r => ({ ...r, ecart: r.budget ? r.reel - r.budget : null }))}
          renderCell={(row, key) => {
            if (key === "reel" || key === "budget") return fmtEUR(row[key]);
            if (key === "ecart") return row.budget ? <span style={{ color: row.ecart >= 0 ? COLORS.greenText : COLORS.redText }}>{fmtEUR(row.ecart)}</span> : <span style={{ color: COLORS.textSecondary }}>—</span>;
            return row[key];
          }}
        />
      </Card>
      {!rows.some(r => r.budget) && (
        <div className="text-xs flex items-center gap-1.5 mt-3" style={{ color: COLORS.textSecondary }}>
          <Info size={12} /> Aucun budget renseigné dans l'ERP (onglet PARAMÈTRES) — les écarts ne peuvent pas encore être calculés.
        </div>
      )}
    </div>
  );
}

