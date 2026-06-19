import {
  LayoutGrid, BarChart3, FileText, TrendingUp, LineChart as LineChartIcon,
  Briefcase, Receipt, FileSpreadsheet, Wallet, CheckCircle2, Users, Calendar,
  Package, Settings,
} from "lucide-react";


export const MONTHS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sept", "Oct", "Nov", "Déc"];
export const MONTHS_FULL = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

export const COLORS = {
  sidebarBg: "#0c1324",
  sidebarBg2: "#0a0f1d",
  sidebarBorder: "#1b2740",
  sidebarText: "#8b97ad",
  sidebarTextDim: "#5b6780",
  activeBlue: "#2563eb",
  mainBg: "#f6f7fb",
  cardBg: "#ffffff",
  cardBorder: "#e8eaf0",
  textPrimary: "#0f172a",
  textSecondary: "#64748b",
  consulting: "#7c3aed",
  food: "#16a34a",
  com: "#f97316",
  red: "#ef4444",
  redBg: "#fee2e2",
  redText: "#dc2626",
  orange: "#f59e0b",
  orangeBg: "#fef3c7",
  orangeText: "#b45309",
  green: "#22c55e",
  greenBg: "#dcfce7",
  greenText: "#15803d",
  blue: "#2563eb",
  blueBg: "#dbeafe",
  blueText: "#1d4ed8",
  gray: "#cbd5e1",
};

// Liste plate : un seul niveau, pas de sous-menus à dérouler.
export const NAV = [
  { key: "cockpit",      label: "Cockpit",             icon: LayoutGrid },
  { key: "kpis",         label: "KPIs & Ratios",        icon: BarChart3 },
  { key: "comptes",      label: "Comptes de résultat",  icon: FileSpreadsheet },
  { key: "operations",   label: "Opérations",           icon: Briefcase },
  { key: "reporting",    label: "Reporting",            icon: FileText },
  { key: "ecarts",       label: "Analyse Ecarts",       icon: TrendingUp },
  { key: "previsionnel", label: "Prévisionnel",         icon: LineChartIcon },
];

