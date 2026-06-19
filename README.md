# HYS Scale — Cockpit (Groupe HYS)

Application de pilotage (cockpit exécutif, KPIs & ratios, comptes de résultat,
suivi AKTO/RH/Congés/Stock/Facturation) construite avec Next.js 14 (App Router),
React et Tailwind CSS, sur le modèle visuel de l'application HYS Scale.

Les 4 fichiers Excel du Groupe HYS sont importés **à chaque utilisation** via
l'onglet "Configuration", et analysés **entièrement côté navigateur** (aucune
donnée n'est envoyée à un serveur, aucune base de données). C'est donc une
application 100% statique : elle peut être déployée gratuitement sur Vercel,
Netlify ou tout hébergeur de sites statiques.

## Fichiers attendus

Dans l'onglet "Configuration" de l'application, importer :

- `Groupe_HYS_ERP_Mensuelle.xlsx` (finances, RH, stock)
- `SUIVI_DOSSIERS_AKTO_HYS_CONSULTING.xlsx`
- `Groupe_HYS_Tableau_Bord_RH.xlsx`
- `Suivi_Conges_GroupeHYS.xlsx`

Si la structure de ces fichiers (noms d'onglets, libellés de lignes) change,
voir `lib/parsers.js` qui contient toute la logique de lecture — elle
recherche les lignes par libellé (insensible aux accents/majuscules), pas par
position fixe, donc elle est assez tolérante aux petites modifications de
mise en forme.

## Démarrer en local

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000

## Build de production

```bash
npm run build
npm run start
```

## Déployer sur Vercel (recommandé, gratuit)

1. Créer un dépôt Git (GitHub/GitLab/Bitbucket) et y pousser ce dossier.
2. Sur [vercel.com](https://vercel.com), cliquer "Add New… → Project" et
   importer ce dépôt. Vercel détecte automatiquement Next.js, aucune
   configuration supplémentaire n'est nécessaire.
3. Cliquer "Deploy". L'application est en ligne en ~1 minute, avec une URL du
   type `https://hys-scale-cockpit.vercel.app`.
4. Pour les mises à jour : chaque `git push` redéploie automatiquement.

Alternative sans Git : `npx vercel` depuis ce dossier (après `npm install -g
vercel` ou via `npx`), en suivant les instructions interactives.

## Structure du projet

```
app/
  layout.js        racine HTML + import des styles globaux
  page.js           point d'entrée, affiche le composant principal
  globals.css       Tailwind
components/
  App.jsx           composant racine : état, import des fichiers, routage interne
  Layout.jsx        Sidebar (navigation) + Topbar (sélecteur de mois)
  ui.jsx            composants réutilisables (Card, Gauge, Thermometre, tableaux…)
  PageCockpit.jsx       page "Cockpit Executive"
  PageKpis.jsx          page "KPIs & Ratios"
  PageComptesResultat.jsx   pages P&L Consulting / Food / Groupe
  PageOperations.jsx       Facturation / AKTO / RH / Congés / Stock
  PageReporting.jsx        synthèse CODIR
  PageEcarts.jsx            réalisé vs budget
  PagePrevisionnel.jsx      trésorerie prévisionnelle 13 semaines
  PageConfig.jsx            import des fichiers Excel
lib/
  constants.js      palette de couleurs, mois, structure de navigation
  utils.js          formatage (€, %, dates) + fonctions de lecture de tableurs
  parsers.js        parseERP / parseRH / parseAKTO / parseConges
  metrics.js        calcul du score de santé, séries mensuelles, ratios
```

## Notes importantes

- **Score de santé global** (Rentabilité / Trésorerie / Croissance / MS-CA) :
  les formules utilisées dans `lib/metrics.js` (`computeScores`) sont une
  estimation raisonnable construite pour ce projet, faute d'accès à la
  formule exacte de l'application HYS Scale originale (interface protégée
  par connexion). Elles sont clairement isolées dans une seule fonction et
  donc faciles à ajuster si besoin.
- **Budgets** : les Thermomètres et l'Analyse des écarts comparent le
  réalisé à la colonne "Budget" des feuilles `CONSULTING·P&L` /
  `FOOD·P&L` de l'ERP. Tant que ces cellules ne sont pas renseignées dans
  l'onglet PARAMÈTRES de l'ERP, les écarts afficheront 0%.
- **Pages non visibles dans les captures fournies** : Reporting, Analyse
  Ecarts, Prévisionnel et Configuration ont été stylées de façon cohérente
  avec Cockpit et KPIs & Ratios (mêmes couleurs, mêmes composants), mais leur
  disposition exacte dans l'application d'origine n'a pas pu être vérifiée.
- **Dépendance `xlsx`** : la bibliothèque SheetJS (`xlsx` sur npm) a des
  alertes de sécurité connues (prototype pollution / ReDoS) sans correctif
  officiel sur le registre npm à ce jour. Le risque est faible ici puisque
  les fichiers importés sont les vôtres, mais si une sécurisation renforcée
  est nécessaire, SheetJS recommande d'installer leur build signé depuis
  https://cdn.sheetjs.com à la place du paquet npm.
