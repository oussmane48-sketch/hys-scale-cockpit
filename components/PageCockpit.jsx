import React from "react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceLine,
} from "recharts";
import { LayoutGrid, Upload, Info } from "lucide-react";
import { COLORS, MONTHS } from "@/lib/constants";
import { fmtEUR, fmtKEUR } from "@/lib/utils";
import { buildGroupSeries, computeScores, currentMonthIndex, ytdSum } from "@/lib/metrics";
import { Card, Eyebrow, Pill, Gauge, Thermometre, EmptyState, StatusDot, PageHeader } from "@/components/ui";

export function ScoreBox({ value, label, color, bg }) {
  return (
    <div className="rounded-xl p-4 text-center" style={{ background: bg }}>
      <div className="text-3xl font-bold" style={{ color }}>
        {value.toFixed(0)}<span className="text-base font-semibold">/20</span>
      </div>
      <div className="text-[11px] font-bold mt-1 tracking-wide" style={{ color, letterSpacing: "0.04em" }}>{label}</div>
    </div>
  );
}

export function EntityCard({ name, headerColor, ca, charges, resultat, extra }) {
  const good = resultat !== null && resultat >= 0;
  return (
    <Card className="overflow-hidden flex-1 min-w-[260px]">
      <div className="px-5 py-3" style={{ background: headerColor }}>
        <span className="text-white font-bold text-[15px]">{name}</span>
      </div>
      <div className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm" style={{ color: COLORS.textSecondary }}>CA Total</span>
          <span className="flex items-center gap-2 font-semibold" style={{ color: COLORS.textPrimary }}>
            {ca === null ? "n/d" : fmtEUR(ca)} <StatusDot status={ca === null ? "warn" : "good"} />
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm" style={{ color: COLORS.textSecondary }}>Charges</span>
          <span className="flex items-center gap-2 font-semibold" style={{ color: COLORS.textPrimary }}>
            {charges === null ? "n/d" : fmtEUR(charges)} <StatusDot status={charges === null ? "warn" : "good"} />
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm" style={{ color: COLORS.textSecondary }}>Résultat</span>
          <span className="flex items-center gap-2 font-semibold" style={{ color: resultat !== null && resultat < 0 ? COLORS.redText : COLORS.textPrimary }}>
            {resultat === null ? "n/d" : fmtEUR(resultat)} <StatusDot status={resultat === null ? "warn" : good ? "good" : "bad"} />
          </span>
        </div>
        {extra}
      </div>
    </Card>
  );
}

export function LoadingNotice({ loadErrors }) {
  const errors = Object.entries(loadErrors || {}).filter(([, v]) => v);
  if (errors.length === 0) {
    return (
      <Card className="p-5 mb-6 flex items-center gap-4" style={{ background: COLORS.blueBg, border: "none" }}>
        <Upload size={20} style={{ color: COLORS.activeBlue }} />
        <div className="flex-1">
          <div className="text-sm font-semibold" style={{ color: COLORS.blueText }}>Synchronisation avec OneDrive en cours</div>
          <div className="text-sm" style={{ color: COLORS.blueText }}>Les données se mettent à jour automatiquement, aucune action n'est nécessaire de votre part.</div>
        </div>
      </Card>
    );
  }
  return (
    <Card className="p-5 mb-6 flex items-center gap-4" style={{ background: COLORS.orangeBg, border: "none" }}>
      <Info size={20} style={{ color: COLORS.orangeText }} />
      <div className="flex-1">
        <div className="text-sm font-semibold" style={{ color: COLORS.orangeText }}>Certains fichiers n'ont pas pu être synchronisés</div>
        <div className="text-sm" style={{ color: COLORS.orangeText }}>Merci de contacter l'administrateur du cockpit — aucune action n'est requise de votre côté.</div>
      </div>
    </Card>
  );
}

