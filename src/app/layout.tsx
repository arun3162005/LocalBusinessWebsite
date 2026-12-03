import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Roast & Crumb | Chai • Kaapi • Bakery — Indiranagar, Bengaluru",
  description:
    "Authentic Indian neighborhood cafe and bakery on 12th Main, Indiranagar. Brass-pot filter kaapi, kadak masala chai, Mumbai snacks & eggless bakes. Reserve a table or order on WhatsApp.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-cream-100 text-espresso-900 font-sans antialiased selection:bg-terracotta-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
