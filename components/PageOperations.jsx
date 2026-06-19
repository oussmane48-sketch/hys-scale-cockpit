import React from "react";
import {
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip,
} from "recharts";
import { Wallet, CheckCircle2, Users, Calendar, Package } from "lucide-react";
import { COLORS, MONTHS } from "@/lib/constants";
import { fmtEUR, fmtPct, fmtDate, sum } from "@/lib/utils";
import { Card, Eyebrow, Pill, EmptyState, SimpleTable, StatusBadgeFor, PageHeader, KpiStat } from "@/components/ui";


export function EntityTag({ entite }) {
  const e = String(entite || "");
  let color = COLORS.textSecondary, bg = "#f1f2f6";
  if (/consulting/i.test(e)) { color = COLORS.consulting; bg = "#f1e9fd"; }
  else if (/food/i.test(e)) { color = COLORS.food; bg = "#e3f7e9"; }
  else if (/com/i.test(e)) { color = COLORS.com; bg = "#fef0e3"; }
  return <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ color, background: bg }}>{e || "—"}</span>;
}

export function FacturationSection({ erp }) {
  const f = erp.facturation;
  return (
    <div>
      <PageHeader title="Facturation fournisseurs" subtitle="Vue consolidée des 3 entités du Groupe HYS" />
      <Card className="p-4 mb-6">
        <SimpleTable
          columns={[{ key: "entite", label: "Entité" }, { key: "total", label: "Total factures" }, { key: "paye", label: "Total payé" }, { key: "restant", label: "Reste à payer" }, { key: "retard", label: "En retard" }, { key: "echeance7", label: "Échéance ≤7j" }]}
          rows={f.groupe}
          renderCell={(row, key) => {
            if (key === "entite") return <EntityTag entite={row.entite} />;
            if (["total", "paye", "restant"].includes(key)) return fmtEUR(row[key]);
            return row[key];
          }}
        />
      </Card>
      {[{ k: "consulting", name: "HYS Consulting" }, { k: "food", name: "HYS Food" }, { k: "com", name: "HYS Com" }].map(({ k, name }) => (
        <div key={k} className="mb-6">
          <Eyebrow>{name.toUpperCase()}</Eyebrow>
          <Card className="p-4 mt-3">
            <SimpleTable
              columns={[{ key: "Date facture", label: "Date" }, { key: "Fournisseur", label: "Fournisseur" }, { key: "Catégorie", label: "Catégorie" }, { key: "Montant TTC (€)", label: "Montant TTC" }, { key: "Date d'échéance", label: "Échéance" }, { key: "Statut", label: "Statut" }]}
              rows={f[k].factures}
              renderCell={(row, key) => {
                if (key === "Date facture" || key === "Date d'échéance") return fmtDate(row[key]);
                if (key === "Montant TTC (€)") return fmtEUR(row[key]);
                if (key === "Statut") return StatusBadgeFor(row[key]);
                return row[key];
              }}
            />
          </Card>
        </div>
      ))}
    </div>
  );
}

