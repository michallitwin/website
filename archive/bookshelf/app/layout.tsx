import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { loadContent } from "@/lib/content";
import { C } from "@/lib/pixel/palette";
import "./globals.css";

export function generateMetadata(): Metadata {
  const { site } = loadContent().content;
  return { title: site.title, description: site.description };
}

export const viewport: Viewport = { themeColor: C.wall };

export default function RootLayout({ children }: { children: ReactNode }) {
  const colors = { "--wall": C.wall, "--paper": C.paper, "--ink": C.ink } as CSSProperties;
  return (
    <html lang="en" style={colors}>
      <body>{children}</body>
    </html>
  );
}
