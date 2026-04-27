import { TrendingUp, TrendingDown, ArrowUpRight, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";

const periodos = ["30 días", "60 días", "90 días"];

const proyeccionData = {
  "30 días": {
    ingresosProy: "$ 52.000",
    egresosProy: "$ 35.000",
    flujoProy: "$ 17.000",
    tendencia: "+12.3%",
    up: true,
  },
  "60 días": {
    ingresosProy: "$ 98.000",
    egresosProy: "$ 68.000",
    flujoProy: "$ 30.000",
    tendencia: "+8.1%",
    up: true,
  },
  "90 días": {
    ingresosProy: "$ 142.000",
    egresosProy: "$ 101.000",
    flujoProy: "$ 41.000",
    tendencia: "+5.9%",
    up: true,
  },
};

// Datos para gráfico de área simulada (últimos 12 meses + proyección)
const historialMeses = [
  { mes: "May", real: 38000, proy: null },
  { mes: "Jun", real: 42000, proy: null },
  { mes: "Jul", real: 35000, proy: null },
  { mes: "Ago", real: 48000, proy: null },
  { mes: "Sep", real: 52000, proy: null },
  { mes: "Oct", real: 44000, proy: null },
  { mes: "Nov", real: 58000, proy: null },
  { mes: "Dic", real: 62000, proy: null },
  { mes: "Ene", real: 45000, proy: null },
  { mes: "Feb", real: 50000, proy: null },
  { mes: "Mar", real: 47000, proy: null },
  { mes: "Abr", real: 45230, proy: null },
  { mes: "May*", real: null, proy: 52000 },
  { mes: "Jun*", real: null, proy: 54000 },
  { mes: "Jul*", real: null, proy: 57000 },
];

const maxVal = 70000;

const tendencias = [
  {
    categoria: "Ventas",
    actual: "$ 45.230",
    proy30: "$ 50.000",
    var: "+10.5%",
    up: true,
  },
  {
    categoria: "Gastos Fijos",
    actual: "$ 28.000",
    proy30: "$ 28.500",
    var: "+1.8%",
    up: true,
  },
  {
    categoria: "Compras",
    actual: "$ 22.000",
    proy30: "$ 20.000",
    var: "-9.1%",
    up: false,
  },
  {
    categoria: "Marketing",
    actual: "$ 4.500",
    proy30: "$ 5.200",
    var: "+15.6%",
    up: true,
  },
  {
    categoria: "Fun Fund",
    actual: "$ 12.000",
    proy30: "$ 12.000",
    var: "0%",
    up: true,
  },
];

const breakeven = [
  { label: "Punto de equilibrio", value: "$ 28.000 / mes" },
  { label: "Cobertura actual", value: "161%", highlight: true },
  { label: "Meses de reserva", value: "4.4 meses" },
  { label: "Margen neto estimado", value: "28.9%", highlight: true },
];

export default function ProyeccionesPage() {
  const periodoActivo = "30 días";
  const datos = proyeccionData[periodoActivo as keyof typeof proyeccionData];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Proyecciones
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Tendencias y cash-flow proyectado a 30/60/90 días
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
          Datos actualizados hoy
        </div>
      </div>

      {/* Selector período */}
      <div className="flex gap-1 rounded-lg bg-secondary p-1 w-fit">
        {periodos.map((p) => (
          <button
            key={p}
            className={cn(
              "rounded-md px-5 py-1.5 text-xs font-medium transition-colors",
              p === periodoActivo
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {p}
          </button>
        ))}
      </div>

      {/* KPIs proyectados */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Ingresos proyectados",
            value: datos.ingresosProy,
            icon: TrendingUp,
            color: "text-primary",
            bg: "bg-primary/10",
          },
          {
            label: "Egresos proyectados",
            value: datos.egresosProy,
            icon: TrendingDown,
            color: "text-destructive",
            bg: "bg-destructive/10",
          },
          {
            label: "Flujo neto proyectado",
            value: datos.flujoProy,
            icon: DollarSign,
            color: "text-[#adc6ff]",
            bg: "bg-[#adc6ff]/10",
            trend: datos.tendencia,
            up: datos.up,
          },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {k.label}
                </p>
                <span className={cn("rounded-lg p-1.5", k.bg)}>
                  <Icon size={14} className={k.color} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight text-foreground">
                {k.value}
              </p>
              {k.trend && (
                <div className="mt-1.5 flex items-center gap-1">
                  <ArrowUpRight size={13} className="text-primary" />
                  <span className="text-xs font-medium text-primary">
                    {k.trend} vs período anterior
                  </span>
                </div>
              )}
              {!k.trend && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Proyección {periodoActivo}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Gráfico cash-flow histórico + proyección */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">
            Cash-Flow Histórico y Proyección
          </h2>
          <div className="flex gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Real
            </span>
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-[#adc6ff] opacity-60" />
              Proyectado
            </span>
          </div>
        </div>

        <div className="flex h-44 items-end gap-1.5">
          {historialMeses.map((m, i) => {
            const isProyeccion = m.proy !== null;
            const height = isProyeccion
              ? ((m.proy ?? 0) / maxVal) * 100
              : ((m.real ?? 0) / maxVal) * 100;
            return (
              <div
                key={i}
                className="flex flex-1 flex-col items-center gap-1"
              >
                <div
                  className={cn(
                    "w-full rounded-t-sm transition-all",
                    isProyeccion
                      ? "bg-[#adc6ff]/40 border border-dashed border-[#adc6ff]/30"
                      : "bg-primary/60"
                  )}
                  style={{ height: `${height}%` }}
                />
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between overflow-hidden text-[9px] text-muted-foreground">
          {historialMeses.map((m, i) => (
            <span
              key={i}
              className={cn(
                "flex-1 text-center",
                m.proy !== null ? "text-[#adc6ff]/60" : ""
              )}
            >
              {m.mes}
            </span>
          ))}
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">
          * Meses con asterisco son proyectados
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Tendencias por categoría */}
        <div className="rounded-xl border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold text-foreground">
              Tendencias por Categoría
            </h2>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {["Categoría", "Actual", "Proy. 30d", "Var."].map((h) => (
                  <th
                    key={h}
                    className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {tendencias.map((t, i) => (
                <tr key={i} className="transition-colors hover:bg-secondary/30">
                  <td className="px-5 py-3.5 text-sm font-medium text-foreground">
                    {t.categoria}
                  </td>
                  <td className="px-5 py-3.5 text-sm tabular-nums text-muted-foreground">
                    {t.actual}
                  </td>
                  <td className="px-5 py-3.5 text-sm font-medium tabular-nums text-foreground">
                    {t.proy30}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={cn(
                        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                        t.up && t.var !== "0%"
                          ? "bg-primary/10 text-primary"
                          : t.var === "0%"
                            ? "bg-secondary text-muted-foreground"
                            : "bg-destructive/10 text-destructive"
                      )}
                    >
                      {t.up && t.var !== "0%" ? (
                        <ArrowUpRight size={10} />
                      ) : null}
                      {t.var}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Métricas clave */}
        <div className="flex flex-col gap-4">
          {/* Break-even */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-4 text-sm font-semibold text-foreground">
              Métricas Clave
            </h2>
            <div className="space-y-3">
              {breakeven.map((b) => (
                <div
                  key={b.label}
                  className="flex items-center justify-between rounded-lg bg-secondary px-4 py-3"
                >
                  <span className="text-xs text-muted-foreground">
                    {b.label}
                  </span>
                  <span
                    className={cn(
                      "text-sm font-bold",
                      b.highlight ? "text-primary" : "text-foreground"
                    )}
                  >
                    {b.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Escenarios */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-4 text-sm font-semibold text-foreground">
              Escenarios Proyectados
            </h2>
            <div className="space-y-3">
              {[
                {
                  label: "Pesimista",
                  value: "$ 8.000",
                  pct: 40,
                  color: "bg-destructive/60",
                },
                {
                  label: "Base",
                  value: "$ 17.000",
                  pct: 65,
                  color: "bg-[#adc6ff]/60",
                },
                {
                  label: "Optimista",
                  value: "$ 26.000",
                  pct: 90,
                  color: "bg-primary/70",
                },
              ].map((e) => (
                <div key={e.label}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-muted-foreground">{e.label}</span>
                    <span className="font-semibold text-foreground">
                      {e.value}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className={cn("h-full rounded-full", e.color)}
                      style={{ width: `${e.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
