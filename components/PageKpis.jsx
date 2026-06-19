import React from "react";
import { Minus, BarChart3 } from "lucide-react";
import { COLORS, MONTHS } from "@/lib/constants";
import { fmtPct } from "@/lib/utils";
import { currentMonthIndex } from "@/lib/metrics";
import { Card, Eyebrow, MiniSparkline, EmptyState, PageHeader } from "@/components/ui";

export function ratioSeries(numArr, denArr) {
  return MONTHS.map((m, i) => ({ label: m, value: denArr[i] ? numArr[i] / denArr[i] : 0 }));
}
export function diffSeries(arr) {
  return MONTHS.map((m, i) => ({ label: m, value: i > 0 && arr[i - 1] ? (arr[i] - arr[i - 1]) / arr[i - 1] : 0 }));
}

export function RatioCard({ title, cibleLabel, cibleVal, series, formula, currentIdx, higherIsBetter = true }) {
  const current = series[currentIdx] ? series[currentIdx].value : 0;
  const good    = higherIsBetter ? current >= cibleVal : current <= cibleVal;
  const status  = current === 0 ? "bad" : good ? "good" : "warn";
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between mb-2">
        <div className="text-[15px] font-medium" style={{ color: COLORS.textPrimary }}>{title}</div>
        <span className="inline-block w-2.5 h-2.5 rounded-full mt-1"
          style={{ background: status === "good" ? COLORS.green : status === "warn" ? COLORS.orange : COLORS.red }} />
      </div>
      <div className="text-3xl font-bold mb-1" style={{ color: COLORS.textPrimary }}>{current ? fmtPct(current, 1) : "-"}</div>
      <div className="text-sm mb-2" style={{ color: COLORS.textSecondary }}>Cible : {cibleLabel}</div>
      <MiniSparkline data={series} dataKey="value" target={cibleVal} />
      <div className="flex items-center gap-1.5 mt-2 text-xs" style={{ color: COLORS.activeBlue }}>
        <Minus size={12} /> <span style={{ color: COLORS.textSecondary }}>Réel</span>
      </div>
      <div className="text-xs italic mt-1" style={{ color: COLORS.textSecondary }}>{formula}</div>
    </Card>
  );
}

export function RatioSection({ title, children }) {
  return (
    <div className="mb-8">
      <Eyebrow>{title}</Eyebrow>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mt-3">{children}</div>
    </div>
  );
}

