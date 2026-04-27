"use client";

import { useEffect, useState, useMemo } from "react";
import { ArrowUpRight, ArrowDownRight, Plus, Loader2, Trash2, TrendingUp, TrendingDown, Smile } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import type { Ingreso, Egreso, FunFundConfig, Currency } from "@/types";

const supabase = createClient();

function fmt(amount: number, currency: string) {
  return (currency === "USD" ? "U$ " : "$ ") +
    Math.abs(amount).toLocaleString("es-AR", { minimumFractionDigits: 2 });
}

function fmtDate(s: string) {
  const [y, m, d] = s.split("T")[0].split("-");
  return `${d}/${m}/${y}`;
}

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

type Movement = {
  id: string;
  date: string;
  description: string | null;
  amount: number;
  currency: Currency;
  tipo: "ingreso" | "egreso";
};

function weeklyBars(ingresos: Ingreso[], egresos: Egreso[]) {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const end = new Date(now);
    end.setDate(now.getDate() - i * 7);
    const start = new Date(end);
    start.setDate(end.getDate() - 6);
    const inRange = (d: string) => {
      const dt = new Date(d);
      return dt >= start && dt <= end;
    };
    const ing = ingresos.filter(x => x.currency === "ARS" && inRange(x.date)).reduce((s, x) => s + x.amount, 0);
    const egr = egresos.filter(x => x.currency === "ARS" && inRange(x.date)).reduce((s, x) => s + x.amount, 0);
    return { ing, egr, label: `Sem ${6 - i}` };
  }).reverse();
}

const emptyForm = {
  tipo: "ingreso" as "ingreso" | "egreso",
  amount: "",
  currency: "ARS" as Currency,
  description: "",
  date: todayStr(),
};

type FfSuggestion = {
  amount: number;
  currency: Currency;
  pct: number;
  userId: string;
  date: string;
  description: string;
};

