import { MONTHS, COLORS } from "./constants";
import { sum, clamp, lastNonZeroIdx } from "./utils";

export function currentMonthIndex(data) {
  if (!data || !data.erp) return 0;
  const idx = lastNonZeroIdx(data.erp.consulting.ca.months.map((v, i) => v + (data.erp.food.ca.months[i] || 0)));
  return idx >= 0 ? idx : 0;
}

export function buildGroupSeries(erp) {
  return MONTHS.map((_, i) => ({
    label: MONTHS[i],
    caConsulting: erp.consulting.ca.months[i] || 0,
    caFood: erp.food.ca.months[i] || 0,
    caGroupe: (erp.consulting.ca.months[i] || 0) + (erp.food.ca.months[i] || 0),
    chargesConsulting: (erp.consulting.achatsExt.months[i] || 0) + (erp.consulting.masseSalariale.months[i] || 0),
    chargesFood: (erp.food.achatsExt.months[i] || 0) + (erp.food.masseSalariale.months[i] || 0),
    ebeConsulting: erp.consulting.ebe.months[i] || 0,
    ebeFood: erp.food.ebe.months[i] || 0,
    ebeGroupe: (erp.consulting.ebe.months[i] || 0) + (erp.food.ebe.months[i] || 0),
    masseSalariale: (erp.consulting.masseSalariale.months[i] || 0) + (erp.food.masseSalariale.months[i] || 0),
    tresorerieCumulee: erp.tresorerie.cumulee.months[i] || 0,
    resultatNet: (erp.consulting.resultatNet.months[i] || 0) + (erp.food.resultatNet.months[i] || 0),
  }));
}

// entityKey : "groupe" | "consulting" | "food" | "com"
export function computeScores(data, monthIdx, entityKey = "groupe") {
  if (!data || !data.erp) return null;
  const erp = data.erp;
  const series = buildGroupSeries(erp);
  const m = series[monthIdx] || series[0];

  // Sélectionner les tableaux mensuels selon l'entité
  let caArr, ebeArr, msArr, chargesArr;
  if (entityKey === "consulting") {
    caArr      = erp.consulting.ca.months;
    ebeArr     = erp.consulting.ebe.months;
    msArr      = erp.consulting.masseSalariale.months;
    chargesArr = erp.consulting.achatsExt.months.map((v, i) => v + erp.consulting.masseSalariale.months[i]);
  } else if (entityKey === "food") {
    caArr      = erp.food.ca.months;
    ebeArr     = erp.food.ebe.months;
    msArr      = erp.food.masseSalariale.months;
    chargesArr = erp.food.achatsExt.months.map((v, i) => v + erp.food.masseSalariale.months[i]);
  } else {
    // groupe (consolide consulting + food)
    caArr      = erp.consulting.ca.months.map((v, i) => v + (erp.food.ca.months[i] || 0));
    ebeArr     = erp.consulting.ebe.months.map((v, i) => v + (erp.food.ebe.months[i] || 0));
    msArr      = erp.consulting.masseSalariale.months.map((v, i) => v + (erp.food.masseSalariale.months[i] || 0));
    chargesArr = caArr.map((_, i) =>
      erp.consulting.achatsExt.months[i] + erp.consulting.masseSalariale.months[i] +
      erp.food.achatsExt.months[i] + erp.food.masseSalariale.months[i]
    );
  }

  const caGroupe      = caArr[monthIdx] || 0;
  const ebeGroupe     = ebeArr[monthIdx] || 0;
  const masseSalariale = msArr[monthIdx] || 0;
  const chargesGroupe = chargesArr[monthIdx] || 0;
  const prevCa        = monthIdx > 0 ? caArr[monthIdx - 1] : 0;

  const tauxEbe   = caGroupe ? ebeGroupe / caGroupe : 0;
  const scoreRenta = clamp((tauxEbe / 0.15) * 20, 0, 20);

  // Trésorerie toujours au niveau groupe (la tréso est partagée)
  const chargeJour    = chargesGroupe ? chargesGroupe / 30 : 0;
  const joursCouverts = chargeJour ? m.tresorerieCumulee / chargeJour : 0;
  const scoreTreso    = m.tresorerieCumulee <= 0 ? 0 : clamp((joursCouverts / 30) * 20, 0, 20);

  const croissance     = prevCa ? (caGroupe - prevCa) / prevCa : 0;
  const scoreCroissance = monthIdx > 0 ? clamp(10 + (croissance / 0.05) * 10, 0, 20) : 10;

  const ratioMsCa  = caGroupe ? masseSalariale / caGroupe : 0;
  const scoreMsCa  = caGroupe ? clamp((20 * (0.55 - ratioMsCa)) / (0.55 - 0.25), 0, 20) : 10;

  const total = scoreRenta + scoreTreso + scoreCroissance + scoreMsCa;
  const pct   = (total / 80) * 100;
  let label = "ROUGE", color = COLORS.red;
  if (pct >= 70) { label = "VERT";   color = COLORS.green;  }
  else if (pct >= 40) { label = "ORANGE"; color = COLORS.orange; }

  return {
    scoreRenta, scoreTreso, scoreCroissance, scoreMsCa, total, pct, label, color,
    tauxEbe, joursCouverts, croissance, ratioMsCa, caGroupe, chargesGroupe, ebeGroupe,
    month: m,
  };
}

export function ytdSum(monthsArr, upToIdx) {
  return sum(monthsArr.slice(0, upToIdx + 1));
}