export function AktoSection({ akto }) {
  if (!akto) {
    return (<div><PageHeader title="AKTO" /><EmptyState icon={CheckCircle2} title="En attente de données" subtitle="Importez le fichier SUIVI_DOSSIERS_AKTO_HYS_CONSULTING.xlsx" /></div>);
  }
  return (
    <div>
      <PageHeader title="AKTO — Suivi des dossiers" subtitle="HYS Consulting" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <KpiStat label="Total attendu" value={fmtEUR(akto.kpis.totalAttendu)} />
        <KpiStat label="Total encaissé" value={fmtEUR(akto.kpis.totalEncaisse)} />
        <KpiStat label="Reste à percevoir" value={fmtEUR(akto.kpis.resteAPercevoir)} />
        <KpiStat label="Taux de recouvrement" value={fmtPct(akto.kpis.tauxRecouvrement)} />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <KpiStat label="Dossiers sans paiement" value={akto.kpis.sansPaiement} />
        <KpiStat label="Dossiers en cours" value={akto.kpis.enCours} />
        <KpiStat label="Dossiers soldés" value={akto.kpis.soldes} />
        <KpiStat label="Retards critiques (>90j)" value={akto.kpis.retardsCritiques} />
      </div>

      <Eyebrow>RECOUVREMENT PAR PROMOTION</Eyebrow>
      <Card className="p-4 mt-3 mb-6">
        <SimpleTable
          columns={[{ key: "promotion", label: "Promotion" }, { key: "nbDossiers", label: "Dossiers" }, { key: "attendu", label: "Attendu" }, { key: "encaisse", label: "Encaissé" }, { key: "reste", label: "Reste" }, { key: "taux", label: "Taux" }]}
          rows={akto.parPromotion}
          renderCell={(row, key) => {
            if (["attendu", "encaisse", "reste"].includes(key)) return fmtEUR(row[key]);
            if (key === "taux") return fmtPct(row[key]);
            return row[key];
          }}
        />
      </Card>

      <Eyebrow>ALERTES & RELANCES</Eyebrow>
      <Card className="p-4 mt-3 mb-6">
        <SimpleTable
          columns={[{ key: "N° Dossier", label: "Dossier" }, { key: "Bénéficiaire", label: "Bénéficiaire" }, { key: "Promotion", label: "Promotion" }, { key: "Type de versement", label: "Type" }, { key: "Montant dû (€)", label: "Montant dû" }, { key: "Statut", label: "Statut" }, { key: "Action requise", label: "Action" }]}
          rows={akto.alertes}
          renderCell={(row, key) => {
            if (key === "Montant dû (€)") return fmtEUR(row[key]);
            if (key === "Statut") return StatusBadgeFor(row[key]);
            return row[key];
          }}
        />
      </Card>

      <Eyebrow>DOSSIERS (SYNTHÈSE)</Eyebrow>
      <Card className="p-4 mt-3">
        <SimpleTable
          columns={[{ key: "N° Dossier", label: "Dossier" }, { key: "Nom", label: "Nom" }, { key: "Prénom", label: "Prénom" }, { key: "Promotion", label: "Promo" }, { key: "Total attendu", label: "Attendu" }, { key: "Total encaissé", label: "Encaissé" }, { key: "Reste dû", label: "Reste" }, { key: "Statut dossier", label: "Statut" }]}
          rows={akto.dossiers}
          renderCell={(row, key) => {
            if (["Total attendu", "Total encaissé", "Reste dû"].includes(key)) return fmtEUR(row[key]);
            if (key === "Statut dossier") return StatusBadgeFor(row[key]);
            return row[key];
          }}
        />
      </Card>
    </div>
  );
}

export function RhSection({ rh, erp }) {
  if (!rh) {
    return (<div><PageHeader title="Ressources Humaines" /><EmptyState icon={Users} title="En attente de données" subtitle="Importez le fichier Groupe_HYS_Tableau_Bord_RH.xlsx" /></div>);
  }
  const k = rh.kpis;
  return (
    <div>
      <PageHeader title="Ressources Humaines" subtitle="Groupe HYS — Consulting & Food" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <KpiStat label="Effectif total Groupe" value={k.effectifTotal} sub={`Consulting ${k.effectifConsulting} · Food ${k.effectifFood}`} />
        <KpiStat label="CDI / CDD / Alternants" value={`${k.cdi} / ${k.cdd} / ${k.apprentis}`} />
        <KpiStat label="Alertes périodes d'essai" value={k.alertePE} />
        <KpiStat label="Visites médicales à programmer" value={k.alerteVisites} />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <KpiStat label="Formation — budget engagé" value={fmtEUR(k.budgetEngage)} sub={`Alloué : ${fmtEUR(k.budgetTotal)}`} />
        <KpiStat label="Actions formation en cours" value={k.formationEnCours} sub={`${k.formationPlanifiees} planifiées`} />
        <KpiStat label="Entretiens à planifier" value={k.entretiensAPlanifier} sub={`${k.entretiensRealises} réalisés`} />
        <KpiStat label="Solde congés Groupe" value={`${k.congesSoldeGroupe} j`} sub={`${k.congesSansPose} salariés sans congé posé`} />
      </div>

      <Eyebrow>EFFECTIFS</Eyebrow>
      <Card className="p-4 mt-3 mb-6">
        <SimpleTable
          columns={[{ key: "Nom", label: "Nom" }, { key: "Prenom", label: "Prénom" }, { key: "Entite", label: "Entité" }, { key: "Poste", label: "Poste" }, { key: "Type contrat", label: "Contrat" }, { key: "Date entree", label: "Entrée" }, { key: "Statut", label: "Statut" }]}
          rows={rh.effectifs}
          renderCell={(row, key) => {
            if (key === "Entite") return <EntityTag entite={row[key]} />;
            if (key === "Date entree") return fmtDate(row[key]);
            if (key === "Statut") return StatusBadgeFor(row[key]);
            return row[key];
          }}
        />
      </Card>

      <Eyebrow>CONTRATS & ÉCHÉANCES</Eyebrow>
      <Card className="p-4 mt-3 mb-6">
        <SimpleTable
          columns={[{ key: "Nom Prenom", label: "Salarié" }, { key: "Entite", label: "Entité" }, { key: "Type contrat", label: "Contrat" }, { key: "Fin periode d'essai", label: "Fin période d'essai" }, { key: "Commentaire", label: "Commentaire" }]}
          rows={rh.contrats}
          renderCell={(row, key) => {
            if (key === "Entite") return <EntityTag entite={row[key]} />;
            if (key === "Fin periode d'essai") return fmtDate(row[key]);
            return row[key];
          }}
        />
      </Card>

      <Eyebrow>PLAN DE FORMATION</Eyebrow>
      <Card className="p-4 mt-3">
        <SimpleTable
          columns={[{ key: "Nom Prenom", label: "Salarié" }, { key: "Intitule formation", label: "Formation" }, { key: "Organisme", label: "Organisme" }, { key: "Cout (EUR)", label: "Coût" }, { key: "Statut", label: "Statut" }, { key: "Financement (AKTO/OPCO/Interne)", label: "Financement" }]}
          rows={rh.planFormation}
          renderCell={(row, key) => {
            if (key === "Cout (EUR)") return fmtEUR(row[key]);
            if (key === "Statut") return StatusBadgeFor(row[key]);
            return row[key];
          }}
        />
      </Card>
    </div>
  );
}