export default function IngresosPage() {
  const [ingresos, setIngresos] = useState<Ingreso[]>([]);
  const [egresos, setEgresos] = useState<Egreso[]>([]);
  const [ffConfig, setFfConfig] = useState<FunFundConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"todos" | "ingreso" | "egreso">("todos");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [ffModalOpen, setFfModalOpen] = useState(false);
  const [ffSuggestion, setFfSuggestion] = useState<FfSuggestion | null>(null);
  const [ffPct, setFfPct] = useState("10");

  async function fetchData() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    const [{ data: ing }, { data: egr }, { data: cfg }] = await Promise.all([
      supabase.from("ingresos").select("*").eq("user_id", user.id).order("date", { ascending: false }),
      supabase.from("egresos").select("*").eq("user_id", user.id).order("date", { ascending: false }),
      supabase.from("fun_fund_config").select("*").eq("user_id", user.id).maybeSingle(),
    ]);
    setIngresos(ing ?? []);
    setEgresos(egr ?? []);
    setFfConfig(cfg ?? null);
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  const movements = useMemo((): Movement[] => {
    const all: Movement[] = [
      ...ingresos.map(x => ({ id: x.id, date: x.date, description: x.description, amount: x.amount, currency: x.currency, tipo: "ingreso" as const })),
      ...egresos.map(x => ({ id: x.id, date: x.date, description: x.description, amount: x.amount, currency: x.currency, tipo: "egreso" as const })),
    ];
    return all
      .filter(m => filter === "todos" || m.tipo === filter)
      .filter(m => !search || (m.description ?? "").toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [ingresos, egresos, filter, search]);

  const totalIngARS = ingresos.filter(x => x.currency === "ARS").reduce((s, x) => s + x.amount, 0);
  const totalIngUSD = ingresos.filter(x => x.currency === "USD").reduce((s, x) => s + x.amount, 0);
  const totalEgrARS = egresos.filter(x => x.currency === "ARS").reduce((s, x) => s + x.amount, 0);
  const totalEgrUSD = egresos.filter(x => x.currency === "USD").reduce((s, x) => s + x.amount, 0);
  const netoARS = totalIngARS - totalEgrARS;
  const netoUSD = totalIngUSD - totalEgrUSD;

  const weeks = weeklyBars(ingresos, egresos);
  const maxBar = Math.max(...weeks.map(w => Math.max(w.ing, w.egr)), 1);

  async function handleSave() {
    const amount = parseFloat(form.amount.replace(",", "."));
    if (!amount || amount <= 0) { toast.error("Ingresá un monto válido"); return; }
    if (!form.description.trim()) { toast.error("Ingresá una descripción"); return; }
    if (!form.date) { toast.error("Ingresá una fecha"); return; }
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return; }
    const table = form.tipo === "ingreso" ? "ingresos" : "egresos";
    const { error } = await supabase.from(table).insert({
      user_id: user.id,
      amount,
      currency: form.currency,
      description: form.description.trim(),
      date: form.date,
    });
    setSaving(false);
    if (error) { console.error("Supabase insert error:", error); toast.error(error.message ?? "Error al guardar"); return; }
    toast.success(form.tipo === "ingreso" ? "Ingreso registrado" : "Egreso registrado");
    setFormOpen(false);

    if (form.tipo === "ingreso") {
      const pct = ffConfig?.monthly_percentage ?? 10;
      setFfPct(String(pct));
      setFfSuggestion({
        amount: Math.round((amount * pct) / 100 * 100) / 100,
        currency: form.currency,
        pct,
        userId: user.id,
        date: form.date,
        description: `Fun Fund — ${form.description.trim()}`,
      });
      setFfModalOpen(true);
    }

    setForm(emptyForm);
    fetchData();
  }

  async function handleFfAssign() {
    if (!ffSuggestion) return;
    const pct = parseFloat(ffPct.replace(",", "."));
    if (isNaN(pct) || pct <= 0) { toast.error("Ingresá un porcentaje válido"); return; }
    const assignedAmount = Math.round((ffSuggestion.amount / ffSuggestion.pct) * pct * 100) / 100;
    if (assignedAmount <= 0) { toast.error("El monto calculado debe ser mayor a 0"); return; }
    setSaving(true);
    const { error } = await supabase.from("fun_fund_transactions").insert({
      user_id: ffSuggestion.userId,
      type: "ingreso",
      amount: assignedAmount,
      currency: ffSuggestion.currency,
      description: ffSuggestion.description,
      date: ffSuggestion.date,
    });
    setSaving(false);
    if (error) { toast.error("Error al asignar al Fun Fund"); return; }
    toast.success(`AR$ ${assignedAmount.toLocaleString("es-AR")} asignados al Fun Fund`);
    setFfModalOpen(false);
    setFfSuggestion(null);
  }

  async function handleDelete(id: string, tipo: "ingreso" | "egreso") {
    const table = tipo === "ingreso" ? "ingresos" : "egresos";
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) { toast.error("Error al eliminar"); return; }
    toast.success("Movimiento eliminado");
    fetchData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Flujo de Caja</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">Ingresos y egresos en ARS y USD</p>
        </div>
        <button
          onClick={() => setFormOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus size={15} />
          Nuevo Movimiento
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-4 text-muted-foreground">
          <Loader2 size={16} className="animate-spin" /> Cargando...
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "Total Ingresos", arsVal: totalIngARS, usdVal: totalIngUSD, up: true },
              { label: "Total Egresos", arsVal: totalEgrARS, usdVal: totalEgrUSD, up: false },
              { label: "Flujo Neto", arsVal: netoARS, usdVal: netoUSD, up: netoARS >= 0 },
            ].map(k => (
              <div key={k.label} className="rounded-xl border border-border bg-card p-5">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{k.label}</p>
                <p className={cn("mt-3 text-2xl font-bold tracking-tight", k.label === "Flujo Neto" && netoARS < 0 ? "text-destructive" : "text-foreground")}>
                  {fmt(k.arsVal, "ARS")}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{fmt(k.usdVal, "USD")}</p>
                <div className="mt-2 flex items-center gap-1">
                  {k.up ? <ArrowUpRight size={13} className="text-primary" /> : <ArrowDownRight size={13} className="text-destructive" />}
                  <span className={cn("text-xs font-medium", k.up ? "text-primary" : "text-destructive")}>
                    {k.label === "Total Ingresos" ? `${ingresos.length} registros` : k.label === "Total Egresos" ? `${egresos.length} registros` : `${ingresos.length + egresos.length} movimientos`}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">Ingresos vs Egresos — últimas 6 semanas (ARS)</h2>
                <div className="flex gap-4 text-xs">
                  <span className="flex items-center gap-1.5 text-muted-foreground"><span className="h-2 w-2 rounded-full bg-primary" />Ingresos</span>
                  <span className="flex items-center gap-1.5 text-muted-foreground"><span className="h-2 w-2 rounded-full bg-destructive" />Egresos</span>
                </div>
              </div>
              <div className="flex h-40 items-end gap-2">
                {weeks.map((w, i) => (
                  <div key={i} className="flex flex-1 items-end gap-0.5">
                    <div className="flex-1 rounded-t-sm bg-primary/60 transition-all" style={{ height: `${(w.ing / maxBar) * 100}%`, minHeight: w.ing > 0 ? "4px" : "0" }} />
                    <div className="flex-1 rounded-t-sm bg-destructive/50 transition-all" style={{ height: `${(w.egr / maxBar) * 100}%`, minHeight: w.egr > 0 ? "4px" : "0" }} />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
                {weeks.map(w => <span key={w.label}>{w.label}</span>)}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="mb-4 text-sm font-semibold text-foreground">Resumen por Divisa</h2>
              <div className="space-y-5">
                {[
                  { label: "ARS", ing: totalIngARS, egr: totalEgrARS, neto: netoARS, cur: "ARS" },
                  { label: "USD", ing: totalIngUSD, egr: totalEgrUSD, neto: netoUSD, cur: "USD" },
                ].map(d => (
                  <div key={d.label}>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{d.label}</p>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Ingresos</span>
                        <span className="font-semibold text-primary">{fmt(d.ing, d.cur)}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Egresos</span>
                        <span className="font-semibold text-destructive">{fmt(d.egr, d.cur)}</span>
                      </div>
                      <div className="flex justify-between border-t border-border pt-1.5 text-xs">
                        <span className="font-medium text-muted-foreground">Neto</span>
                        <span className={cn("font-bold", d.neto >= 0 ? "text-primary" : "text-destructive")}>{fmt(d.neto, d.cur)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1 rounded-lg bg-secondary p-1">
              {(["todos", "ingreso", "egreso"] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "rounded-md px-4 py-1.5 text-xs font-medium transition-colors",
                    filter === f ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {f === "todos" ? "Todos" : f === "ingreso" ? "Ingresos" : "Egresos"}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
              <input
                placeholder="Buscar movimiento..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-44 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-sm font-semibold text-foreground">Movimientos ({movements.length})</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px]">
                <thead>
                  <tr className="border-b border-border">
                    {["Fecha", "Descripción", "Tipo", "Moneda", "Monto", ""].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {movements.length === 0 ? (
                    <tr><td colSpan={6} className="px-5 py-10 text-center text-sm text-muted-foreground">Sin movimientos — agregá tu primer registro</td></tr>
                  ) : movements.map(m => (
                    <tr key={m.id + m.tipo} className="transition-colors hover:bg-secondary/30">
                      <td className="px-5 py-3.5 text-xs tabular-nums text-muted-foreground">{fmtDate(m.date)}</td>
                      <td className="px-5 py-3.5 text-sm text-foreground">{m.description ?? "—"}</td>
                      <td className="px-5 py-3.5">
                        <span className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          m.tipo === "ingreso" ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"
                        )}>
                          {m.tipo === "ingreso" ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                          {m.tipo === "ingreso" ? "Ingreso" : "Egreso"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-muted-foreground">{m.currency}</td>
                      <td className={cn("px-5 py-3.5 text-sm font-semibold tabular-nums", m.tipo === "ingreso" ? "text-primary" : "text-destructive")}>
                        {m.tipo === "ingreso" ? "+" : "-"}{fmt(m.amount, m.currency)}
                      </td>
                      <td className="px-5 py-3.5">
                        <button onClick={() => handleDelete(m.id, m.tipo)} className="rounded p-1 text-muted-foreground transition-colors hover:text-destructive">
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Nuevo Movimiento</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                value={form.tipo}
                onChange={e => setForm({ ...form, tipo: e.target.value as "ingreso" | "egreso" })}
              >
                <option value="ingreso">Ingreso</option>
                <option value="egreso">Egreso</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mov-desc">Descripción</Label>
              <Input id="mov-desc" placeholder="Ej: Venta ropa dama" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Monto</Label>
                <Input type="number" min="0.01" step="0.01" placeholder="0.00" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Moneda</Label>
                <select
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  value={form.currency}
                  onChange={e => setForm({ ...form, currency: e.target.value as Currency })}
                >
                  <option value="ARS">ARS — Pesos</option>
                  <option value="USD">USD — Dólares</option>
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Fecha</Label>
              <Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setFormOpen(false)} disabled={saving}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 size={14} className="animate-spin mr-1" />}
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Fun Fund allocation modal */}
      <Dialog open={ffModalOpen} onOpenChange={open => { if (!open) { setFfModalOpen(false); setFfSuggestion(null); } }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Smile size={16} className="text-[#ddb7ff]" />
              ¿Asignar al Fun Fund?
            </DialogTitle>
          </DialogHeader>
          {ffSuggestion && (
            <div className="space-y-4">
              <div className="rounded-lg border border-[#ddb7ff]/30 bg-[#ddb7ff]/5 p-4">
                <p className="text-xs text-muted-foreground mb-1">Monto del ingreso</p>
                <p className="text-lg font-bold text-foreground">
                  {ffSuggestion.currency === "USD" ? "U$ " : "AR$ "}
                  {(ffSuggestion.amount / (ffSuggestion.pct / 100)).toLocaleString("es-AR", { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ff-pct-assign">% a asignar al Fun Fund</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="ff-pct-assign"
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={ffPct}
                    onChange={e => setFfPct(e.target.value)}
                    className="w-24"
                  />
                  <span className="text-sm text-muted-foreground">%</span>
                  <span className="ml-auto text-sm font-bold text-[#ddb7ff]">
                    = {ffSuggestion.currency === "USD" ? "U$ " : "AR$ "}
                    {(Math.round((ffSuggestion.amount / ffSuggestion.pct) * parseFloat(ffPct || "0") * 100) / 100).toLocaleString("es-AR", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Este monto se sumará al balance de tu Fun Fund y se usará para calcular el progreso de tus deseos.
              </p>
            </div>
          )}
          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => { setFfModalOpen(false); setFfSuggestion(null); }} disabled={saving}>
              Omitir
            </Button>
            <Button onClick={handleFfAssign} disabled={saving} className="bg-[#ddb7ff] text-black hover:bg-[#ddb7ff]/80">
              {saving && <Loader2 size={14} className="animate-spin mr-1" />}
              Asignar al Fun Fund
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