// entityKey : "groupe" | "consulting" | "food" | "com"
export function CockpitPage({ data, monthIdx, entityKey = "groupe", loadErrors }) {
  if (!data || !data.erp) {
    return (
      <div>
        <PageHeader title="Cockpit Executive" subtitle="Vue d'ensemble de la performance du groupe" />
        <LoadingNotice loadErrors={loadErrors} />
        <EmptyState icon={LayoutGrid} title="En attente de données" subtitle="Les fichiers sont chargés automatiquement depuis OneDrive à la connexion." />
      </div>
    );
  }

  const erp     = data.erp;
  const series  = buildGroupSeries(erp);
  const effIdx  = monthIdx !== null ? monthIdx : currentMonthIndex(data);
  const scores  = computeScores(data, effIdx, entityKey);

  // ── Sélection des tableaux selon l'entité ──
  const entityErp   = entityKey === "consulting" ? erp.consulting
                    : entityKey === "food"       ? erp.food
                    : null; // null = groupe

  const caArr     = entityErp ? entityErp.ca.months         : erp.consulting.ca.months.map((v, i) => v + (erp.food.ca.months[i] || 0));
  const ebeArr    = entityErp ? entityErp.ebe.months        : erp.consulting.ebe.months.map((v, i) => v + (erp.food.ebe.months[i] || 0));
  const cafArr    = entityErp ? entityErp.caf.months        : erp.consulting.caf.months.map((v, i) => v + (erp.food.caf.months[i] || 0));
  const achatsArr = entityErp ? entityErp.achatsExt.months  : erp.consulting.achatsExt.months.map((v, i) => v + (erp.food.achatsExt.months[i] || 0));

  const budgetCA     = entityErp ? (entityErp.ca.budget     || 0) : (erp.consulting.ca.budget     || 0) + (erp.food.ca.budget     || 0);
  const budgetEBE    = entityErp ? (entityErp.ebe.budget    || 0) : (erp.consulting.ebe.budget    || 0) + (erp.food.ebe.budget    || 0);
  const budgetCAF    = entityErp ? (entityErp.caf.budget    || 0) : (erp.consulting.caf.budget    || 0) + (erp.food.caf.budget    || 0);
  const budgetAchats = entityErp ? (entityErp.achatsExt.budget || 0) : (erp.consulting.achatsExt.budget || 0) + (erp.food.achatsExt.budget || 0);

  const caYTD     = ytdSum(caArr,     effIdx);
  const ebeYTD    = ytdSum(ebeArr,    effIdx);
  const cafYTD    = ytdSum(cafArr,    effIdx);
  const achatsYTD = ytdSum(achatsArr, effIdx);

  // ── Cartes par entité ──
  const caConsultingYTD      = ytdSum(erp.consulting.ca.months, effIdx);
  const chargesConsultingYTD = ytdSum(erp.consulting.achatsExt.months, effIdx) + ytdSum(erp.consulting.masseSalariale.months, effIdx);
  const resultatConsultingYTD = ytdSum(erp.consulting.resultatNet.months, effIdx);

  const caFoodYTD      = ytdSum(erp.food.ca.months, effIdx);
  const chargesFoodYTD = ytdSum(erp.food.achatsExt.months, effIdx) + ytdSum(erp.food.masseSalariale.months, effIdx);
  const resultatFoodYTD = ytdSum(erp.food.resultatNet.months, effIdx);

  const factCom = erp.facturation.com.totals;

  // Quelles cartes afficher
  const showConsulting = entityKey === "groupe" || entityKey === "consulting";
  const showFood       = entityKey === "groupe" || entityKey === "food";
  const showCom        = entityKey === "groupe" || entityKey === "com";

  // Titre dynamique
  const entityLabel = entityKey === "consulting" ? "HYS Consulting"
                    : entityKey === "food"       ? "HYS Food"
                    : entityKey === "com"        ? "HYS Com"
                    : "Groupe";

  return (
    <div>
      <PageHeader
        title="Cockpit Executive"
        subtitle={entityKey === "groupe" ? "Vue consolidée du Groupe HYS" : `Vue ${entityLabel}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        {/* ── Score de santé ── */}
        <Card className="p-6">
          <Eyebrow>SCORE DE SANTE — {entityLabel.toUpperCase()}</Eyebrow>
          <div className="flex flex-col items-center mt-4">
            <Pill color={scores.color} bg={scores.label === "VERT" ? COLORS.greenBg : scores.label === "ORANGE" ? COLORS.orangeBg : COLORS.redBg}>
              <span className="w-2 h-2 rounded-full inline-block" style={{ background: scores.color }} /> {scores.label}
            </Pill>
            <Gauge pct={scores.pct} color={scores.color} />
            <div className="text-sm font-medium -mt-1" style={{ color: COLORS.textSecondary }}>
              Score Global · {scores.total.toFixed(0)}/80
            </div>
          </div>
          <div className="grid grid-cols-4 gap-3 mt-5">
            {[
              { v: scores.scoreRenta,     l: "RENTABILITE" },
              { v: scores.scoreTreso,     l: "TRESORERIE"  },
              { v: scores.scoreCroissance,l: "CROISSANCE"  },
              { v: scores.scoreMsCa,      l: "MS/CA"       },
            ].map(({ v, l }) => {
              const col = v >= 14 ? COLORS.greenText  : v >= 8 ? COLORS.orangeText : COLORS.redText;
              const bg  = v >= 14 ? COLORS.greenBg    : v >= 8 ? COLORS.orangeBg  : COLORS.redBg;
              return <ScoreBox key={l} value={v} label={l} color={col} bg={bg} />;
            })}
          </div>
        </Card>

        {/* ── Thermomètres YTD ── */}
        <Card className="p-6">
          <Eyebrow>THERMOMETRES YTD VS BUDGET — {entityLabel.toUpperCase()}</Eyebrow>
          <div className="mt-3 divide-y" style={{ borderColor: COLORS.cardBorder }}>
            <Thermometre label="Chiffre d'affaires" value={caYTD}     budget={budgetCA}     />
            <Thermometre label="EBE"                 value={ebeYTD}    budget={budgetEBE}    />
            <Thermometre label="CAF nette"           value={cafYTD}    budget={budgetCAF}    />
            <Thermometre label="Achats"              value={achatsYTD} budget={budgetAchats} />
          </div>
          {!budgetCA && (
            <div className="text-xs flex items-center gap-1.5 mt-2" style={{ color: COLORS.textSecondary }}>
              <Info size={12} /> Budgets non renseignés dans l'onglet PARAMÈTRES de l'ERP.
            </div>
          )}
        </Card>
      </div>

      {/* ── Cartes par entité ── */}
      <Eyebrow>PERFORMANCE PAR ENTITE</Eyebrow>
      <div className="flex flex-wrap gap-5 mt-3 mb-6">
        {showConsulting && (
          <EntityCard
            name="HYS Consulting"
            headerColor={COLORS.consulting}
            ca={caConsultingYTD}
            charges={chargesConsultingYTD}
            resultat={resultatConsultingYTD}
          />
        )}
        {showFood && (
          <EntityCard
            name="HYS Food"
            headerColor={COLORS.food}
            ca={caFoodYTD}
            charges={chargesFoodYTD}
            resultat={resultatFoodYTD}
          />
        )}
        {showCom && (
          <EntityCard
            name="HYS Com"
            headerColor={COLORS.com}
            ca={null}
            charges={factCom.total || null}
            resultat={null}
            extra={
              <div className="flex items-center justify-between pt-1" style={{ borderTop: `1px dashed ${COLORS.cardBorder}` }}>
                <span className="text-sm" style={{ color: COLORS.textSecondary }}>Reste à payer (fourn.)</span>
                <span className="font-semibold" style={{ color: COLORS.textPrimary }}>{fmtEUR(factCom.restant)}</span>
              </div>
            }
          />
        )}
      </div>

      {/* ── Trésorerie cumulée (toujours au niveau groupe) ── */}
      <Eyebrow>TRESORERIE CUMULEE — GROUPE</Eyebrow>
      <Card className="p-6 mt-3">
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={series}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef0f5" />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: COLORS.textSecondary }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: COLORS.textSecondary }} axisLine={false} tickLine={false} tickFormatter={(v) => fmtKEUR(v)} width={50} />
            <Tooltip formatter={(v) => fmtEUR(v)} />
            <ReferenceLine
              y={5000}
              stroke={COLORS.red}
              strokeDasharray="4 4"
              label={{ value: "Seuil alerte 5 000 €", fontSize: 11, fill: COLORS.redText, position: "insideTopLeft" }}
            />
            <Area type="monotone" dataKey="tresorerieCumulee" stroke={COLORS.activeBlue} fill={COLORS.blueBg} strokeWidth={2.5} name="Trésorerie cumulée" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}
