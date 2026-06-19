import AzureADProvider from "next-auth/providers/azure-ad";

// Scopes : "openid profile email" suffisent pour la connexion (Phase 1).
// "Files.Read.All Sites.Read.All offline_access" sont déjà demandés ici pour
// préparer la Phase 2 (lecture automatique des fichiers depuis OneDrive/SharePoint) :
// une fois l'admin consent donné côté Microsoft, aucune reconnexion supplémentaire
// ne sera nécessaire — le jeton d'accès aura déjà les bons droits.
const GRAPH_SCOPES =
  "openid profile email offline_access User.Read Files.Read.All Sites.Read.All";

export const authOptions = {
  providers: [
    AzureADProvider({
      clientId: process.env.AZURE_AD_CLIENT_ID,
      clientSecret: process.env.AZURE_AD_CLIENT_SECRET,
      tenantId: process.env.AZURE_AD_TENANT_ID,
      authorization: { params: { scope: GRAPH_SCOPES } },
    }),
  ],
  callbacks: {
    // On conserve le jeton d'accès Microsoft dans la session côté serveur,
    // pour pouvoir l'utiliser plus tard à appeler Microsoft Graph (Phase 2).
    async jwt({ token, account }) {
      if (account) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.expiresAt = account.expires_at;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      return session;
    },
  },
  session: { strategy: "jwt" },
  pages: {
    // On garde la page de connexion par défaut de NextAuth pour l'instant
    // (bouton "Se connecter avec Microsoft"). On pourra la personnaliser
    // plus tard pour reprendre l'habillage visuel du cockpit.
  },
};
