import { Plus, AlertCircle, Clock, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const resumen = [
  { label: "Total Deudas", value: "$ 185.000", sub: "5 proveedores" },
  { label: "Vencidas", value: "$ 45.000", sub: "2 deudas", alert: true },
  { label: "Próximas (7 días)", value: "$ 62.000", sub: "1 deuda", warn: true },
  { label: "Al día", value: "$ 78.000", sub: "2 deudas", ok: true },
];

type Estado = "vencida" | "proxima" | "vigente";

const deudas: {
  proveedor: string;
  concepto: string;
  monto: string;
  moneda: string;
  vencimiento: string;
  estado: Estado;
  diasRestantes: number | null;
}[] = [
  {
    proveedor: "Textil Nord SA",
    concepto: "Compra tela temporada",
    monto: "$ 28.000",
    moneda: "ARS",
    vencimiento: "24/04/2025",
    estado: "vencida",
    diasRestantes: -2,
  },
  {
    proveedor: "Distribuidora Omega",
    concepto: "Mercadería mix verano",
    monto: "$ 17.000",
    moneda: "ARS",
    vencimiento: "25/04/2025",
    estado: "vencida",
    diasRestantes: -1,
  },
  {
    proveedor: "Import Plus",
    concepto: "Accesorios importados",
    monto: "$ 62.000",
    moneda: "ARS",
    vencimiento: "30/04/2025",
    estado: "proxima",
    diasRestantes: 4,
  },
  {
    proveedor: "Telas Rosario",
    concepto: "Tela algodón 200m",
    monto: "$ 38.000",
    moneda: "ARS",
    vencimiento: "10/05/2025",
    estado: "vigente",
    diasRestantes: 14,
  },
  {
    proveedor: "Tech Supplies",
    concepto: "Equipamiento oficina",
    monto: "U$ 280",
    moneda: "USD",
    vencimiento: "15/05/2025",
    estado: "vigente",
    diasRestantes: 19,
  },
];

const estadoConfig: Record<
  Estado,
  { label: string; icon: React.ElementType; textClass: string; bgClass: string }
> = {
  vencida: {
    label: "Vencida",
    icon: XCircle,
    textClass: "text-destructive",
    bgClass: "bg-destructive/10",
  },
  proxima: {
    label: "Próxima",
    icon: Clock,
    textClass: "text-amber-400",
    bgClass: "bg-amber-400/10",
  },
  vigente: {
    label: "Vigente",
    icon: CheckCircle2,
    textClass: "text-primary",
    bgClass: "bg-primary/10",
  },
};

export default function DeudasPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Gestión de Deudas
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Control de deudas con vencimientos y estados
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90">
          <Plus size={15} />
          Nueva Deuda
        </button>
      </div>

      {/* Alerta vencidas */}
      <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4">
        <AlertCircle size={16} className="mt-0.5 shrink-0 text-destructive" />
        <div>
          <p className="text-sm font-semibold text-destructive">
            2 deudas vencidas requieren atención inmediata
          </p>
          <p className="mt-0.5 text-xs text-destructive/70">
            Total: $45.000 · Textil Nord SA y Distribuidora Omega
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {resumen.map((r) => (
          <div
            key={r.label}
            className={cn(
              "rounded-xl border bg-card p-5",
              r.alert
                ? "border-destructive/40"
                : r.warn
                  ? "border-amber-500/30"
                  : r.ok
                    ? "border-primary/30"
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
            <p className="mt-0.5 text-xs text-muted-foreground">{r.sub}</p>
          </div>
        ))}
      </div>

      {/* Tabla de deudas */}
      <div className="rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold text-foreground">
            Deudas por Proveedor
          </h2>
          <div className="flex gap-1 rounded-lg bg-secondary p-1">
            {["Todas", "Vencidas", "Vigentes"].map((f, i) => (
              <button
                key={f}
                className={cn(
                  "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                  i === 0
                    ? "bg-card text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-border">
                {[
                  "Proveedor",
                  "Concepto",
                  "Monto",
                  "Moneda",
                  "Vencimiento",
                  "Estado",
                  "",
                ].map((h) => (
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
              {deudas.map((d, i) => {
                const cfg = estadoConfig[d.estado];
                const IconComp = cfg.icon;
                return (
                  <tr
                    key={i}
                    className="transition-colors hover:bg-secondary/30"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-foreground">
                        {d.proveedor}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm text-muted-foreground">
                      {d.concepto}
                    </td>
                    <td className="px-5 py-4 text-sm font-bold tabular-nums text-foreground">
                      {d.monto}
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                        {d.moneda}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm tabular-nums text-foreground">
                      {d.vencimiento}
                      {d.diasRestantes !== null && (
                        <p
                          className={cn(
                            "text-[10px]",
                            d.diasRestantes < 0
                              ? "text-destructive"
                              : d.diasRestantes <= 7
                                ? "text-amber-400"
                                : "text-muted-foreground"
                          )}
                        >
                          {d.diasRestantes < 0
                            ? `Vencida hace ${Math.abs(d.diasRestantes)} día(s)`
                            : `En ${d.diasRestantes} día(s)`}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          cfg.bgClass,
                          cfg.textClass
                        )}
                      >
                        <IconComp size={11} />
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button className="rounded-lg border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:border-primary hover:text-primary">
                        Pagar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Línea de tiempo visual */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="mb-4 text-sm font-semibold text-foreground">
          Próximos Vencimientos
        </h2>
        <div className="relative">
          <div className="absolute left-4 top-2 bottom-2 w-px bg-border" />
          <div className="space-y-4 pl-10">
            {deudas
              .sort(
                (a, b) =>
                  (a.diasRestantes ?? 0) - (b.diasRestantes ?? 0)
              )
              .map((d, i) => {
                const cfg = estadoConfig[d.estado];
                return (
                  <div key={i} className="relative">
                    <div
                      className={cn(
                        "absolute -left-[33px] flex h-6 w-6 items-center justify-center rounded-full border-2 border-background",
                        d.estado === "vencida"
                          ? "bg-destructive"
                          : d.estado === "proxima"
                            ? "bg-amber-400"
                            : "bg-primary"
                      )}
                    />
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {d.proveedor}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {d.vencimiento} · {d.monto}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          cfg.bgClass,
                          cfg.textClass
                        )}
                      >
                        {cfg.label}
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
