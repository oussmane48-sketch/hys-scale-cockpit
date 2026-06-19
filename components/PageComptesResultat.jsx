import React from "react";
import { FileSpreadsheet } from "lucide-react";
import { COLORS, MONTHS } from "@/lib/constants";
import { fmtEUR, fmtPct } from "@/lib/utils";
import { Card, EmptyState, PageHeader, KpiStat } from "@/components/ui";


export function PLRow({ label, row, isPct, bold, indent }) {
  if (!row) return null;
  return (
    <tr style={{ borderBottom: `1px solid #f1f2f6` }} className={bold ? "font-semibold" : ""}>
      <td className="py-2 px-3 sticky left-0" style={{ background: "#fff", color: COLORS.textPrimary, paddingLeft: indent ? 28 : 12, minWidth: 240 }}>{label}</td>
      {row.months.map((v, i) => (
        <td key={i} className="py-2 px-3 text-right whitespace-nowrap" style={{ color: COLORS.textPrimary }}>{isPct ? fmtPct(v) : fmtEUR(v)}</td>
      ))}
      <td className="py-2 px-3 text-right whitespace-nowrap font-semibold" style={{ color: COLORS.textPrimary }}>{isPct ? fmtPct(row.total) : fmtEUR(row.total)}</td>
      <td className="py-2 px-3 text-right whitespace-nowrap" style={{ color: COLORS.textSecondary }}>{row.budget ? fmtEUR(row.budget) : "—"}</td>
    </tr>
  );
}

export function PLTable({ entity }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr style={{ borderBottom: `2px solid ${COLORS.cardBorder}` }}>
            <th className="text-left py-2 px-3 sticky left-0" style={{ background: "#fff", color: COLORS.textSecondary, fontSize: 11, textTransform: "uppercase" }}>SIG / Indicateur</th>
            {MONTHS.map(m => <th key={m} className="text-right py-2 px-3" style={{ color: COLORS.textSecondary, fontSize: 11 }}>{m}</th>)}
            <th className="text-right py-2 px-3" style={{ color: COLORS.textSecondary, fontSize: 11 }}>TOTAL</th>
            <th className="text-right py-2 px-3" style={{ color: COLORS.textSecondary, fontSize: 11 }}>BUDGET</th>
          </tr>
        </thead>
        <tbody>
          <PLRow label="Chiffre d'affaires (CA)" row={entity.ca} bold />
          {entity.detailCharges && entity.detailCharges.map((r, i) => <PLRow key={i} label={r.label.trim()} row={r} indent />)}
          <PLRow label="Total achats & charges externes" row={entity.achatsExt} bold />
          <PLRow label="Masse salariale" row={entity.masseSalariale} bold />
          <PLRow label="Marge brute" row={entity.margeBrute} bold />
          <PLRow label="Taux de marge brute" row={entity.tauxMargeBrute} isPct indent />
          <PLRow label="Valeur ajoutée" row={entity.va} bold />
          <PLRow label="EBE" row={entity.ebe} bold />
          <PLRow label="Taux d'EBE" row={entity.tauxEbe} isPct indent />
          <PLRow label="Résultat net estimé" row={entity.resultatNet} bold />
          <PLRow label="Taux de résultat net" row={entity.tauxResultatNet} isPct indent />
          <PLRow label="Seuil de rentabilité" row={entity.seuilRentabilite} indent />
          <PLRow label="CAF" row={entity.caf} bold />
        </tbody>
      </table>
    </div>
  );
}

export function ComptesResultatPage({ data, entityKey }) {
  if (!data || !data.erp) {
    return (
      <div>
        <PageHeader title="Comptes de résultat" />
        <EmptyState icon={FileSpreadsheet} title="En attente de données" subtitle="Chargement automatique en cours depuis OneDrive." />
      </div>
    );
  }
  if (entityKey === "com") {
    return (
      <div>
        <PageHeader title="HYS Com — Comptes de résultat" />
        <EmptyState icon={FileSpreadsheet} title="Pas de P&L pour HYS Com" subtitle="Cette entité n'a pas de compte de résultat dans l'ERP — seule la facturation fournisseurs est suivie (voir page Opérations)." />
      </div>
    );
  }
  const erp = data.erp;
  let title, entity, color;
  if (entityKey === "consulting") { title = "HYS Consulting — P&L"; entity = erp.consulting; color = COLORS.consulting; }
  else if (entityKey === "food") { title = "HYS Food — P&L"; entity = erp.food; color = COLORS.food; }
  else {
    title = "Groupe consolidé — P&L";
    color = COLORS.activeBlue;
    const merge = (a, b) => ({ label: a.label, months: a.months.map((v, i) => v + b.months[i]), total: a.total + b.total, budget: (a.budget || 0) + (b.budget || 0) });
    entity = {
      ca: merge(erp.consulting.ca, erp.food.ca),
      achatsExt: merge(erp.consulting.achatsExt, erp.food.achatsExt),
      masseSalariale: merge(erp.consulting.masseSalariale, erp.food.masseSalariale),
      margeBrute: merge(erp.consulting.margeBrute, erp.food.margeBrute),
      tauxMargeBrute: { months: erp.consulting.ca.months.map((v, i) => { const ca = v + erp.food.ca.months[i]; return ca ? (erp.consulting.margeBrute.months[i] + erp.food.margeBrute.months[i]) / ca : 0; }), total: 0, budget: 0 },
      va: merge(erp.consulting.va, erp.food.va),
      ebe: merge(erp.consulting.ebe, erp.food.ebe),
      tauxEbe: { months: erp.consulting.ca.months.map((v, i) => { const ca = v + erp.food.ca.months[i]; return ca ? (erp.consulting.ebe.months[i] + erp.food.ebe.months[i]) / ca : 0; }), total: 0, budget: 0 },
      resultatNet: merge(erp.consulting.resultatNet, erp.food.resultatNet),
      tauxResultatNet: { months: erp.consulting.ca.months.map((v, i) => { const ca = v + erp.food.ca.months[i]; return ca ? (erp.consulting.resultatNet.months[i] + erp.food.resultatNet.months[i]) / ca : 0; }), total: 0, budget: 0 },
      seuilRentabilite: merge(erp.consulting.seuilRentabilite, erp.food.seuilRentabilite),
      caf: merge(erp.consulting.caf, erp.food.caf),
      detailCharges: null,
    };
  }

  return (
    <div>
      <PageHeader title={title} subtitle="Données issues du JOURNAL, recalculées automatiquement (SUMPRODUCT)" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <KpiStat label="CA total" value={fmtEUR(entity.ca.total)} />
        <KpiStat label="EBE total" value={fmtEUR(entity.ebe.total)} sub={entity.ca.total ? `Taux : ${fmtPct(entity.ebe.total / entity.ca.total)}` : null} />
        <KpiStat label="Résultat net" value={fmtEUR(entity.resultatNet.total)} />
        <KpiStat label="CAF" value={fmtEUR(entity.caf.total)} />
      </div>
      <Card className="p-4">
        <PLTable entity={entity} />
      </Card>
    </div>
  );
}

