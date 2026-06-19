import {
  norm, excelSerialToDate, fmtDate, compactRow, getArr, findRowIdx,
  findRowAnywhere, valuesAfterLabel, rowByLabel, monthlyRow, sheetToObjects,
  weeklyRow, weeklyRowRaw, sum, lastNonZeroIdx,
} from "./utils";


export function parseERP(wb) {
  if (!wb) return null;
  const consultingArr = getArr(wb, "CONSULTING·P&L");
  const foodArr = getArr(wb, "FOOD·P&L");
  const tresoArr = getArr(wb, "TRÉSORERIE");
  const tresoPrevArr = getArr(wb, "TRESORERIE_PREV");
  const factGroupeArr = getArr(wb, "FACTURATION GROUPE");
  const factConsultingArr = getArr(wb, "FACTURATION HYS CONSULTING");
  const factFoodArr = getArr(wb, "FACTURATION HYS FOOD");
  const factComArr = getArr(wb, "FACTURATION HYS COM");
  const effectifArr = getArr(wb, "EFFECTIF_RH");
  const stockArr = getArr(wb, "STOCK FOOD");
  const reportingArr = getArr(wb, "📋 REPORTING CODIR");

  const consulting = {
    ca: monthlyRow(consultingArr, "PRODUCTION TOTALE"),
    achatsExt: monthlyRow(consultingArr, "TOTAL ACHATS"),
    masseSalariale: monthlyRow(consultingArr, "MASSE SALARIALE TOTALE"),
    margeBrute: monthlyRow(consultingArr, "Marge brute"),
    tauxMargeBrute: monthlyRow(consultingArr, "Taux de marge brute"),
    va: monthlyRow(consultingArr, "Valeur Ajoutée"),
    ebe: monthlyRow(consultingArr, "EXCEDENT BRUT") ,
    tauxEbe: monthlyRow(consultingArr, "Taux d'EBE"),
    resultatNet: monthlyRow(consultingArr, "RESULTAT NET"),
    tauxResultatNet: monthlyRow(consultingArr, "Taux de resultat net"),
    seuilRentabilite: monthlyRow(consultingArr, "SEUIL DE RENTABILITE"),
    caf: monthlyRow(consultingArr, "CAF ("),
    detailCharges: [
      monthlyRow(consultingArr, "Formateurs ext"),
      monthlyRow(consultingArr, "Loyers"),
      monthlyRow(consultingArr, "Frais de déplacement"),
      monthlyRow(consultingArr, "Logiciels"),
      monthlyRow(consultingArr, "Communication"),
      monthlyRow(consultingArr, "Maintenance"),
      monthlyRow(consultingArr, "Achats & fournitures"),
    ],
  };

  const food = {
    ca: monthlyRow(foodArr, "CA total caisse"),
    achatsExt: monthlyRow(foodArr, "TOTAL ACHATS"),
    masseSalariale: monthlyRow(foodArr, "MASSE SALARIALE TOTALE"),
    margeBrute: monthlyRow(foodArr, "Marge sur matieres") ,
    tauxMargeBrute: monthlyRow(foodArr, "Taux de marge matiere"),
    va: monthlyRow(foodArr, "Marge sur matieres"),
    ebe: monthlyRow(foodArr, "EXCEDENT BRUT"),
    tauxEbe: monthlyRow(foodArr, "Taux d'EBE"),
    resultatNet: monthlyRow(foodArr, "RESULTAT NET"),
    tauxResultatNet: monthlyRow(foodArr, "Taux de resultat net"),
    seuilRentabilite: monthlyRow(foodArr, "SEUIL DE RENTABILITE"),
    caf: monthlyRow(foodArr, "CAF ("),
  };
  // FOOD·P&L doesn't have a dedicated "Taux de résultat net" row (RN = EBE here) — derive it
  if (!sum(food.tauxResultatNet.months) && sum(food.ca.months)) {
    food.tauxResultatNet = { label: "Taux de résultat net (%)", months: food.resultatNet.months.map((v, i) => food.ca.months[i] ? v / food.ca.months[i] : 0), total: food.ca.total ? food.resultatNet.total / food.ca.total : 0, budget: 0 };
  }

  const tresorerie = {
    encaissements: monthlyRow(tresoArr, "TOTAL ENCAISSEMENTS"),
    decaissements: monthlyRow(tresoArr, "TOTAL DÉCAISSEMENTS"),
    soldeNet: monthlyRow(tresoArr, "SOLDE NET DU MOIS"),
    cumulee: monthlyRow(tresoArr, "TRÉSORERIE CUMULÉE"),
    alertesRow: valuesAfterLabel(tresoArr, "Alerte trésorerie", 0).slice(1),
  };

  const tpWeeksRaw = weeklyRowRaw(tresoPrevArr, "Flux hebdomadaire");
  const tresoPrev = {
    weeks: tpWeeksRaw.map(serial => fmtDate(serial)),
    depart: (() => { const r = rowByLabel(tresoPrevArr, "Trésorerie de départ"); return r ? Number(compactRow(r)[compactRow(r).length - 1]) || 0 : 0; })(),
    encaissements: weeklyRow(tresoPrevArr, "Total encaissements"),
    decaissements: weeklyRow(tresoPrevArr, "Total décaissements"),
    soldeFin: weeklyRow(tresoPrevArr, "SOLDE FIN DE SEMAINE"),
    detailEncaissements: [weeklyRow(tresoPrevArr, "AKTO / OPCO attendus"), weeklyRow(tresoPrevArr, "Recettes Food")],
    detailDecaissements: [weeklyRow(tresoPrevArr, "Salaires nets"), weeklyRow(tresoPrevArr, "Charges sociales"), weeklyRow(tresoPrevArr, "Loyers & charges"), weeklyRow(tresoPrevArr, "Achats matières"), weeklyRow(tresoPrevArr, "Autres charges")],
    alerte: weeklyRowRaw(tresoPrevArr, "Alerte seuil"),
  };

  function parseFacturationEntite(arr) {
    const row = arr.find(r => r && r.some(c => typeof c === "string" && norm(c).includes("totalfactures")));
    let totals = { total: 0, paye: 0, restant: 0, retard: 0, echeance7: 0 };
    if (row) {
      const c = compactRow(row);
      totals = { total: Number(c[1]) || 0, paye: Number(c[3]) || 0, restant: Number(c[5]) || 0, retard: Number(c[7]) || 0, echeance7: Number(c[9]) || 0 };
    }
    const factures = sheetToObjects(arr, "Date facture").filter(f => f["Fournisseur"]);
    return { totals, factures };
  }

  const facturation = {
    groupe: (() => {
      const headerIdx = findRowAnywhere(factGroupeArr, "Total factures");
      const rows = [];
      if (headerIdx >= 0) {
        for (let i = headerIdx + 1; i < headerIdx + 5; i++) {
          const c = compactRow(factGroupeArr[i]);
          if (c.length >= 6 && typeof c[0] === "string") rows.push({ entite: c[0], total: Number(c[1]) || 0, paye: Number(c[2]) || 0, restant: Number(c[3]) || 0, retard: Number(c[4]) || 0, echeance7: Number(c[5]) || 0 });
        }
      }
      return rows;
    })(),
    consulting: parseFacturationEntite(factConsultingArr),
    food: parseFacturationEntite(factFoodArr),
    com: parseFacturationEntite(factComArr),
  };

  const effectifs = sheetToObjects(effectifArr, "Nom Prénom").filter(e => e["Nom Prénom"]);

  const stockHeaderIdx = findRowAnywhere(stockArr, "Catégorie");
  let stock = [];
  if (stockHeaderIdx >= 0) {
    const headers = stockArr[stockHeaderIdx];
    for (let i = stockHeaderIdx + 2; i < stockArr.length; i++) {
      const r = stockArr[i];
      if (!r || !r[0]) continue;
      const weekVals = r.slice(4).map(v => Number(v) || 0).filter(v => v > 0);
      const lastQty = weekVals.length ? weekVals[weekVals.length - 1] : 0;
      stock.push({ article: r[0], categorie: r[1], unite: r[2], pu: Number(r[3]) || 0, derniereQte: lastQty, valeur: lastQty * (Number(r[3]) || 0) });
    }
  }

  // Reporting CODIR — structured key/value blocks
  const reportingBlocks = {
    finance: [],
    rh: [],
    actions: [],
    echeances: [],
  };
  let section = null;
  for (const r of reportingArr) {
    if (!r) continue;
    const first = r.find(c => c !== null && c !== "");
    if (first === undefined) continue;
    const txt = String(first);
    if (txt.includes("SYNTHÈSE FINANCIÈRE")) { section = "finance"; continue; }
    if (txt.includes("RH —")) { section = "rh"; continue; }
    if (txt.includes("ACTIONS PRIORITAIRES")) { section = "actions"; continue; }
    if (txt.includes("PROCHAINES ÉCHÉANCES")) { section = "echeances"; continue; }
    if (txt.includes("COMMENTAIRES")) { section = null; continue; }
    if (section) {
      const c = compactRow(r);
      if (c.length >= 2) reportingBlocks[section].push(c);
    }
  }

  return { consulting, food, tresorerie, tresoPrev, facturation, effectifs, stock, reportingBlocks };
}

