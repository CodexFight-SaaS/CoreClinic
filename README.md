<div align="center">
  <img src="./public/coreclinic-logo.svg" alt="CoreClinic · Plataforma de Gestión Hospitalaria" width="320" />

  <p>
    <strong>Plataforma SaaS B2B de Gestión Hospitalaria y Expediente Clínico Electrónico de Alta Especialidad</strong>
  </p>

  <p>
    Desarrollado por <a href="#ingeniería-y-créditos"><strong>CodexFight</strong></a> · Localizado en <strong>Español de México</strong> · Cumplimiento <strong>WCAG 2.2 Nivel AA</strong>
  </p>
</div>

---

## Descripción general

**CoreClinic** es una plataforma SaaS hospitalaria diseñada para clínicas privadas y centros médicos de alta especialidad. Cubre el flujo operativo completo desde que el paciente ingresa en recepción hasta la firma y resguardo de la nota médica:

1. **Admisión y Recepción (`/recepcion`):** Búsqueda instantánea por nombre, expediente, CURP o teléfono; control de llegadas en mostrador y confirmaciones telefónicas.
2. **Agenda Médica y Riel Horario (`/agenda`, `/citas`):** Línea de tiempo proporcional a la duración real de cada consulta, marcador de hora actual en vivo, vista semanal y validación automática de traslapes por médico y consultorio.
3. **Directorio y Expediente Clínico Electrónico (`/pacientes`, `/pacientes/[id]`):** Jerarquía visual de **3 segundos** con visibilidad inmediata de alergias, grupo sanguíneo, CURP, contacto de emergencia, antecedentes clínicos unificados, historial de consultas, resultados de estudios, metas terapéuticas y resguardo documental.
4. **Estación de Consulta y CIE-10 (`/consultas`, `/consultas/nueva`):** Autoguardado continuo en segundo plano, somatometría con cálculo de IMC en vivo y resaltado exclusivo de signos vitales fuera de rango, catálogo CIE-10 y prescripción acelerada con esquemas rápidos de posología y soporte por teclado (`Enter`).
5. **Órdenes Clínicas (`/ordenes`):** Seguimiento operativo de estudios de laboratorio, imagenología e interconsultas con transición de estados auditada.
6. **Configuración Institucional (`/configuracion-inicial`):** Alta guiada de sede, servicios clínicos, consultorios y personal autorizado.

> **Arquitectura demostrativa sin backend externo:** Toda la operación (pacientes, citas, consultas, órdenes, auditoría, sesión y preferencias de interfaz) persiste localmente en `LocalStorage` con sincronización reactiva entre pestañas (`useSyncExternalStore`). Los servicios en `src/features/*/services` exponen contratos asíncronos listos para conectarse a una API REST o GraphQL en producción.

---

## Stack tecnológico

| Capa | Tecnología |
| :--- | :--- |
| **Framework** | Next.js `16.4.6` (App Router, Turbopack, Cache Components & Partial Prefetching) |
| **UI & Estado** | React `19.3.0` + TypeScript `5` (`useSyncExternalStore`, cero dependencias pesadas de estado) |
| **Estilos y Temas** | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`) + variables CSS semánticas |
| **Iconografía** | Catálogo clínico **Icons8** (`fluency-systems-regular` 96px Retina) vía motor CSS `mask` + `currentColor` |
| **Tipografía** | `Instrument Sans` (titulares) · `Inter` (interfaz clínica) · `IBM Plex Mono` (`tabular-nums` en cifras y folios) |

---

## Instalación y ejecución

### Desarrollo

```bash
npm install
npm run dev
```

### Compilación y servidor de producción

> **Nota importante:** El proyecto utiliza `@tailwindcss/turbopack`, por lo que la compilación de producción se ejecuta con Turbopack (`next build --turbopack`).

```bash
npm run lint
npm run build
npm run start
```

La aplicación estará disponible en **`http://localhost:3000`** (redirige automáticamente a `/login`).

---

## Perfiles de acceso (Demostración)

La pantalla de inicio de sesión incluye selección rápida por perfil operativo. La contraseña para cualquiera de las cuentas de demostración es **`demo2026`**:

| Perfil | Correo electrónico | Vista principal | Alcance operativo |
| :--- | :--- | :--- | :--- |
| **Médico especialista** | `dra.alarcon@hospitalmetropolitano.com` | `/medico` | Tablero *Mi día*, línea de tiempo, consulta CIE-10, expediente y órdenes |
| **Recepción** | `recepcion@hospitalmetropolitano.com` | `/recepcion` | Búsqueda en mostrador, registro de llegadas, confirmaciones y citas |
| **Administración** | `admin@hospitalmetropolitano.com` | `/configuracion-inicial` | Configuración de sede, catálogo de servicios, consultorios y personal |

También es posible alternar de perfil en cualquier momento sin cerrar sesión desde el menú de usuario en la barra superior derecha, abrir la ficha **«Mi perfil»** desde la tarjeta de sesión del menú lateral o el mismo menú, revisar la bandeja de **avisos clínicos** desde la campana del encabezado, configurar la **sede y los consultorios** en una modal superpuesta —sin abandonar la pantalla en curso— desde el menú lateral o el menú de usuario, o abrir la ventana institucional **«Acerca de CoreClinic · CodexFight»** desde el menú lateral o el encabezado.

---

## Sistema de Diseño Clínico (*Impeccable HealthTech*)

El sistema visual está diseñado para reducir la fatiga cognitiva en turnos hospitalarios prolongados, tomando como referentes de precisión y serenidad a **Linear**, **Stripe**, **Apple Health** y **One Medical**:

