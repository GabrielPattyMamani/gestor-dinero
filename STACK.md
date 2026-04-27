# Equinox Finance

Gestor financiero y de negocio personal. Aplicación web privada para el control de finanzas en ARS y USD, desplegada en Vercel y de uso exclusivo del propietario.

---

## Propósito

Centralizar el control financiero personal y de negocio en un solo lugar, con soporte para dos monedas (ARS y USD) y conversión automática vía cotización del dólar blue en tiempo real.

### Módulos

| Módulo | Descripción |
|---|---|
| **Dashboard** | Balance general en ARS y USD con cotización automática |
| **Ingresos** | Registro manual de ingresos con historial |
| **Mercadería** | Registro de compras con adjunto de imagen |
| **Deudas** | Control de deudas con vencimientos y estados |
| **Servicios** | Seguimiento de servicios recurrentes y ocasionales |
| **Fun Fund** | Fondo de ahorro para gastos recreativos |
| **Proyecciones** | Gráficos de cash-flow a 30, 60 y 90 días |

---

## Stack Tecnológico

### Framework y Lenguaje
| Tecnología | Versión | Propósito |
|---|---|---|
| **Next.js** | 16.x | Framework fullstack con App Router y SSR |
| **TypeScript** | 5.x | Tipado estático en modo strict |
| **React** | 19.x | Librería de UI |

### Estilos y Componentes
| Tecnología | Propósito |
|---|---|
| **Tailwind CSS** | Utility-first CSS, sistema de diseño base |
| **shadcn/ui** | Componentes accesibles construidos sobre Radix UI |
| **Radix UI** | Primitivos de UI sin estilos (base de shadcn) |
| **Lucide React** | Librería de íconos SVG |

### Backend y Base de Datos
| Tecnología | Propósito |
|---|---|
| **Supabase** | Backend as a Service: PostgreSQL + Auth + Storage |
| **PostgreSQL** | Base de datos relacional (gestionada por Supabase) |
| **Supabase Auth** | Autenticación con email/contraseña |
| **Supabase Storage** | Almacenamiento de archivos e imágenes adjuntas |
| **Row Level Security** | Políticas de seguridad a nivel de fila en la DB |

### Data Fetching y Estado
| Tecnología | Propósito |
|---|---|
| **TanStack Query** | Server state, cache y sincronización de datos |
| **@supabase/ssr** | Cliente de Supabase optimizado para SSR/Next.js |

### Formularios y Validación
| Tecnología | Propósito |
|---|---|
| **React Hook Form** | Manejo de formularios con mínimo re-render |
| **Zod** | Validación de esquemas con tipado TypeScript |
| **@hookform/resolvers** | Integración entre React Hook Form y Zod |

### Visualización de Datos
| Tecnología | Propósito |
|---|---|
| **Tremor** | Componentes de gráficos para dashboards financieros |

### Utilidades
| Tecnología | Propósito |
|---|---|
| **date-fns** | Manipulación y formateo de fechas |
| **clsx** | Composición condicional de clases CSS |
| **tailwind-merge** | Resolución de conflictos entre clases de Tailwind |
| **Sonner** | Sistema de notificaciones (toasts) |

### API Externa
| API | Propósito |
|---|---|
| **DolarApi** | Cotización del dólar blue en tiempo real (sin API key) |

### Infraestructura
| Tecnología | Propósito |
|---|---|
| **Vercel** | Hosting y despliegue (uso personal) |
| **Turbopack** | Bundler de desarrollo ultra-rápido (incluido en Next.js 16) |

---

## Arquitectura

```
gestor-dinero/
├── app/
│   ├── (auth)/          ← Rutas públicas (login)
│   ├── (dashboard)/     ← Rutas privadas (protegidas por proxy.ts)
│   └── api/             ← API Routes (proxy DolarApi)
├── components/
│   ├── ui/              ← Componentes shadcn/ui
│   └── shared/          ← Componentes reutilizables (sidebar, etc.)
├── lib/
│   └── supabase/        ← Clientes Supabase (browser y servidor)
├── types/               ← Tipos TypeScript globales
├── supabase/            ← Schema SQL de la base de datos
└── proxy.ts             ← Protección de rutas (Next.js 16)
```

## Decisiones Clave

- **Usuario único**: no hay roles ni multi-tenant. Toda la DB tiene RLS de propietario único.
- **Auth por sesión**: `proxy.ts` verifica la sesión desde la cookie (sin red) en cada navegación.
- **Monedas**: ARS y USD. La conversión usa la cotización del dólar blue vía DolarApi con cache de 5 minutos.
- **Storage privado**: los archivos adjuntos se guardan en buckets privados de Supabase, accesibles solo por el propietario.
