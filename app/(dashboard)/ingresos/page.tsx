import { ArrowUpRight, ArrowDownRight, Plus, Search, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

const kpis = [
  {
    label: "Total Ingresos",
    value: "$ 45.230,00",
    usd: "U$ 34,26",
    change: "+12.4%",
    up: true,
  },
  {
    label: "Total Egresos",
    value: "$ 32.150,50",
    usd: "U$ 24,36",
    change: "-5.1%",
    up: false,
  },
  {
    label: "Flujo Neto",
    value: "$ 13.079,50",
    usd: "U$ 9,91",
    change: "+23.6%",
    up: true,
  },
];

const barHeights = [
  { ing: 55, egr: 40 },
  { ing: 70, egr: 52 },
  { ing: 48, egr: 45 },
  { ing: 88, egr: 60 },
  { ing: 62, egr: 48 },
  { ing: 78, egr: 55 },
  { ing: 45, egr: 38 },
];

const semanas = ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6", "Sem 7"];

const transactions = [
  {
    date: "26/04/2025",
    desc: "Venta ropa dama",
    categoria: "Ventas",
    monto: "+$15.000",
    moneda: "ARS",
    tipo: "ingreso",
  },
  {
    date: "25/04/2025",
    desc: "Pago alquiler local",
    categoria: "Gastos Fijos",
    monto: "-$45.000",
    moneda: "ARS",
    tipo: "egreso",
  },
  {
    date: "24/04/2025",
    desc: "Cobro cliente exterior",
    categoria: "Ventas USD",
    monto: "+U$350",
    moneda: "USD",
    tipo: "ingreso",
  },
  {
    date: "23/04/2025",
    desc: "Servicio diseño gráfico",
    categoria: "Marketing",
    monto: "-U$12",
    moneda: "USD",
    tipo: "egreso",
  },
  {
    date: "22/04/2025",
    desc: "Venta mercadería B",
    categoria: "Ventas",
    monto: "+$8.750",
    moneda: "ARS",
    tipo: "ingreso",
  },
  {
    date: "21/04/2025",
    desc: "Compra mercadería proveedor",
    categoria: "Compras",
    monto: "-$22.000",
    moneda: "ARS",
    tipo: "egreso",
  },
  {
    date: "20/04/2025",
    desc: "Venta mayorista",
    categoria: "Ventas",
    monto: "+$18.200",
    moneda: "ARS",
    tipo: "ingreso",
  },
];

const categorias = [
  { label: "Ventas", pct: 65, color: "bg-primary" },
  { label: "Gastos Fijos", pct: 20, color: "bg-destructive" },
  { label: "Compras", pct: 10, color: "bg-[#adc6ff]" },
  { label: "Marketing", pct: 5, color: "bg-[#ddb7ff]" },
];

export default function IngresosPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Flujo de Caja
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Ingresos y egresos en ARS y USD
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90">
          <Plus size={15} />
          Nuevo Movimiento
        </button>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="rounded-xl border border-border bg-card p-5"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {k.label}
            </p>
            <p className="mt-3 text-2xl font-bold tracking-tight text-foreground">
              {k.value}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{k.usd}</p>
            <div className="mt-2 flex items-center gap-1">
              {k.up ? (
                <ArrowUpRight size={13} className="text-primary" />
              ) : (
                <ArrowDownRight size={13} className="text-destructive" />
              )}
              <span
                className={cn(
                  "text-xs font-medium",
                  k.up ? "text-primary" : "text-destructive"
                )}
              >
                {k.change} vs mes anterior
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Gráfico Ingresos vs Egresos */}
        <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">
              Ingresos vs Egresos
            </h2>
            <div className="flex gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-primary" />
                Ingresos
              </span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-destructive" />
                Egresos
              </span>
            </div>
          </div>

          <div className="flex h-40 items-end gap-2">
            {barHeights.map((b, i) => (
              <div key={i} className="flex flex-1 items-end gap-0.5">
                <div
                  className="flex-1 rounded-t-sm bg-primary/60 transition-all"
                  style={{ height: `${b.ing}%` }}
                />
                <div
                  className="flex-1 rounded-t-sm bg-destructive/50 transition-all"
                  style={{ height: `${b.egr}%` }}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
            {semanas.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        </div>

        {/* Desglose categorías */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="mb-4 text-sm font-semibold text-foreground">
            Desglose de Egresos
          </h2>
          <div className="space-y-3">
            {categorias.map((c) => (
              <div key={c.label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-muted-foreground">{c.label}</span>
                  <span className="font-medium text-foreground">{c.pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className={cn("h-full rounded-full", c.color)}
                    style={{ width: `${c.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filtros / Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg bg-secondary p-1">
          {["Diario", "Mensual", "Anual"].map((t, i) => (
            <button
              key={t}
              className={cn(
                "rounded-md px-4 py-1.5 text-xs font-medium transition-colors",
                i === 0
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
            <Search size={13} className="text-muted-foreground" />
            <input
              placeholder="Buscar movimiento..."
              className="w-40 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
          <button className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground hover:text-foreground">
            <Filter size={13} />
            Filtrar
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div className="rounded-xl border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold text-foreground">Movimientos</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-border">
                {["Fecha", "Descripción", "Categoría", "Moneda", "Monto"].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {transactions.map((tx, i) => (
                <tr
                  key={i}
                  className="transition-colors hover:bg-secondary/30"
                >
                  <td className="px-5 py-3.5 text-xs tabular-nums text-muted-foreground">
                    {tx.date}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-foreground">
                    {tx.desc}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {tx.categoria}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-semibold text-foreground">
                    {tx.moneda}
                  </td>
                  <td
                    className={cn(
                      "px-5 py-3.5 text-sm font-semibold tabular-nums",
                      tx.tipo === "ingreso"
                        ? "text-primary"
                        : "text-destructive"
                    )}
                  >
                    {tx.monto}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-border px-5 py-3">
          <button className="text-xs font-medium text-primary hover:underline">
            Ver todos los movimientos →
          </button>
        </div>
      </div>
    </div>
  );
}
