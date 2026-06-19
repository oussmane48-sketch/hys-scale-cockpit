export { default } from "next-auth/middleware";

// Toutes les pages sont protégées, sauf les routes techniques de connexion
// elles-mêmes et les fichiers statiques (_next, favicon...).
export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