export function parseRH(wb) {
  if (!wb) return null;
  const dashArr = getArr(wb, "DASHBOARD");
  const effArr = getArr(wb, "EFFECTIFS");
  const contratsArr = getArr(wb, "CONTRATS_ECHEANCES");
  const congesArr = getArr(wb, "CONGES_ABSENCES");
  const compArr = getArr(wb, "COMPETENCES");
  const planArr = getArr(wb, "PLAN_FORMATION");
  const entArr = getArr(wb, "ENTRETIENS_ANNUELS");
  const budgetArr = getArr(wb, "BUDGET_FORMATION");

  const kEffectifs = valuesAfterLabel(dashArr, "Effectif total Groupe");
  const kAlertes = valuesAfterLabel(dashArr, "Periodes d'essai") || valuesAfterLabel(dashArr, "Périodes d'essai");
  const kFormation = valuesAfterLabel(dashArr, "Actions de formation planifiees") || valuesAfterLabel(dashArr, "Actions de formation planifiées");
  const kEntretiens = valuesAfterLabel(dashArr, "Entretiens realises") || valuesAfterLabel(dashArr, "Entretiens réalisés");
  const kConges = valuesAfterLabel(dashArr, "Solde total restant Groupe");

  const kpis = {
    effectifTotal: Number(kEffectifs[0]) || 0,
    effectifConsulting: Number(kEffectifs[1]) || 0,
    effectifFood: Number(kEffectifs[2]) || 0,
    cdi: Number(kEffectifs[3]) || 0,
    cdd: Number(kEffectifs[4]) || 0,
    apprentis: Number(kEffectifs[5]) || 0,
    alertePE: Number(kAlertes[0]) || 0,
    alerteCDD: Number(kAlertes[1]) || 0,
    alerteVisites: Number(kAlertes[2]) || 0,
    formationPlanifiees: Number(kFormation[0]) || 0,
    formationRealisees: Number(kFormation[1]) || 0,
    formationEnCours: Number(kFormation[2]) || 0,
    formationAPlanifier: Number(kFormation[3]) || 0,
    budgetEngage: Number(kFormation[4]) || 0,
    budgetTotal: Number(kFormation[5]) || 0,
    entretiensRealises: Number(kEntretiens[0]) || 0,
    entretiensAPlanifier: Number(kEntretiens[1]) || 0,
    entretiensRetard: Number(kEntretiens[2]) || 0,
    congesSoldeGroupe: Number(kConges[0]) || 0,
    congesAlertes: Number(kConges[1]) || 0,
    congesSansPose: Number(kConges[2]) || 0,
  };

  const effectifs = sheetToObjects(effArr, "Telephone").filter(e => e["Nom"]);
  const contrats = sheetToObjects(contratsArr, "Nom Prenom").filter(e => e["Nom Prenom"]);
  const congesAbsences = sheetToObjects(congesArr, "Nom Prenom").filter(e => e["Nom Prenom"]);
  const competences = sheetToObjects(compArr, "Nom").filter(e => Object.keys(e).length > 1);
  const planFormation = sheetToObjects(planArr, "Nom Prenom").filter(e => e["Nom Prenom"]);
  const entretiens = sheetToObjects(entArr, "Nom Prenom").filter(e => e["Nom Prenom"]);

  return { kpis, effectifs, contrats, congesAbsences, competences, planFormation, entretiens };
}

