import React from "react";
import { FileText } from "lucide-react";
import { COLORS } from "@/lib/constants";
import { fmtEUR } from "@/lib/utils";
import { Card, Eyebrow, EmptyState, PageHeader } from "@/components/ui";


export function ReportItem({ item }) {
  const icon = item.length > 1 ? item[item.length - 1] : "";
  const label = item[0];
  const middle = item.slice(1, item.length > 1 ? -1 : undefined);
  const valueDisplay = middle.map(v => (typeof v === "number" ? fmtEUR(v) : v)).join(" · ");
  return (
    <div className="flex items-center justify-between py-2.5 gap-3" style={{ borderBottom: `1px solid #f1f2f6` }}>
      <span className="text-sm" style={{ color: COLORS.textPrimary }}>{label}</span>
      <span className="flex items-center gap-2 text-sm font-medium text-right shrink-0" style={{ color: COLORS.textSecondary }}>{valueDisplay} <span>{icon}</span></span>
    </div>
  );
}

export function ReportingPage({ data }) {
  if (!data || !data.erp) {
    return (<div><PageHeader title="Reporting" /><EmptyState icon={FileText} title="En attente de données" subtitle="Importez le fichier ERP pour générer le reporting CODIR." /></div>);
  }
  const b = data.erp.reportingBlocks;
  return (
    <div>
      <PageHeader title="Reporting CODIR" subtitle="Synthèse mensuelle destinée à la direction" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-5"><Eyebrow>💰 SYNTHÈSE FINANCIÈRE</Eyebrow><div className="mt-2">{b.finance.map((it, i) => <ReportItem key={i} item={it} />)}</div></Card>
        <Card className="p-5"><Eyebrow>👥 RESSOURCES HUMAINES</Eyebrow><div className="mt-2">{b.rh.map((it, i) => <ReportItem key={i} item={it} />)}</div></Card>
        <Card className="p-5"><Eyebrow>⚡ ACTIONS PRIORITAIRES</Eyebrow><div className="mt-2">{b.actions.map((it, i) => <ReportItem key={i} item={it} />)}</div></Card>
        <Card className="p-5"><Eyebrow>📅 PROCHAINES ÉCHÉANCES</Eyebrow><div className="mt-2">{b.echeances.map((it, i) => <ReportItem key={i} item={it} />)}</div></Card>
      </div>
    </div>
  );
}