export function CongesSection({ conges }) {
  if (!conges) {
    return (<div><PageHeader title="Congés" /><EmptyState icon={Calendar} title="En attente de données" subtitle="Importez le fichier Suivi_Conges_GroupeHYS.xlsx" /></div>);
  }
  const chartData = (conges.parMois && conges.parMois[2]) ? conges.parMois[2].values.map((v, i) => ({ label: (conges.moisLabels && conges.moisLabels[i]) || `M${i + 1}`, jours: v })) : [];
  return (
    <div>
      <PageHeader title="Congés payés" subtitle="Soldes et consommation — Groupe HYS" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <KpiStat label="Solde restant Groupe" value={`${conges.totals ? conges.totals.soldeTotal : "—"} j`} />
        <KpiStat label="Reliquat N-1 restant" value={`${conges.totals ? conges.totals.reliquatRestant : "—"} j`} />
        <KpiStat label="Projeté fin de période" value={`${conges.totals ? conges.totals.projete : "—"} j`} />
        <KpiStat label="Jours posés (cumulés)" value={`${conges.totals ? conges.totals.poseN1 + conges.totals.poseN : "—"} j`} />
      </div>

      {chartData.length > 0 && (
        <Card className="p-5 mb-6">
          <Eyebrow>JOURS DE CP POSÉS PAR MOIS — GROUPE</Eyebrow>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 16 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef0f5" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: COLORS.textSecondary }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: COLORS.textSecondary }} axisLine={false} tickLine={false} width={28} />
              <Tooltip />
              <Bar dataKey="jours" fill={COLORS.activeBlue} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      <Eyebrow>SOLDES PAR SALARIÉ</Eyebrow>
      <Card className="p-4 mt-3">
        <SimpleTable
          columns={[{ key: "Salarié", label: "Salarié" }, { key: "Société", label: "Société" }, { key: "Reliquat N-1", label: "Reliquat N-1" }, { key: "Reliquat restant", label: "Reliquat restant" }, { key: "SOLDE RESTANT", label: "Solde restant" }, { key: "Alerte", label: "Alerte" }]}
          rows={conges.soldes}
          renderCell={(row, key) => {
            if (key === "Société") return <EntityTag entite={row[key]} />;
            if (key === "Alerte") return row[key] && row[key] !== "—" ? <Pill color={COLORS.orangeText} bg={COLORS.orangeBg}>{row[key]}</Pill> : <span style={{ color: COLORS.textSecondary }}>—</span>;
            return row[key];
          }}
        />
      </Card>
    </div>
  );
}

export function StockSection({ erp }) {
  if (!erp) {
    return (<div><PageHeader title="Stock Food" /><EmptyState icon={Package} title="En attente de données" subtitle="Importez le fichier ERP." /></div>);
  }
  const stock = (erp.stock || []).filter(s => s.valeur > 0).sort((a, b) => b.valeur - a.valeur);
  const totalValeur = sum(stock.map(s => s.valeur));
  const byCat = {};
  stock.forEach(s => { byCat[s.categorie] = (byCat[s.categorie] || 0) + s.valeur; });
  const catData = Object.entries(byCat).map(([name, value]) => ({ name, value }));
  const PIE_COLORS = [COLORS.consulting, COLORS.food, COLORS.com, COLORS.activeBlue, COLORS.orange, COLORS.red, "#0ea5e9", "#a855f7"];

  return (
    <div>
      <PageHeader title="Stock Food" subtitle="Inventaire hebdomadaire — dernière saisie disponible" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        <KpiStat label="Valeur de stock totale (dernière saisie)" value={fmtEUR(totalValeur)} sub={`${stock.length} articles avec stock`} />
        <Card className="p-4">
          <Eyebrow>RÉPARTITION PAR CATÉGORIE</Eyebrow>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={catData} dataKey="value" nameKey="name" innerRadius={35} outerRadius={60}>
                {catData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => fmtEUR(v)} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Eyebrow>ARTICLES (par valeur)</Eyebrow>
      <Card className="p-4 mt-3">
        <SimpleTable
          columns={[{ key: "article", label: "Article" }, { key: "categorie", label: "Catégorie" }, { key: "pu", label: "PU achat" }, { key: "derniereQte", label: "Qté" }, { key: "valeur", label: "Valeur" }]}
          rows={stock.slice(0, 40)}
          renderCell={(row, key) => {
            if (key === "pu" || key === "valeur") return fmtEUR(row[key], 2);
            return row[key];
          }}
        />
      </Card>
    </div>
  );
}

export function OperationsPage({ page, data }) {
  if (page === "ops-facturation") return data.erp ? <FacturationSection erp={data.erp} /> : (<div><PageHeader title="Facturation fournisseurs" /><EmptyState icon={Wallet} title="En attente de données" subtitle="Chargement automatique en cours depuis OneDrive." /></div>);
  if (page === "ops-akto") return <AktoSection akto={data.akto} />;
  if (page === "ops-rh") return <RhSection rh={data.rh} erp={data.erp} />;
  if (page === "ops-conges") return <CongesSection conges={data.conges} />;
  if (page === "ops-stock") return <StockSection erp={data.erp} />;
  return null;
}

// ── Page unique "Opérations" avec onglets internes (remplace les 5 sous-pages) ──
const OPS_TABS = [
  { key: "facturation", label: "Facturation" },
  { key: "akto",        label: "AKTO" },
  { key: "rh",          label: "RH" },
  { key: "conges",      label: "Congés" },
  { key: "stock",       label: "Stock Food" },
];

export function OperationsHub({ data }) {
  const [tab, setTab] = React.useState("facturation");

  if (!data || (!data.erp && !data.akto && !data.rh && !data.conges)) {
    return (
      <div>
        <PageHeader title="Opérations" />
        <EmptyState icon={Wallet} title="En attente de données" subtitle="Chargement automatique en cours depuis OneDrive." />
      </div>
    );
  }

  let content;
  if      (tab === "facturation") content = data.erp ? <FacturationSection erp={data.erp} /> : <EmptyState icon={Wallet} title="Facturation indisponible" subtitle="Données ERP non chargées." />;
  else if (tab === "akto")        content = <AktoSection akto={data.akto} />;
  else if (tab === "rh")          content = <RhSection rh={data.rh} erp={data.erp} />;
  else if (tab === "conges")      content = <CongesSection conges={data.conges} />;
  else if (tab === "stock")       content = <StockSection erp={data.erp} />;

  return (
    <div>
      <PageHeader title="Opérations" subtitle="Facturation, AKTO, RH, Congés, Stock — Groupe HYS" />
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {OPS_TABS.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className="px-4 py-1.5 rounded-full text-sm font-semibold transition-all"
              style={{
                background: active ? COLORS.activeBlue : "transparent",
                color: active ? "#fff" : COLORS.textSecondary,
                border: `1.5px solid ${active ? COLORS.activeBlue : COLORS.cardBorder}`,
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>
      {content}
    </div>
  );
}