- **Doble Tema Nativo (Claro y Oscuro) sin parpadeos (FOUC):**
  - **Modo Claro (*Alabaster & Clinical Sage*):** Lienzo cálido `#FAFAFA`, hojas de datos en `#FFFFFF`, navegación lateral en pizarra tenue `#F8FAFC`, bordes arquitectónicos de `1px` en `#E2E8F0` y acento institucional en verde salvia clínico profundo `#1B4332`.
  - **Modo Oscuro (*Anodized Obsidian & Mineral Jade*):** Cabina de obsidiana mate `#0A0C0B`, tarjetas en grafito `#111413` con bisel especular superior y acento luminoso en jade mineral `#4CC39A` (contraste verificado `≥ 7.5:1`).
  - Sincronización nativa con `<meta name="color-scheme">`, `prefers-color-scheme` y transición fluida entre esquemas mediante **View Transitions API** (`document.startViewTransition`).
- **Semántica clínica estricta (`src/lib/theme.ts`):** Los colores de alerta (`critical` rojo, `caution` ámbar, `stable` verde) se reservan exclusivamente para alergias, signos vitales alterados, esperas activas y prioridades urgentes; los estados rutinarios mantienen neutralidad cromática.
- **Física y animaciones estilo Apple (HIG / SwiftUI):**
  - Curvas `--ease-apple-fluid` (`cubic-bezier(0.32, 0.72, 0, 1)`) para modales, menús con vibrancia (`backdrop-blur-xl`) y entradas de pantalla.
  - Resorte físico amortiguado `--ease-apple-spring` (`linear(...)`) aplicado a las pastillas activas deslizantes (`.apple-pill-glide`) en navegación lateral, pestañas, controles segmentados y selector de tema, además de respuesta táctil `.apple-press`.
  - Respeto estricto a `@media (prefers-reduced-motion: reduce)` conservando transiciones suaves de color/opacidad sin desplazamientos bruscos.
- **Motor de Iconografía CSS (`src/components/ui/Icons/index.tsx`):** Renderiza 73 iconos verificados de **Icons8** mediante máscara CSS (`mask` + `background-color: currentColor` + `forced-color-adjust: none`), garantizando nitidez Retina y compatibilidad con modos de alto contraste.

---

## Estructura del proyecto

```text
Hospitales/
├── public/
│   └── coreclinic-logo.svg          # Logotipo horizontal vectorial de CoreClinic
├── src/
│   ├── app/
│   │   ├── (auth)/                  # Acceso, registro institucional y recuperación
│   │   ├── (dashboard)/             # Vistas operativas protegidas (médico, recepción, agenda, pacientes, consultas, órdenes)
│   │   ├── (platform)/              # Asistente de configuración institucional
│   │   ├── globals.css              # Tokens del sistema de diseño, temas claro/oscuro y física de movimiento
│   │   ├── icon.svg                 # Isotipo vectorial oficial (favicon / app icon)
│   │   └── layout.tsx               # Root layout, fuentes y script anti-FOUC de tema
│   ├── components/
│   │   ├── clinical/                # Componentes de dominio (DayTimeline, VitalsGrid, AllergyAlert, PatientIdentity)
│   │   ├── layout/                  # Sidebar, Header, MainLayout, ThemeProvider, AboutModal, RouteTransition
│   │   ├── shared/                  # PageHeader, SearchBar, EmptyState, Breadcrumbs, StatusIndicator
│   │   └── ui/                      # Primitivos reutilizables (Button, Card, Modal, Tabs, Table, Icons, PulseLine…)
│   ├── features/
│   │   ├── agenda/                  # Gestión de citas, riel horario, modales y validaciones de conflicto
│   │   ├── auth/                    # Proveedor de sesión, roles y cuentas demostrativas
│   │   ├── consultas/               # Estación de consulta médica, CIE-10, autoguardado y receta
│   │   ├── dashboard/               # Tableros operativos por rol (Médico y Recepción)
│   │   ├── ordenes/                 # Seguimiento de órdenes diagnósticas e interconsultas
│   │   └── pacientes/               # Directorio, alta de pacientes y Expediente Clínico Electrónico
│   └── lib/
│       ├── clinicalDate.ts          # Utilidades de fechas desplazadas dinámicamente a la semana actual
│       ├── hooks.ts                 # Hooks de presencia, debounce, reloj en vivo y datos asíncronos
│       ├── preferences.ts           # Preferencias persistentes de interfaz (menú contraído, vista de agenda)
│       ├── storage.ts               # Motor LocalStorage versionado con eventos entre pestañas
│       └── theme.ts                 # Traducción centralizada de estados clínicos y rangos vitales
└── package.json
```

---

## Persistencia y restablecimiento de datos

- Las colecciones de demostración se almacenan bajo el espacio de nombres `clinicas.demo.v1.*` (`src/lib/storage.ts`), mientras que la preferencia de tema (`clinicas.theme`) se conserva de forma independiente.
- Las fechas de citas, consultas y estudios semilla se ajustan dinámicamente respecto a la fecha actual (`src/lib/clinicalDate.ts`) para que la agenda del día siempre muestre actividad realista.
- Para restaurar los datos iniciales en cualquier momento: **Menú de usuario (arriba a la derecha) → Restablecer datos del demo**.

---

## Ingeniería y créditos

<div align="left">
  <img src="https://i.ibb.co/j9vRcWRb/logo-img1.png" alt="CodexFight" height="32" />
</div>

- **Producto:** CoreClinic (`v2.4.0 · Edición Hospitalaria`)
- **Ingeniería y Diseño de Producto:** **CodexFight**
- **Aviso:** Los expedientes, nombres de pacientes, cédulas y resultados clínicos incluidos en el entorno de demostración son completamente ficticios y residen únicamente en el navegador local.
