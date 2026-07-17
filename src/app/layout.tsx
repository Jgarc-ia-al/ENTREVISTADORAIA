import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ERP Guatemala",
  description:
    "Sistema ERP para Guatemala: facturación (FEL/SAT), inventario, clientes y más.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
