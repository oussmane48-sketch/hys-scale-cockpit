import React from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from "recharts";
import { LineChart as LineChartIcon } from "lucide-react";
import { COLORS } from "@/lib/constants";
import { fmtEUR, fmtKEUR, sum } from "@/lib/utils";
import { Card, EmptyState, PageHeader, KpiStat } from "@/components/ui";


export function PrevisionnelPage({ data }) {
  if (!data || !data.erp) {
    return (<div><PageHeader title="Prévisionnel" /><EmptyState icon={LineChartIcon} title="En attente de données" subtitle="Importez le fichier ERP pour afficher la trésorerie prévisionnelle." /></div>);
  }
  const tp = data.erp.tresoPrev;
  const chartData = tp.weeks.map((w, i) => ({ label: w, solde: tp.soldeFin.values[i] }));
  return (
    <div>
      <PageHeader title="Trésorerie prévisionnelle" subtitle="Projection 13 semaines glissantes" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <KpiStat label="Trésorerie de départ" value={fmtEUR(tp.depart)} />
        <KpiStat label="Solde projeté S13" value={fmtEUR(tp.soldeFin.values[12])} />
        <KpiStat label="Total encaissements (13 sem.)" value={fmtEUR(sum(tp.encaissements.values))} />
        <KpiStat label="Total décaissements (13 sem.)" value={fmtEUR(sum(tp.decaissements.values))} />
      </div>
      <Card className="p-5 mb-6">
        <Eyebrow>SOLDE DE TRÉSORERIE PROJETÉ</Eyebrow>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData} margin={{ top: 10 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef0f5" />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: COLORS.textSecondary }} angle={-30} textAnchor="end" height={55} axisLine={false} />
            <YAxis tickFormatter={(v) => fmtKEUR(v)} tick={{ fontSize: 11, fill: COLORS.textSecondary }} width={50} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v) => fmtEUR(v)} />
            <ReferenceLine y={0} stroke={COLORS.red} strokeDasharray="4 4" />
            <Area type="monotone" dataKey="solde" stroke={COLORS.activeBlue} fill={COLORS.blueBg} strokeWidth={2.5} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>
      <Card className="p-4">
        <SimpleTable
          columns={[{ key: "label", label: "Semaine du" }, { key: "enc", label: "Encaissements" }, { key: "dec", label: "Décaissements" }, { key: "solde", label: "Solde fin semaine" }, { key: "alerte", label: "Alerte" }]}
          rows={tp.weeks.map((w, i) => ({ label: w, enc: tp.encaissements.values[i], dec: tp.decaissements.values[i], solde: tp.soldeFin.values[i], alerte: tp.alerte[i] }))}
          renderCell={(row, key) => {
            if (["enc", "dec", "solde"].includes(key)) return <span style={{ color: key === "solde" && row.solde < 0 ? COLORS.redText : COLORS.textPrimary }}>{fmtEUR(row[key])}</span>;
            return row[key];
          }}
        />
      </Card>
    </div>
  );
}