export function parseAKTO(wb) {
  if (!wb) return null;
  const dashArr = getArr(wb, "📊 Tableau de bord");
  const synthArr = getArr(wb, "👥 Synthèse dossiers");
  const budgetArr = getArr(wb, "📈 Budget prévisionnel");
  const alertesArr = getArr(wb, "🚨 Alertes");

  const kTop = valuesAfterLabel(dashArr, "TOTAL ATTENDU");
  const kCount = valuesAfterLabel(dashArr, "DOSSIERS SANS PAIEMENT");

  const kpis = {
    totalAttendu: Number(kTop[0]) || 0,
    totalEncaisse: Number(kTop[1]) || 0,
    resteAPercevoir: Number(kTop[2]) || 0,
    tauxRecouvrement: Number(kTop[3]) || 0,
    sansPaiement: Number(kCount[0]) || 0,
    enCours: Number(kCount[1]) || 0,
    soldes: Number(kCount[2]) || 0,
    retardsCritiques: Number(kCount[3]) || 0,
  };

  const promoHeaderIdx = findRowAnywhere(dashArr, "Nb dossiers");
  const parPromotion = [];
  if (promoHeaderIdx >= 0) {
    for (let i = promoHeaderIdx + 1; i < dashArr.length; i++) {
      const c = compactRow(dashArr[i]);
      if (c.length < 5 || typeof c[0] !== "string") break;
      parPromotion.push({ promotion: c[0], nbDossiers: c[1], attendu: c[2], encaisse: c[3], reste: c[4], taux: c[5] });
    }
  }

  const dossiers = sheetToObjects(synthArr, "N° Dossier").filter(d => d["N° Dossier"]);

  const sessionHeaderIdx = findRowAnywhere(budgetArr, "Nb dossiers");
  const sessions = [];
  if (sessionHeaderIdx >= 0) {
    for (let i = sessionHeaderIdx + 1; i < budgetArr.length; i++) {
      const r = budgetArr[i];
      if (!r || !r[0]) break;
      if (norm(r[0]).includes("totalgeneral")) { sessions.push({ session: "TOTAL GÉNÉRAL", nbDossiers: r[1], prevu: r[2], encaisse: r[3], reste: r[4], taux: r[5], isTotal: true }); break; }
      sessions.push({ session: r[0], nbDossiers: r[1], prevu: r[2], encaisse: r[3], reste: r[4], taux: r[5] });
    }
  }

  const alertes = sheetToObjects(alertesArr, "Priorité").filter(a => a["N° Dossier"]);

  return { kpis, parPromotion, dossiers, sessions, alertes };
}

