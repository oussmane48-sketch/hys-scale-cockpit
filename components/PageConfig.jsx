"use client";
import React, { useRef } from "react";
import { CheckCircle2, FileSpreadsheet, Users, Calendar, Info } from "lucide-react";
import { COLORS } from "@/lib/constants";
import { Card, PageHeader } from "@/components/ui";


export function FileDropCard({ label, filename, icon: Icon, loaded, onFile, error }) {
  const inputRef = useRef(null);
  return (
    <Card className="p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: loaded ? COLORS.greenBg : COLORS.blueBg }}>
          <Icon size={18} style={{ color: loaded ? COLORS.greenText : COLORS.activeBlue }} />
        </div>
        <div className="overflow-hidden">
          <div className="text-sm font-semibold truncate" style={{ color: COLORS.textPrimary }}>{label}</div>
          <div className="text-xs truncate" style={{ color: COLORS.textSecondary }}>{filename}</div>
        </div>
        {loaded && <CheckCircle2 size={18} style={{ color: COLORS.greenText, marginLeft: "auto" }} className="shrink-0" />}
      </div>
      <input ref={inputRef} type="file" accept=".xlsx,.xlsm" className="hidden" onChange={(e) => { const f = e.target.files[0]; if (f) onFile(f); }} />
      <button onClick={() => inputRef.current.click()} className="w-full py-2.5 rounded-lg text-sm font-semibold" style={{ border: `1.5px dashed ${COLORS.cardBorder}`, color: COLORS.activeBlue }}>
        {loaded ? "Remplacer le fichier" : "Choisir un fichier .xlsx"}
      </button>
      {error && <div className="text-xs mt-2" style={{ color: COLORS.redText }}>{error}</div>}
    </Card>
  );
}

export function ConfigPage({ files, onFile, errors }) {
  const items = [
    { key: "erp", label: "ERP Groupe HYS (finances, RH, stock)", filename: "Groupe_HYS_ERP_Mensuelle.xlsx", icon: FileSpreadsheet },
    { key: "akto", label: "Suivi dossiers AKTO", filename: "SUIVI_DOSSIERS_AKTO_HYS_CONSULTING.xlsx", icon: CheckCircle2 },
    { key: "rh", label: "Tableau de bord RH", filename: "Groupe_HYS_Tableau_Bord_RH.xlsx", icon: Users },
    { key: "conges", label: "Suivi congés payés", filename: "Suivi_Conges_GroupeHYS.xlsx", icon: Calendar },
  ];
  return (
    <div>
      <PageHeader title="Import & paramètres" subtitle="Chargez vos fichiers Excel — l'analyse se fait entièrement dans votre navigateur" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {items.map(it => <FileDropCard key={it.key} {...it} loaded={!!files[it.key]} onFile={(f) => onFile(it.key, f)} error={errors[it.key]} />)}
      </div>
      <Card className="p-5 mt-6 flex gap-3 items-start" style={{ background: COLORS.blueBg, border: "none" }}>
        <Info size={18} style={{ color: COLORS.activeBlue, marginTop: 2 }} className="shrink-0" />
        <div className="text-sm" style={{ color: COLORS.blueText }}>
          Aucune donnée n'est envoyée à un serveur : les fichiers sont lus et calculés localement, dans votre navigateur. Utilisez "Recharger les fichiers" dans la barre du haut pour repartir d'un nouvel import (par exemple le mois suivant).
        </div>
      </Card>
    </div>
  );
}

