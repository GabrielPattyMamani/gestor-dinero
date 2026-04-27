import {
  Plus,
  Zap,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Wifi,
  Globe,
  Monitor,
  Shield,
  Phone,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Estado = "activo" | "vencido" | "proximo";

const servicios: {
  nombre: string;
  proveedor: string;
  categoria: string;
  monto: string;
  moneda: "ARS" | "USD";
  vencimiento: string;
  estado: Estado;
  diasRestantes: number;
  icon: React.ElementType;
  renovacionAuto: boolean;
}[] = [
  {
    nombre: "Internet Fibra 300MB",
    proveedor: "Telecom",
    categoria: "Conectividad",
    monto: "$ 8.500",
    moneda: "ARS",
    vencimiento: "01/05/2025",
    estado: "proximo",
    diasRestantes: 5,
    icon: Wifi,
    renovacionAuto: true,
  },
  {
    nombre: "Hosting Pro Plan",
    proveedor: "Hostinger",
    categoria: "Infraestructura",
    monto: "U$ 12",
    moneda: "USD",
    vencimiento: "01/05/2025",
    estado: "proximo",
    diasRestantes: 5,
    icon: Globe,
    renovacionAuto: false,
  },
  {
    nombre: "Adobe Creative Cloud",
    proveedor: "Adobe",
    categoria: "Software",
    monto: "U$ 54",
    moneda: "USD",
    vencimiento: "10/05/2025",
    estado: "activo",
    diasRestantes: 14,
    icon: Monitor,
    renovacionAuto: true,
  },
  {
    nombre: "Antivirus Empresarial",
    proveedor: "Kaspersky",
    categoria: "Seguridad",
    monto: "U$ 28",
    moneda: "USD",
    vencimiento: "15/05/2025",
    estado: "activo",
    diasRestantes: 19,
    icon: Shield,
    renovacionAuto: false,
  },
  {
    nombre: "Línea Móvil Negocio",
    proveedor: "Movistar",
    categoria: "Telefonía",
    monto: "$ 5.200",
    moneda: "ARS",
    vencimiento: "20/05/2025",
    estado: "activo",
    diasRestantes: 24,
    icon: Phone,
    renovacionAuto: true,
  },
  {
    nombre: "Contador Online",
    proveedor: "Colppy",
    categoria: "Software",
    monto: "$ 9.800",
    moneda: "ARS",
    vencimiento: "20/04/2025",
    estado: "vencido",
    diasRestantes: -6,
    icon: FileText,
    renovacionAuto: false,
  },
];

const estadoConfig: Record<
  Estado,
  {
    label: string;
    icon: React.ElementType;
    textClass: string;
    bgClass: string;
    borderClass: string;
  }
> = {
  activo: {
    label: "Activo",
    icon: CheckCircle2,
    textClass: "text-primary",
    bgClass: "bg-primary/10",
    borderClass: "border-primary/20",
  },
  proximo: {
    label: "Vence pronto",
    icon: Clock,
    textClass: "text-amber-400",
    bgClass: "bg-amber-400/10",
    borderClass: "border-amber-400/20",
  },
  vencido: {
    label: "Vencido",
    icon: XCircle,
    textClass: "text-destructive",
    bgClass: "bg-destructive/10",
    borderClass: "border-destructive/30",
  },
};

const resumen = [
  { label: "Servicios activos", value: "6", ok: true },
  { label: "Vence esta semana", value: "2", warn: true },
  { label: "Vencidos", value: "1", alert: true },
  {
    label: "Costo mensual ARS",
    value: "$ 23.500",
  },
];

export default function ServiciosPage() {
  const totalUSD = servicios
    .filter((s) => s.moneda === "USD" && s.estado !== "vencido")
    .reduce((acc) => acc + 1, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Servicios
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Seguimiento de suscripciones con vencimientos y alertas
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90">
          <Plus size={15} />
          Nuevo Servicio
        </button>
      </div>

      {/* Alerta */}
      {servicios.some((s) => s.estado === "vencido") && (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4">
          <AlertTriangle
            size={16}
            className="mt-0.5 shrink-0 text-destructive"
          />
          <div>
            <p className="text-sm font-semibold text-destructive">
              1 servicio vencido — Contador Online (Colppy)
            </p>
            <p className="mt-0.5 text-xs text-destructive/70">
              Vencido hace 6 días · $9.800 ARS
            </p>
          </div>
        </div>
      )}

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {resumen.map((r) => (
          <div
            key={r.label}
            className={cn(
              "rounded-xl border bg-card p-5",
              r.alert
                ? "border-destructive/30"
                : r.warn
                  ? "border-amber-500/20"
                  : r.ok
                    ? "border-primary/20"
                    : "border-border"
            )}
          >
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {r.label}
            </p>
            <p
              className={cn(
                "mt-3 text-2xl font-bold tracking-tight",
                r.alert
                  ? "text-destructive"
                  : r.warn
                    ? "text-amber-400"
                    : r.ok
                      ? "text-primary"
                      : "text-foreground"
              )}
            >
              {r.value}
            </p>
          </div>
        ))}
      </div>

      {/* Grid de tarjetas de servicios */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {servicios.map((s, i) => {
          const cfg = estadoConfig[s.estado];
          const IconComp = cfg.icon;
          const ServiceIcon = s.icon;
          return (
            <div
              key={i}
              className={cn(
                "rounded-xl border bg-card p-5 transition-colors hover:border-border/80",
                s.estado === "vencido"
                  ? "border-destructive/30"
                  : s.estado === "proximo"
                    ? "border-amber-400/20"
                    : "border-border"
              )}
            >
              {/* Top row */}
              <div className="mb-4 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl",
                      s.estado === "vencido"
                        ? "bg-destructive/10"
                        : s.estado === "proximo"
                          ? "bg-amber-400/10"
                          : "bg-[#adc6ff]/10"
                    )}
                  >
                    <ServiceIcon
                      size={16}
                      className={
                        s.estado === "vencido"
                          ? "text-destructive"
                          : s.estado === "proximo"
                            ? "text-amber-400"
                            : "text-[#adc6ff]"
                      }
                    />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {s.nombre}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {s.proveedor}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    cfg.bgClass,
                    cfg.textClass
                  )}
                >
                  <IconComp size={10} />
                  {cfg.label}
                </span>
              </div>

              {/* Info */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs text-muted-foreground">Costo</span>
                  <span className="text-sm font-bold text-foreground">
                    {s.monto}{" "}
                    <span className="text-xs font-normal text-muted-foreground">
                      {s.moneda}
                    </span>
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-muted-foreground">Vencimiento</span>
                  <span className="text-xs font-medium text-foreground">
                    {s.vencimiento}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-muted-foreground">
                    Auto-renovación
                  </span>
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      s.renovacionAuto ? "text-primary" : "text-muted-foreground"
                    )}
                  >
                    {s.renovacionAuto ? "Activa" : "Manual"}
                  </span>
                </div>
              </div>

              {/* Días restantes */}
              <div
                className={cn(
                  "mt-4 rounded-lg px-3 py-2 text-xs",
                  s.diasRestantes < 0
                    ? "bg-destructive/10 text-destructive"
                    : s.diasRestantes <= 7
                      ? "bg-amber-400/10 text-amber-400"
                      : "bg-secondary text-muted-foreground"
                )}
              >
                {s.diasRestantes < 0
                  ? `Vencido hace ${Math.abs(s.diasRestantes)} día(s)`
                  : s.diasRestantes === 0
                    ? "Vence hoy"
                    : `Vence en ${s.diasRestantes} día(s)`}
              </div>

              {/* Acciones */}
              <div className="mt-3 flex gap-2">
                <button className="flex-1 rounded-lg border border-border py-1.5 text-[11px] font-medium text-muted-foreground hover:border-primary/30 hover:text-primary">
                  Renovar
                </button>
                <button className="flex-1 rounded-lg border border-border py-1.5 text-[11px] font-medium text-muted-foreground hover:border-destructive/30 hover:text-destructive">
                  Cancelar
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Resumen de costos */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="mb-4 text-sm font-semibold text-foreground">
          Resumen de Costos Mensuales
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-secondary p-4">
            <p className="text-xs text-muted-foreground">Total en ARS</p>
            <p className="mt-1 text-xl font-bold text-foreground">$ 23.500</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              3 servicios
            </p>
          </div>
          <div className="rounded-lg bg-secondary p-4">
            <p className="text-xs text-muted-foreground">Total en USD</p>
            <p className="mt-1 text-xl font-bold text-foreground">U$ 94</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              3 servicios
            </p>
          </div>
          <div className="rounded-lg bg-secondary p-4">
            <p className="text-xs text-muted-foreground">
              Equivalente ARS total
            </p>
            <p className="mt-1 text-xl font-bold text-primary">$ 147.380</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              USD × $1.320
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
