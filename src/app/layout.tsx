import type { Metadata, Viewport } from "next";
import { Inter, Newsreader, IBM_Plex_Mono } from "next/font/google";
import { SessionProvider } from "@/features/auth/context";
import { ToastProvider } from "@/components/ui/Toast";
import { ThemeProvider, THEME_INIT_SCRIPT } from "@/components/layout/Theme";
import { SessionTransitionProvider } from "@/components/layout/SessionTransition";
import { ServiceWorkerRegistrar } from "@/components/layout/ServiceWorker";
import { InitialLoad } from "@/components/layout/AppBoot";
import "./globals.css";

/* Texto de interfaz: excelente legibilidad en densidad clínica y diacríticos. */
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/**
 * Display: titulares y cifras protagonistas.
 *
 * Newsreader en lugar de un grotesco: el sistema de diseño declara dirección
 * «Modern Institutional + Data Editorial», y era la única pieza que no la
 * sostenía —un sans de titulares lee como cualquier panel de SaaS—. Una serif
 * editorial da la autoridad que se le pide a un producto clínico sin restar
 * legibilidad, porque sólo gobierna los titulares: el texto de interfaz y el
 * dato clínico siguen en Inter y en Plex Mono.
 *
 * Tiene eje óptico variable, así que el titular grande afina su contraste sin
 * cargar un archivo por tamaño, y cubre bien los diacríticos del español.
 */
const display = Newsreader({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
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
  applicationName: "CoreClinic",
  /* iOS ignora el manifiesto para la pantalla de inicio: estas claves son las
     que deciden cómo se instala y cómo se ve la barra de estado ahí. */
  appleWebApp: {
    capable: true,
    title: "CoreClinic",
    statusBarStyle: "default",
  },
  /* Safari convierte en enlaces cualquier cifra que parezca un teléfono: en
     un expediente clínico eso subraya folios, dosis y constantes vitales. */
  formatDetection: { telephone: false, date: false, address: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0c0b" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
  /* Instalada, la aplicación ocupa toda la pantalla y el contenido pasa por
     debajo de la muesca y del indicador inferior. Con `cover` esa zona queda
     a nuestro cargo, y por eso el pie de los diálogos ya reserva
     `env(safe-area-inset-bottom)`. */
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${display.variable} ${plexMono.variable} h-full antialiased`}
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
        {/* Fuera de los proveedores y el último del cuerpo: se renderiza ya
            en el HTML inicial, así que cubre el tramo en que el paquete aún
            se está descargando e hidratando. */}
        <InitialLoad />
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}
