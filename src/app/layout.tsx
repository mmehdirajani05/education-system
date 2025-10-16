import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
const inter = Inter({ subsets: ["latin"] });

function Header() {
  return (
    <header style={{ background: "#1877f2", padding: "0 0 0 0", height: 60, display: "flex", alignItems: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
      <div style={{ fontWeight: 700, color: "#fff", fontSize: 24, marginLeft: 32, letterSpacing: 1 }}>EDTECH</div>
    </header>
  );
}

export const metadata: Metadata = {
  title: "EDTECH",
  description: "EDTECH - Modern Educational Platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body className={inter.className}>
        <Header />
        {children}
      </body>
    </html>
  );
}
