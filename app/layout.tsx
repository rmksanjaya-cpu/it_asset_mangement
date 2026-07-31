import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "../components/layout/Sidebar";
import { Header } from "../components/layout/Header";

export const metadata: Metadata = {
  title: "Finance IT Asset Management",
  description: "Enterprise-grade IT Asset Management System tailored for Finance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <div className="app-container">
          <Sidebar />
          
          <main className="main-content">
            <Header />
            <div className="page-content" role="main">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
