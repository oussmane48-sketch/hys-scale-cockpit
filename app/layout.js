import "./globals.css";
import AuthProvider from "@/components/AuthProvider";

export const metadata = {
  title: "HYS Scale — Cockpit",
  description: "Cockpit de pilotage Groupe HYS",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
