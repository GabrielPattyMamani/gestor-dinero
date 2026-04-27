"use client";

import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, DollarSign, AlertCircle, Smile, CreditCard, ArrowUpRight, ArrowDownRight, Package, Loader2, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { SaldoInicialCard } from "@/components/saldo-inicial-card";
import { useDolarRate } from "@/hooks/use-dolar-rate";
import { totalEnArs, totalEnUsd } from "@/lib/dolar";
import type { Ingreso, Egreso, Deuda, Servicio, FunFundTransaction, SaldoInicial } from "@/types";

const supabase = createClient();

function fmt(n: number, cur: string) {
  const prefix = cur === "USD" ? "U$ " : "AR$ ";
  return prefix + Math.abs(n).toLocaleString("es-AR", { minimumFractionDigits: 2 });
}

function fmtShort(n: number, cur: string) {
  const prefix = cur === "USD" ? "U$ " : "AR$ ";
  if (Math.abs(n) >= 1_000_000) return prefix + (n / 1_000_000).toFixed(1) + "M";
  if (Math.abs(n) >= 1_000) return prefix + (n / 1_000).toFixed(1) + "k";
  return prefix + n.toLocaleString("es-AR", { minimumFractionDigits: 0 });
}

function dayLabel(dateStr: string) {
  const [, m, d] = dateStr.split("T")[0].split("-");
  return `${d}/${m}`;
}

function getDias(due_date: string | null) {
  if (!due_date) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const due = new Date(due_date + "T00:00:00");
  return Math.floor((due.getTime() - today.getTime()) / 86400000);
}

type ActivityItem = {
  id: string;
  sortKey: string;
  displayDate: string;
  desc: string;
  tipo: "ingreso" | "egreso";
  amount: number;
  currency: string;
  source: string;
};

