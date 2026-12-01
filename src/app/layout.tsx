import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Sans, IBM_Plex_Mono } from "next/font/google";
import { SessionProvider } from "@/features/auth/context";
import { ToastProvider } from "@/components/ui/Toast";
import { ThemeProvider, THEME_INIT_SCRIPT } from "@/components/layout/Theme";
import { SessionTransitionProvider } from "@/components/layout/SessionTransition";
import "./globals.css";

/* Texto de interfaz: excelente legibilidad en densidad clínica y diacríticos. */
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/* Display: titulares y cifras protagonistas. */
const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

/* Datos clínicos: folios, expedientes, horas y constantes vitales. */
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CoreClinic · Plataforma de Gestión Hospitalaria",
    template: "%s · CoreClinic",
  },
  description:
    "CoreClinic: plataforma SaaS hospitalaria de alta especialidad para la gestión de pacientes, agenda médica, expediente clínico electrónico y consulta.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0c0b" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${instrument.variable} ${plexMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Fija el tema antes del primer pintado: sin destello al recargar. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-canvas text-text-primary font-sans">
        <ThemeProvider>
          <ToastProvider>
            {/* Por encima de SessionProvider: cerrar sesión levanta el telón
                desde dentro del propio proveedor de sesión. */}
            <SessionTransitionProvider>
              <SessionProvider>{children}</SessionProvider>
            </SessionTransitionProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
