"use client";

import { useUser } from "@/hooks/use-user";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  AlertCircle,
  Smile,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  Package,
} from "lucide-react";
import { cn } from "@/lib/utils";

const kpiCards = [
  {
    label: "Balance ARS",
    value: "$ 1.240.500",
    change: "+8.2% este mes",
    up: true,
    icon: DollarSign,
    accentClass: "text-primary",
    bgClass: "bg-primary/10",
  },
  {
    label: "Balance USD",
    value: "U$ 3.840",
    change: "+3.1% este mes",
    up: true,
    icon: DollarSign,
    accentClass: "text-[#adc6ff]",
    bgClass: "bg-[#adc6ff]/10",
  },
  {
    label: "Deudas Pendientes",
    value: "$ 85.000",
    change: "2 vencidas",
    up: false,
    icon: CreditCard,
    accentClass: "text-destructive",
    bgClass: "bg-destructive/10",
  },
  {
    label: "Fun Fund",
    value: "$ 42.000",
    change: "75% disponible",
    up: true,
    icon: Smile,
    accentClass: "text-[#ddb7ff]",
    bgClass: "bg-[#ddb7ff]/10",
  },
];

const recentActivity = [
  {
    date: "26/04",
    desc: "Venta mercadería",
    tipo: "ingreso",
    monto: "+$15.000",
    moneda: "ARS",
  },
  {
    date: "25/04",
    desc: "Pago proveedor Textil SA",
    tipo: "egreso",
    monto: "-$22.500",
    moneda: "ARS",
  },
  {
    date: "24/04",
    desc: "Cobro cliente exterior",
    tipo: "ingreso",
    monto: "+U$350",
    moneda: "USD",
  },
  {
    date: "23/04",
    desc: "Servicio hosting",
    tipo: "egreso",
    monto: "-U$12",
    moneda: "USD",
  },
  {
    date: "22/04",
    desc: "Fun Fund retiro",
    tipo: "egreso",
    monto: "-$8.000",
    moneda: "ARS",
  },
];

const alertas = [
  { label: "Stock crítico: Camisa M — quedan 2 unidades", level: "critical" },
  { label: "Deuda vence 30/04 · Proveedor Tela Nord", level: "warning" },
  { label: "Servicio vence 01/05 · Hosting Pro", level: "info" },
];

const stockResumen = [
  { label: "Productos totales", value: "48" },
  { label: "Stock crítico", value: "3" },
  { label: "Valor inventario", value: "$284.000" },
];

export default function DashboardPage() {
  const { user, loading } = useUser();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Panel de Control
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {loading
              ? "Cargando..."
              : `Bienvenido · Balance general en ARS y USD`}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
          <span className="text-xs text-muted-foreground">Dólar MEP</span>
          <span className="text-sm font-bold text-primary">$ 1.320</span>
          <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
            +0.4%
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-border/80 hover:bg-card/80"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {card.label}
                </p>
                <span className={cn("rounded-lg p-1.5", card.bgClass)}>
                  <Icon size={14} className={card.accentClass} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight text-foreground">
                {card.value}
              </p>
              <div className="mt-1.5 flex items-center gap-1">
                {card.up ? (
                  <ArrowUpRight size={13} className="text-primary" />
                ) : (
                  <ArrowDownRight size={13} className="text-destructive" />
                )}
                <span
                  className={cn(
                    "text-xs font-medium",
                    card.up ? "text-primary" : "text-destructive"
                  )}
                >
                  {card.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Actividad Reciente */}
        <div className="rounded-xl border border-border bg-card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold text-foreground">
              Actividad Reciente
            </h2>
            <span className="text-xs text-muted-foreground">Últimos 7 días</span>
          </div>
          <div className="divide-y divide-border">
            {recentActivity.map((tx, i) => (
              <div
                key={i}
                className="flex items-center justify-between px-5 py-3.5 transition-colors hover:bg-secondary/30"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                      tx.tipo === "ingreso"
                        ? "bg-primary/10 text-primary"
                        : "bg-destructive/10 text-destructive"
                    )}
                  >
                    {tx.tipo === "ingreso" ? (
                      <TrendingUp size={14} />
                    ) : (
                      <TrendingDown size={14} />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {tx.desc}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {tx.date} · {tx.moneda}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "text-sm font-semibold tabular-nums",
                    tx.tipo === "ingreso" ? "text-primary" : "text-destructive"
                  )}
                >
                  {tx.monto}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t border-border px-5 py-3">
            <button className="text-xs font-medium text-primary hover:underline">
              Ver historial completo →
            </button>
          </div>
        </div>

        {/* Panel Derecho */}
        <div className="flex flex-col gap-4">
          {/* Alertas */}
          <div className="rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="text-sm font-semibold text-foreground">Alertas</h2>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-destructive/20 text-[10px] font-bold text-destructive">
                {alertas.length}
              </span>
            </div>
            <div className="space-y-2 p-4">
              {alertas.map((a, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex items-start gap-2.5 rounded-lg p-2.5 text-xs",
                    a.level === "critical" &&
                      "bg-destructive/10 text-destructive",
                    a.level === "warning" &&
                      "bg-amber-500/10 text-amber-400",
                    a.level === "info" && "bg-[#adc6ff]/10 text-[#adc6ff]"
                  )}
                >
                  <AlertCircle size={13} className="mt-0.5 shrink-0" />
                  {a.label}
                </div>
              ))}
            </div>
          </div>

          {/* Fun Fund Progress */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="mb-3 flex items-center gap-2">
              <Smile size={14} className="text-[#ddb7ff]" />
              <p className="text-sm font-semibold text-foreground">Fun Fund</p>
            </div>
            <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
              <span>Usado este mes</span>
              <span className="font-medium text-foreground">$10.500 / $42.000</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-[#ddb7ff]"
                style={{ width: "25%" }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
              <span>25% utilizado</span>
              <span>75% disponible</span>
            </div>
          </div>

          {/* Inventario resumen */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="mb-3 flex items-center gap-2">
              <Package size={14} className="text-[#adc6ff]" />
              <p className="text-sm font-semibold text-foreground">Inventario</p>
            </div>
            <div className="space-y-2.5">
              {stockResumen.map((s) => (
                <div key={s.label} className="flex justify-between">
                  <span className="text-xs text-muted-foreground">{s.label}</span>
                  <span className="text-xs font-semibold text-foreground">
                    {s.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