type AlertItem = { label: string; level: "critical" | "warning" | "info" };

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [saldo, setSaldo] = useState<SaldoInicial | null>(null);
  const [ingresos, setIngresos] = useState<Ingreso[]>([]);
  const [egresos, setEgresos] = useState<Egreso[]>([]);
  const [deudas, setDeudas] = useState<Deuda[]>([]);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [ffTx, setFfTx] = useState<FunFundTransaction[]>([]);
  const [mercTotal, setMercTotal] = useState({ count: 0, ars: 0, usd: 0 });
  const { rate: dolarRate } = useDolarRate();

  useEffect(() => {
    async function load() {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const uid = user.id;
      const [
        { data: sal },
        { data: ing },
        { data: egr },
        { data: deu },
        { data: ser },
        { data: ff },
        { data: merc },
      ] = await Promise.all([
        supabase.from("saldo_inicial").select("*").eq("user_id", uid).maybeSingle(),
        supabase.from("ingresos").select("*").eq("user_id", uid),
        supabase.from("egresos").select("*").eq("user_id", uid),
        supabase.from("deudas").select("*").eq("user_id", uid),
        supabase.from("servicios").select("*").eq("user_id", uid),
        supabase.from("fun_fund_transactions").select("*").eq("user_id", uid),
        supabase.from("mercaderia").select("id, amount, currency").eq("user_id", uid),
      ]);

      setSaldo(sal ?? null);
      setIngresos(ing ?? []);
      setEgresos(egr ?? []);
      setDeudas(deu ?? []);
      setServicios(ser ?? []);
      setFfTx(ff ?? []);

      const mercRows = merc ?? [];
      setMercTotal({
        count: mercRows.length,
        ars: mercRows.filter((m: { currency: string; amount: number }) => m.currency === "ARS").reduce((s: number, m: { amount: number }) => s + m.amount, 0),
        usd: mercRows.filter((m: { currency: string; amount: number }) => m.currency === "USD").reduce((s: number, m: { amount: number }) => s + m.amount, 0),
      });

      setLoading(false);
    }
    load();
  }, []);

  // ── Balances ──────────────────────────────────────────────
  const saldoInicialARS = saldo?.saldo_ars ?? 0;
  const saldoInicialUSD = saldo?.saldo_usd ?? 0;
  const totalIngARS = ingresos.filter(x => x.currency === "ARS").reduce((s, x) => s + x.amount, 0);
  const totalIngUSD = ingresos.filter(x => x.currency === "USD").reduce((s, x) => s + x.amount, 0);
  const totalEgrARS = egresos.filter(x => x.currency === "ARS").reduce((s, x) => s + x.amount, 0);
  const totalEgrUSD = egresos.filter(x => x.currency === "USD").reduce((s, x) => s + x.amount, 0);
  const balanceARS = saldoInicialARS + totalIngARS - totalEgrARS;
  const balanceUSD = saldoInicialUSD + totalIngUSD - totalEgrUSD;
  const patrimonioARS = dolarRate ? totalEnArs(balanceARS, balanceUSD, dolarRate) : null;
  const patrimonioUSD = dolarRate ? totalEnUsd(balanceARS, balanceUSD, dolarRate) : null;

  // ── Deudas ────────────────────────────────────────────────
  const deudasPend = deudas.filter(d => d.status === "pendiente");
  const deudasVenc = deudasPend.filter(d => { const dias = getDias(d.due_date); return dias !== null && dias < 0; });
  const totalDeudaARS = deudasPend.filter(d => d.currency === "ARS").reduce((s, d) => s + d.amount, 0);
  const totalDeudaUSD = deudasPend.filter(d => d.currency === "USD").reduce((s, d) => s + d.amount, 0);

  // ── Servicios ─────────────────────────────────────────────
  const serviciosVenc = servicios.filter(s => s.status === "pendiente" && s.due_date && (getDias(s.due_date) ?? 1) < 0);
  const serviciosProx = servicios.filter(s => {
    const dias = getDias(s.due_date);
    return s.status === "pendiente" && dias !== null && dias >= 0 && dias <= 7;
  });

  // ── Fun Fund ──────────────────────────────────────────────
  const ffBalanceARS = ffTx.filter(t => t.currency === "ARS").reduce((s, t) => t.type === "ingreso" ? s + t.amount : s - t.amount, 0);

  // ── KPI cards ─────────────────────────────────────────────
  const kpiCards = [
    {
      label: "Patrimonio Total",
      value: patrimonioARS !== null ? fmtShort(patrimonioARS, "ARS") : fmtShort(balanceARS, "ARS"),
      change: patrimonioUSD !== null ? `≈ ${fmt(patrimonioUSD, "USD")}` : `+ ${fmt(balanceUSD, "USD")} USD`,
      up: balanceARS + balanceUSD >= 0,
      icon: Wallet,
      accentClass: "text-primary",
      bgClass: "bg-primary/10",
    },
    {
      label: "Balance USD",
      value: fmtShort(balanceUSD, "USD"),
      change: balanceUSD >= 0 ? `${fmt(saldoInicialUSD, "USD")} inicial` : "Balance negativo",
      up: balanceUSD >= 0,
      icon: DollarSign,
      accentClass: "text-[#adc6ff]",
      bgClass: "bg-[#adc6ff]/10",
    },
    {
      label: "Deudas Pendientes",
      value: fmtShort(totalDeudaARS, "ARS"),
      change: deudasVenc.length > 0
        ? `${deudasVenc.length} vencidas`
        : totalDeudaUSD > 0
          ? `+ ${fmt(totalDeudaUSD, "USD")}`
          : `${deudasPend.length} pendientes`,
      up: deudasVenc.length === 0 && deudasPend.length === 0,
      icon: CreditCard,
      accentClass: "text-destructive",
      bgClass: "bg-destructive/10",
    },
    {
      label: "Fun Fund",
      value: fmtShort(ffBalanceARS, "ARS"),
      change: ffBalanceARS >= 0 ? "disponible" : "sin fondos",
      up: ffBalanceARS >= 0,
      icon: Smile,
      accentClass: "text-[#ddb7ff]",
      bgClass: "bg-[#ddb7ff]/10",
    },
  ];

  // ── Activity feed (last 7 days, all sources) ──────────────
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const activity: ActivityItem[] = [
    ...ingresos
      .filter(x => new Date(x.date) >= sevenDaysAgo)
      .map(x => ({
        id: "ing-" + x.id,
        sortKey: x.date,
        displayDate: dayLabel(x.date),
        desc: x.description ?? "Ingreso",
        tipo: "ingreso" as const,
        amount: x.amount,
        currency: x.currency,
        source: "Flujo de caja",
      })),
    ...egresos
      .filter(x => new Date(x.date) >= sevenDaysAgo)
      .map(x => ({
        id: "egr-" + x.id,
        sortKey: x.date,
        displayDate: dayLabel(x.date),
        desc: x.description ?? "Egreso",
        tipo: "egreso" as const,
        amount: x.amount,
        currency: x.currency,
        source: "Flujo de caja",
      })),
    ...deudas
      .filter(d => d.paid_at && new Date(d.paid_at) >= sevenDaysAgo)
      .map(d => ({
        id: "deu-" + d.id,
        sortKey: d.paid_at!.split("T")[0],
        displayDate: dayLabel(d.paid_at!),
        desc: `Pago deuda: ${d.creditor}`,
        tipo: "egreso" as const,
        amount: d.amount,
        currency: d.currency,
        source: "Deudas",
      })),
    ...servicios
      .filter(s => s.paid_at && new Date(s.paid_at) >= sevenDaysAgo)
      .map(s => ({
        id: "ser-" + s.id,
        sortKey: s.paid_at!.split("T")[0],
        displayDate: dayLabel(s.paid_at!),
        desc: `Pago servicio: ${s.name}`,
        tipo: "egreso" as const,
        amount: s.amount,
        currency: s.currency,
        source: "Servicios",
      })),
    ...ffTx
      .filter(t => new Date(t.date) >= sevenDaysAgo)
      .map(t => ({
        id: "ff-" + t.id,
        sortKey: t.date,
        displayDate: dayLabel(t.date),
        desc: t.description ?? (t.type === "ingreso" ? "Recarga Fun Fund" : "Gasto Fun Fund"),
        tipo: t.type === "ingreso" ? "ingreso" as const : "egreso" as const,
        amount: t.amount,
        currency: t.currency,
        source: "Fun Fund",
      })),
  ].sort((a, b) => b.sortKey.localeCompare(a.sortKey)).slice(0, 12);

  // ── Alertas ───────────────────────────────────────────────
  const alertas: AlertItem[] = [
    ...deudasVenc.slice(0, 2).map(d => ({
      label: `Deuda vencida: ${d.creditor} · ${fmt(d.amount, d.currency)}`,
      level: "critical" as const,
    })),
    ...deudasPend
      .filter(d => { const dias = getDias(d.due_date); return dias !== null && dias >= 0 && dias <= 7; })
      .slice(0, 2)
      .map(d => ({
        label: `Deuda vence en ${getDias(d.due_date)} día(s): ${d.creditor}`,
        level: "warning" as const,
      })),
    ...serviciosVenc.slice(0, 1).map(s => ({
      label: `Servicio vencido: ${s.name} · ${fmt(s.amount, s.currency)}`,
      level: "critical" as const,
    })),
    ...serviciosProx.slice(0, 2).map(s => ({
      label: `Servicio vence en ${getDias(s.due_date)} día(s): ${s.name}`,
      level: "info" as const,
    })),
  ];

  const ffPctUsado = (() => {
    const gastadoMes = ffTx
      .filter(t => {
        const d = new Date(t.date);
        const now = new Date();
        return t.type === "egreso" && t.currency === "ARS" && d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
      })
      .reduce((s, t) => s + t.amount, 0);
    const total = ffTx.filter(t => t.currency === "ARS" && t.type === "ingreso").reduce((s, t) => s + t.amount, 0);
    return total > 0 ? Math.min(100, Math.round((gastadoMes / total) * 100)) : 0;
  })();

  const ffGastadoMes = ffTx
    .filter(t => {
      const d = new Date(t.date);
      const now = new Date();
      return t.type === "egreso" && t.currency === "ARS" && d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    })
    .reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Panel de Control</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {loading ? "Cargando..." : "Balance general en ARS y USD"}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
          <span className="text-xs text-muted-foreground">Dólar Blue</span>
          {dolarRate ? (
            <>
              <span className="text-xs text-muted-foreground">C</span>
              <span className="text-sm font-bold text-primary">$ {dolarRate.compra.toLocaleString("es-AR")}</span>
              <span className="text-xs text-muted-foreground">V</span>
              <span className="text-sm font-bold text-primary">$ {dolarRate.venta.toLocaleString("es-AR")}</span>
              <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">en vivo</span>
            </>
          ) : (
            <span className="text-sm font-bold text-muted-foreground">—</span>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={24} className="animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpiCards.map(card => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-border/80 hover:bg-card/80">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{card.label}</p>
                    <span className={cn("rounded-lg p-1.5", card.bgClass)}>
                      <Icon size={14} className={card.accentClass} />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold tracking-tight text-foreground">{card.value}</p>
                  <div className="mt-1.5 flex items-center gap-1">
                    {card.up ? <ArrowUpRight size={13} className="text-primary" /> : <ArrowDownRight size={13} className="text-destructive" />}
                    <span className={cn("text-xs font-medium", card.up ? "text-primary" : "text-destructive")}>{card.change}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {/* Actividad Reciente */}
            <div className="rounded-xl border border-border bg-card lg:col-span-2">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <h2 className="text-sm font-semibold text-foreground">Actividad Reciente</h2>
                <span className="text-xs text-muted-foreground">Últimos 7 días</span>
              </div>
              <div className="divide-y divide-border">
                {activity.length === 0 ? (
                  <p className="px-5 py-8 text-center text-sm text-muted-foreground">Sin actividad reciente — empezá cargando tus datos</p>
                ) : activity.map(item => (
                  <div key={item.id} className="flex items-center justify-between px-5 py-3.5 transition-colors hover:bg-secondary/30">
                    <div className="flex items-center gap-3">
                      <span className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                        item.tipo === "ingreso" ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"
                      )}>
                        {item.tipo === "ingreso" ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-foreground">{item.desc}</p>
                        <p className="text-xs text-muted-foreground">{item.displayDate} · {item.source} · {item.currency}</p>
                      </div>
                    </div>
                    <span className={cn("text-sm font-semibold tabular-nums", item.tipo === "ingreso" ? "text-primary" : "text-destructive")}>
                      {item.tipo === "ingreso" ? "+" : "-"}{fmt(item.amount, item.currency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Panel Derecho */}
            <div className="flex flex-col gap-4">
              {/* Saldo Inicial */}
              <SaldoInicialCard />

              {/* Alertas */}
              <div className="rounded-xl border border-border bg-card">
                <div className="flex items-center justify-between border-b border-border px-5 py-4">
                  <h2 className="text-sm font-semibold text-foreground">Alertas</h2>
                  {alertas.length > 0 ? (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-destructive/20 text-[10px] font-bold text-destructive">
                      {alertas.length}
                    </span>
                  ) : (
                    <span className="text-xs text-primary">Todo en orden</span>
                  )}
                </div>
                <div className="space-y-2 p-4">
                  {alertas.length === 0 ? (
                    <p className="text-xs text-muted-foreground">Sin alertas activas</p>
                  ) : alertas.map((a, i) => (
                    <div key={i} className={cn("flex items-start gap-2.5 rounded-lg p-2.5 text-xs",
                      a.level === "critical" && "bg-destructive/10 text-destructive",
                      a.level === "warning" && "bg-amber-500/10 text-amber-400",
                      a.level === "info" && "bg-[#adc6ff]/10 text-[#adc6ff]"
                    )}>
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
                  <span>Gastado este mes</span>
                  <span className="font-medium text-foreground">{fmtShort(ffGastadoMes, "ARS")} / {fmtShort(ffBalanceARS + ffGastadoMes, "ARS")}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-[#ddb7ff]" style={{ width: `${ffPctUsado}%` }} />
                </div>
                <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
                  <span>{ffPctUsado}% utilizado</span>
                  <span>{100 - ffPctUsado}% disponible</span>
                </div>
              </div>

              {/* Mercadería resumen */}
              <div className="rounded-xl border border-border bg-card p-5">
                <div className="mb-3 flex items-center gap-2">
                  <Package size={14} className="text-[#adc6ff]" />
                  <p className="text-sm font-semibold text-foreground">Mercadería</p>
                </div>
                <div className="space-y-2.5">
                  <div className="flex justify-between">
                    <span className="text-xs text-muted-foreground">Total registros</span>
                    <span className="text-xs font-semibold text-foreground">{mercTotal.count}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-muted-foreground">Valor ARS</span>
                    <span className="text-xs font-semibold text-foreground">{fmtShort(mercTotal.ars, "ARS")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-muted-foreground">Valor USD</span>
                    <span className="text-xs font-semibold text-foreground">{fmtShort(mercTotal.usd, "USD")}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
