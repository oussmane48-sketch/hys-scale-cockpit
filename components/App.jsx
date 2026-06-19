"use client";
import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useSession } from "next-auth/react";
import * as XLSX from "xlsx";
import { COLORS } from "@/lib/constants";
import { parseERP, parseRH, parseAKTO, parseConges } from "@/lib/parsers";
import { Sidebar, Topbar, EntityBar } from "@/components/Layout";
import { CockpitPage } from "@/components/PageCockpit";
import { KpisPage } from "@/components/PageKpis";
import { ReportingPage } from "@/components/PageReporting";
import { EcartsPage } from "@/components/PageEcarts";
import { PrevisionnelPage } from "@/components/PagePrevisionnel";
import { ComptesResultatPage } from "@/components/PageComptesResultat";
import { OperationsHub } from "@/components/PageOperations";
import { ConfigPage } from "@/components/PageConfig";

const FILE_KEYS = ["erp", "akto", "rh", "conges"];

export default function HYSScaleCockpit() {
  const { data: session, status } = useSession();
  const [workbooks, setWorkbooks]   = useState({});
  const [loadErrors, setLoadErrors] = useState({});
  const [loading, setLoading]       = useState(false);
  const [page, setPage]             = useState("cockpit");
  const [collapsed, setCollapsed]   = useState(false);
  const [monthIdx, setMonthIdx]     = useState(null);
  const [entityKey, setEntityKey]   = useState("groupe");

  // ── Auto-chargement depuis OneDrive dès que la session est disponible ──
  useEffect(() => {
    if (status !== "authenticated") return;
    if (Object.keys(workbooks).length > 0) return; // déjà chargé
    loadFromOneDrive();
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  async function loadFromOneDrive() {
    setLoading(true);
    const newWorkbooks = {};
    const newErrors    = {};
    for (const key of FILE_KEYS) {
      try {
        const res = await fetch(`/api/files?key=${key}`);
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          newErrors[key] = err.error || `Erreur HTTP ${res.status}`;
          continue;
        }
        const arrayBuffer = await res.arrayBuffer();
        const wb = XLSX.read(arrayBuffer, { type: "array" });
        newWorkbooks[key] = wb;
      } catch (e) {
        newErrors[key] = e.message;
      }
    }
    setWorkbooks(newWorkbooks);
    setLoadErrors(newErrors);
    setLoading(false);
  }

  // Import manuel — outil de secours réservé à l'administrateur (page Configuration,
  // accessible uniquement via la petite icône en bas de la barre latérale).
  const handleFile = useCallback((key, file) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(evt.target.result, { type: "array" });
        setWorkbooks((prev) => ({ ...prev, [key]: wb }));
        setLoadErrors((prev) => ({ ...prev, [key]: null }));
      } catch (err) {
        setLoadErrors((prev) => ({ ...prev, [key]: "Impossible de lire ce fichier : " + err.message }));
      }
    };
    reader.readAsArrayBuffer(file);
  }, []);

  const data = useMemo(
    () => ({
      erp:    workbooks.erp    ? parseERP(workbooks.erp)       : null,
      rh:     workbooks.rh     ? parseRH(workbooks.rh)         : null,
      akto:   workbooks.akto   ? parseAKTO(workbooks.akto)     : null,
      conges: workbooks.conges ? parseConges(workbooks.conges) : null,
    }),
    [workbooks]
  );

  const hasData = Object.keys(workbooks).length > 0;

  const reset = () => {
    setWorkbooks({});
    setLoadErrors({});
    loadFromOneDrive();
  };

  // ── Écran de chargement ──
  if (loading) {
    return (
      <div
        className="flex flex-col items-center justify-center h-screen gap-4"
        style={{ background: COLORS.mainBg, fontFamily: "Inter, system-ui, sans-serif" }}
      >
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: COLORS.activeBlue }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
            <path d="M3 3h7v7H3V3zm11 0h7v7h-7V3zM3 14h7v7H3v-7zm11 0h7v7h-7v-7z" />
          </svg>
        </div>
        <div className="text-xl font-bold" style={{ color: COLORS.textPrimary }}>Chargement des données…</div>
        <div className="text-sm" style={{ color: COLORS.textSecondary }}>Récupération des fichiers depuis OneDrive</div>
      </div>
    );
  }

  // ── Contenu de la page active (liste plate, sans sous-menus) ──
  let content;
  if      (page === "cockpit")      content = <CockpitPage data={data} monthIdx={monthIdx} entityKey={entityKey} loadErrors={loadErrors} />;
  else if (page === "kpis")         content = <KpisPage data={data} monthIdx={monthIdx} entityKey={entityKey} />;
  else if (page === "comptes")      content = <ComptesResultatPage data={data} entityKey={entityKey} />;
  else if (page === "operations")   content = <OperationsHub data={data} />;
  else if (page === "reporting")    content = <ReportingPage data={data} />;
  else if (page === "ecarts")       content = <EcartsPage data={data} monthIdx={monthIdx} />;
  else if (page === "previsionnel") content = <PrevisionnelPage data={data} />;
  else if (page === "config")       content = (
    <ConfigPage files={workbooks} onFile={handleFile} errors={loadErrors} onReload={loadFromOneDrive} />
  );

  return (
    <div
      className="flex"
      style={{ height: "100vh", width: "100%", fontFamily: "Inter, system-ui, -apple-system, sans-serif", background: COLORS.mainBg }}
    >
      <Sidebar page={page} setPage={setPage} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar monthIdx={monthIdx} setMonthIdx={setMonthIdx} hasData={hasData} onReset={reset} />
        <EntityBar entityKey={entityKey} setEntityKey={setEntityKey} />
        <div className="flex-1 overflow-y-auto px-8 py-7">{content}</div>
      </div>
    </div>
  );
}
