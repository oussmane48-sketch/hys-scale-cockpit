import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// ── Emplacement unique et connu des 4 fichiers (OneDrive de Yannick, dossier
// partagé en lecture avec l'équipe). Modifiable via variables d'environnement
// Vercel sans avoir à toucher au code si jamais l'emplacement change.
const OWNER_UPN   = process.env.ONEDRIVE_OWNER_UPN   || "yannickhassan@groupehys.onmicrosoft.com";
const FOLDER_PATH = process.env.ONEDRIVE_FOLDER_PATH || "Documents/GROUPE_HYS/PILOTAGE_GROUPE";

// Mot-clé distinctif à retrouver dans le nom de fichier pour chaque clé interne
const NAME_MATCH = {
  erp:    "groupe_hys_erp_mensuelle",
  akto:   "suivi_dossiers_akto_hys_consulting",
  rh:     "groupe_hys_tableau_bord_rh",
  conges: "suivi_conges_groupehys",
};

function graphHeaders(accessToken) {
  return { Authorization: `Bearer ${accessToken}` };
}

async function listFolder(accessToken) {
  const url = `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(OWNER_UPN)}/drive/root:/${FOLDER_PATH}:/children?$select=id,name`;
  const res = await fetch(url, { headers: graphHeaders(accessToken) });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      res.status === 403 || res.status === 401
        ? "Accès refusé au dossier OneDrive. Le dossier PILOTAGE_GROUPE doit être partagé en lecture avec votre compte."
        : `Dossier OneDrive introuvable (${res.status}). ${body?.error?.message || ""}`
    );
  }
  const data = await res.json();
  return data.value || [];
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const key = searchParams.get("key");

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return Response.json({ error: "Non authentifié" }, { status: 401 });
  }

  const matchTerm = NAME_MATCH[key];
  if (!matchTerm) {
    return Response.json({ error: "Clé de fichier inconnue" }, { status: 400 });
  }

  let items;
  try {
    items = await listFolder(session.accessToken);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 502 });
  }

  const found = items.find(
    (f) => f.name.toLowerCase().endsWith(".xlsx") && f.name.toLowerCase().replace(/[^a-z0-9]/g, "_").includes(matchTerm)
  );

  if (!found) {
    return Response.json(
      { error: `Fichier "${matchTerm}" introuvable dans le dossier PILOTAGE_GROUPE.` },
      { status: 404 }
    );
  }

  try {
    const contentUrl = `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(OWNER_UPN)}/drive/items/${found.id}/content`;
    const contentRes = await fetch(contentUrl, { headers: graphHeaders(session.accessToken) });

    if (!contentRes.ok) {
      return Response.json({ error: `Erreur de téléchargement (${contentRes.status})` }, { status: 502 });
    }

    const buffer = await contentRes.arrayBuffer();
    return new Response(buffer, {
      headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
    });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