// entityKey : "groupe" | "consulting" | "food" | "com"
export function KpisPage({ data, monthIdx, entityKey = "groupe" }) {
  if (!data || !data.erp) {
    return (
      <div>
        <PageHeader title="KPIs & Ratios" subtitle="Tableau de bord des indicateurs clés de performance" />
        <EmptyState icon={BarChart3} title="En attente de données" subtitle="Les données sont chargées automatiquement depuis OneDrive." />
      </div>
    );
  }

  const erp    = data.erp;
  const effIdx = monthIdx !== null ? monthIdx : currentMonthIndex(data);

  // ── Sélection des tableaux mensuels selon l'entité ──
  const entityErp = entityKey === "consulting" ? erp.consulting
                  : entityKey === "food"       ? erp.food
                  : null; // null = groupe

  const caArr         = entityErp ? entityErp.ca.months
    : erp.consulting.ca.months.map((v, i) => v + (erp.food.ca.months[i] || 0));
  const margeBruteArr = entityErp ? entityErp.margeBrute.months
    : erp.consulting.margeBrute.months.map((v, i) => v + (erp.food.margeBrute.months[i] || 0));
  const vaArr         = entityErp ? entityErp.va.months
    : erp.consulting.va.months.map((v, i) => v + (erp.food.va.months[i] || 0));
  const ebeArr        = entityErp ? entityErp.ebe.months
    : erp.consulting.ebe.months.map((v, i) => v + (erp.food.ebe.months[i] || 0));
  const rnArr         = entityErp ? entityErp.resultatNet.months
    : erp.consulting.resultatNet.months.map((v, i) => v + (erp.food.resultatNet.months[i] || 0));
  const msArr         = entityErp ? entityErp.masseSalariale.months
    : erp.consulting.masseSalariale.months.map((v, i) => v + (erp.food.masseSalariale.months[i] || 0));
  const chargesArr    = entityErp
    ? entityErp.achatsExt.months.map((v, i) => v + entityErp.masseSalariale.months[i])
    : erp.consulting.achatsExt.months.map((v, i) => v + erp.consulting.masseSalariale.months[i] + erp.food.achatsExt.months[i] + erp.food.masseSalariale.months[i]);

  // ── Ratios calculés ──
  const sMargeBrute    = ratioSeries(margeBruteArr, caArr);
  const sVA            = ratioSeries(vaArr, caArr);
  const sEBE           = ratioSeries(ebeArr, caArr);
  const sREX           = ratioSeries(ebeArr, caArr);
  const sRN            = ratioSeries(rnArr, caArr);
  const sCoefStructure = ratioSeries(msArr, vaArr.map(v => v || 1));

  const sCroissance          = diffSeries(caArr);
  const sCroissanceConsulting = entityKey !== "food" ? diffSeries(erp.consulting.ca.months) : null;
  const sCroissanceFood       = entityKey !== "consulting" ? diffSeries(erp.food.ca.months) : null;

  const sMsCa      = ratioSeries(msArr, caArr);
  const tresoCum   = erp.tresorerie.cumulee.months;
  const sCouverture = ratioSeries(tresoCum, chargesArr);
  const sSoldeNet  = ratioSeries(erp.tresorerie.soldeNet.months, caArr);
  const sJoursTreso = MONTHS.map((m, i) => ({
    label: m,
    value: chargesArr[i] ? tresoCum[i] / (chargesArr[i] / 30) / 100 : 0,
  }));

  const entityLabel = entityKey === "consulting" ? "HYS Consulting"
                    : entityKey === "food"       ? "HYS Food"
                    : entityKey === "com"        ? "HYS Com"
                    : "Groupe";

  return (
    <div>
      <PageHeader title="KPIs & Ratios" subtitle={`Indicateurs clés de performance — ${entityLabel}`} />

      <RatioSection title="RENTABILITE">
        <RatioCard title="Taux marge brute (%)"      cibleLabel="30%"  cibleVal={0.30} series={sMargeBrute}    currentIdx={effIdx} formula="Marge commerciale / CA x 100" />
        <RatioCard title="Taux valeur ajoutée (%)"   cibleLabel="40%"  cibleVal={0.40} series={sVA}            currentIdx={effIdx} formula="Valeur ajoutée / CA x 100" />
        <RatioCard title="Taux EBE (%)"              cibleLabel="15%"  cibleVal={0.15} series={sEBE}           currentIdx={effIdx} formula="EBE / CA x 100" />
        <RatioCard title="Taux REX (%)"              cibleLabel="10%"  cibleVal={0.10} series={sREX}           currentIdx={effIdx} formula="Résultat d'exploitation / CA x 100" />
        <RatioCard title="Taux résultat net (%)"     cibleLabel="5%"   cibleVal={0.05} series={sRN}            currentIdx={effIdx} formula="Résultat net / CA x 100" />
        <RatioCard title="Coefficient de structure"  cibleLabel="0,2"  cibleVal={0.20} series={sCoefStructure} currentIdx={effIdx} formula="Masse salariale / Valeur ajoutée" higherIsBetter={false} />
      </RatioSection>

      <RatioSection title="TRESORERIE">
        <RatioCard title="Jours de trésorerie"         cibleLabel="30 j"  cibleVal={0.30} series={sJoursTreso} currentIdx={effIdx} formula="Trésorerie / (Charges / 30)" />
        <RatioCard title="Taux de couverture charges"  cibleLabel="100%"  cibleVal={1.00} series={sCouverture} currentIdx={effIdx} formula="Trésorerie cumulée / Charges du mois" />
        <RatioCard title="Solde net mensuel / CA"      cibleLabel="10%"   cibleVal={0.10} series={sSoldeNet}   currentIdx={effIdx} formula="Solde net du mois / CA du mois" />
      </RatioSection>

      <RatioSection title="CROISSANCE">
        <RatioCard title={`Croissance CA ${entityLabel} (M/M)`} cibleLabel="+5%" cibleVal={0.05} series={sCroissance} currentIdx={effIdx} formula="(CA mois N − N-1) / N-1" />
        {sCroissanceConsulting && entityKey === "groupe" && (
          <RatioCard title="Croissance CA Consulting (M/M)" cibleLabel="+5%" cibleVal={0.05} series={sCroissanceConsulting} currentIdx={effIdx} formula="(CA Consulting N − N-1) / N-1" />
        )}
        {sCroissanceFood && entityKey === "groupe" && (
          <RatioCard title="Croissance CA Food (M/M)" cibleLabel="+5%" cibleVal={0.05} series={sCroissanceFood} currentIdx={effIdx} formula="(CA Food N − N-1) / N-1" />
        )}
      </RatioSection>

      <RatioSection title="MS / CA">
        <RatioCard title={`MS/CA ${entityLabel}`} cibleLabel="≤35%" cibleVal={0.35} series={sMsCa} currentIdx={effIdx} formula="Masse salariale / CA" higherIsBetter={false} />
        {entityKey === "groupe" && (
          <>
            <RatioCard title="MS/CA Consulting" cibleLabel="≤35%" cibleVal={0.35} series={ratioSeries(erp.consulting.masseSalariale.months, erp.consulting.ca.months)} currentIdx={effIdx} formula="Masse salariale / CA — Consulting" higherIsBetter={false} />
            <RatioCard title="MS/CA Food"       cibleLabel="≤35%" cibleVal={0.35} series={ratioSeries(erp.food.masseSalariale.months, erp.food.ca.months)}            currentIdx={effIdx} formula="Masse salariale / CA — Food"       higherIsBetter={false} />
          </>
        )}
      </RatioSection>
    </div>
  );
}