export function parseConges(wb) {
  if (!wb) return null;
  const soldesArr = getArr(wb, "SOLDES");
  const statsArr = getArr(wb, "STATS");

  const soldes = sheetToObjects(soldesArr, "Date d'entrée").filter(s => s["Salarié"]);

  const totalRow = soldesArr.find(r => r && r[0] && norm(r[0]).includes("totalgroupe"));
  const totals = totalRow ? {
    reliquatInitial: Number(totalRow[4]) || 0,
    poseN1: Number(totalRow[5]) || 0,
    reliquatRestant: Number(totalRow[6]) || 0,
    acquisN: Number(totalRow[7]) || 0,
    poseN: Number(totalRow[8]) || 0,
    soldeNRestant: Number(totalRow[9]) || 0,
    soldeTotal: Number(totalRow[10]) || 0,
    projete: Number(totalRow[11]) || 0,
  } : null;

  const moisHeaderIdx = findRowAnywhere(statsArr, "Société");
  const parMois = [];
  let moisLabels = [];
  if (moisHeaderIdx >= 0) {
    const header = statsArr[moisHeaderIdx];
    moisLabels = header.slice(1, 13).map(serial => {
      const d = excelSerialToDate(serial);
      return d ? d.toLocaleDateString("fr-FR", { month: "short", year: "2-digit" }) : "";
    });
    for (let i = moisHeaderIdx + 1; i < moisHeaderIdx + 4; i++) {
      const r = statsArr[i];
      if (!r || !r[0]) break;
      parMois.push({ label: r[0], values: r.slice(1, 13).map(v => Number(v) || 0), total: Number(r[13]) || 0 });
    }
  }

  const indicHeaderIdx = findRowAnywhere(statsArr, "Mois le plus chargé");
  const indicateurs = {};
  if (indicHeaderIdx >= 0) {
    for (let i = indicHeaderIdx; i < statsArr.length; i++) {
      const r = statsArr[i];
      if (!r) continue;
      const labelCell = r.find((c, idx) => idx >= 4 && typeof c === "string" && c.trim());
      if (labelCell) {
        const c = compactRow(r.slice(4));
        indicateurs[labelCell] = c[c.length - 1];
      }
    }
  }

  return { soldes, totals, parMois, moisLabels, indicateurs };
}
