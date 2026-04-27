"use client";

import { useEffect, useState } from "react";
import { Smile, Plus, TrendingUp, ArrowDownRight, Settings, Loader2, Trash2, Gift, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import type { FunFundTransaction, FunFundConfig, FunFundWish, Currency } from "@/types";

const supabase = createClient();

function fmt(amount: number, currency: string) {
  return (currency === "USD" ? "U$ " : "AR$ ") + Math.abs(amount).toLocaleString("es-AR", { minimumFractionDigits: 2 });
}

function fmtDate(s: string) {
  const [y, m, d] = s.split("T")[0].split("-");
  return `${d}/${m}/${y}`;
}

function todayStr() { return new Date().toISOString().split("T")[0]; }

function isThisMonth(dateStr: string) {
  const now = new Date();
  const d = new Date(dateStr);
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

/** Calcula el progreso acumulativo de cada deseo contra el balance disponible */
function calcWishProgress(wishes: FunFundWish[], balanceARS: number, balanceUSD: number) {
  let remainingARS = balanceARS;
  let remainingUSD = balanceUSD;
  return wishes.map(w => {
    const remaining = w.currency === "ARS" ? remainingARS : remainingUSD;
    const pct = Math.min(100, remaining >= w.target_amount ? 100 : Math.round((remaining / w.target_amount) * 100));
    const covered = Math.min(remaining, w.target_amount);
    if (w.currency === "ARS") remainingARS -= covered;
    else remainingUSD -= covered;
    return { ...w, pct, covered, reached: pct >= 100 };
  });
}

const emptyTxForm = {
  type: "egreso" as "ingreso" | "egreso",
  amount: "",
  currency: "ARS" as Currency,
  description: "",
  date: todayStr(),
};

const emptyWishForm = {
  name: "",
  target_amount: "",
  currency: "ARS" as Currency,
};

export default function FunFundPage() {
  const [transactions, setTransactions] = useState<FunFundTransaction[]>([]);
  const [config, setConfig] = useState<FunFundConfig | null>(null);
  const [wishes, setWishes] = useState<FunFundWish[]>([]);
  const [loading, setLoading] = useState(true);
  const [txFormOpen, setTxFormOpen] = useState(false);
  const [cfgFormOpen, setCfgFormOpen] = useState(false);
  const [wishFormOpen, setWishFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [txForm, setTxForm] = useState(emptyTxForm);
  const [cfgPct, setCfgPct] = useState("10");
  const [wishForm, setWishForm] = useState(emptyWishForm);

  async function fetchData() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    const [{ data: txs }, { data: cfg }, { data: ws }] = await Promise.all([
      supabase.from("fun_fund_transactions").select("*").eq("user_id", user.id).order("date", { ascending: false }),
      supabase.from("fun_fund_config").select("*").eq("user_id", user.id).maybeSingle(),
      supabase.from("fun_fund_wishes").select("*").eq("user_id", user.id).order("priority").order("created_at"),
    ]);
    setTransactions(txs ?? []);
    setConfig(cfg ?? null);
    setWishes(ws ?? []);
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  const balanceARS = transactions.filter(t => t.currency === "ARS").reduce((s, t) => t.type === "ingreso" ? s + t.amount : s - t.amount, 0);
  const balanceUSD = transactions.filter(t => t.currency === "USD").reduce((s, t) => t.type === "ingreso" ? s + t.amount : s - t.amount, 0);

  const estesMesEgrARS = transactions.filter(t => t.currency === "ARS" && t.type === "egreso" && isThisMonth(t.date)).reduce((s, t) => s + t.amount, 0);
  const totalIngARS = transactions.filter(t => t.currency === "ARS" && t.type === "ingreso").reduce((s, t) => s + t.amount, 0);
  const pctUsado = totalIngARS > 0 ? Math.min(100, Math.round((estesMesEgrARS / totalIngARS) * 100)) : 0;

  const wishProgress = calcWishProgress(wishes, Math.max(0, balanceARS), Math.max(0, balanceUSD));

  const monthBars = Array.from({ length: 4 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (3 - i));
    const yr = d.getFullYear(), mo = d.getMonth();
    const egr = transactions
      .filter(t => t.currency === "ARS" && t.type === "egreso")
      .filter(t => { const dt = new Date(t.date); return dt.getFullYear() === yr && dt.getMonth() === mo; })
      .reduce((s, t) => s + t.amount, 0);
    return { label: d.toLocaleString("es-AR", { month: "short" }), egr };
  });
  const maxBar = Math.max(...monthBars.map(b => b.egr), 1);

  async function handleSaveTx() {
    const amount = parseFloat(txForm.amount.replace(",", "."));
    if (!amount || amount <= 0) { toast.error("Ingresá un monto válido"); return; }
    if (!txForm.date) { toast.error("Ingresá una fecha"); return; }
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return; }
    const { error } = await supabase.from("fun_fund_transactions").insert({
      user_id: user.id,
      type: txForm.type,
      amount,
      currency: txForm.currency,
      description: txForm.description.trim() || null,
      date: txForm.date,
    });
    setSaving(false);
    if (error) { toast.error("Error al guardar"); return; }
    toast.success(txForm.type === "ingreso" ? "Fondos añadidos" : "Gasto registrado");
    setTxFormOpen(false);
    setTxForm(emptyTxForm);
    fetchData();
  }

  async function handleSaveConfig() {
    const pct = parseFloat(cfgPct.replace(",", "."));
    if (isNaN(pct) || pct < 0 || pct > 100) { toast.error("El porcentaje debe estar entre 0 y 100"); return; }
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return; }
    const { error } = await supabase.from("fun_fund_config").upsert(
      { user_id: user.id, monthly_percentage: pct },
      { onConflict: "user_id" }
    );
    setSaving(false);
    if (error) { toast.error("Error al guardar configuración"); return; }
    toast.success("Configuración guardada");
    setCfgFormOpen(false);
    fetchData();
  }

  async function handleSaveWish() {
    if (!wishForm.name.trim()) { toast.error("Ingresá un nombre"); return; }
    const target = parseFloat(wishForm.target_amount.replace(",", "."));
    if (!target || target <= 0) { toast.error("Ingresá un precio válido"); return; }
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return; }
    const nextPriority = wishes.length > 0 ? Math.max(...wishes.map(w => w.priority)) + 1 : 0;
    const { error } = await supabase.from("fun_fund_wishes").insert({
      user_id: user.id,
      name: wishForm.name.trim(),
      target_amount: target,
      currency: wishForm.currency,
      priority: nextPriority,
    });
    setSaving(false);
    if (error) { toast.error("Error al guardar"); return; }
    toast.success("Deseo agregado");
    setWishFormOpen(false);
    setWishForm(emptyWishForm);
    fetchData();
  }

  async function handleDeleteWish(id: string) {
    const { error } = await supabase.from("fun_fund_wishes").delete().eq("id", id);
    if (error) { toast.error("Error al eliminar"); return; }
    toast.success("Deseo eliminado");
    fetchData();
  }

  async function handleDeleteTx(id: string) {
    const { error } = await supabase.from("fun_fund_transactions").delete().eq("id", id);
    if (error) { toast.error("Error al eliminar"); return; }
    toast.success("Movimiento eliminado");
    fetchData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Fondo de Diversión</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">Ahorro para gastos recreativos sin afectar el flujo principal</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setCfgPct(String(config?.monthly_percentage ?? 10)); setCfgFormOpen(true); }}
            className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <Settings size={14} />
            <span className="hidden sm:inline">Configurar</span>
          </button>
          <button
            onClick={() => setWishFormOpen(true)}
            className="flex items-center gap-2 rounded-lg border border-[#ddb7ff]/40 bg-[#ddb7ff]/10 px-3 py-2 text-sm font-medium text-[#ddb7ff] hover:bg-[#ddb7ff]/20"
          >
            <Gift size={14} />
            Agregar Deseo
          </button>
          <button
            onClick={() => setTxFormOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus size={15} />
            Movimiento
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-4 text-muted-foreground"><Loader2 size={16} className="animate-spin" /> Cargando...</div>
      ) : (
        <>
          {/* Balance header */}
          <div className="rounded-xl border border-[#ddb7ff]/30 bg-gradient-to-br from-[#ddb7ff]/10 via-card to-card p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ddb7ff]/20">
                <Smile size={20} className="text-[#ddb7ff]" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Balance Fun Fund (ARS)</p>
                <p className={cn("text-3xl font-bold tracking-tight", balanceARS < 0 ? "text-destructive" : "text-foreground")}>
                  {fmt(balanceARS, "ARS")}
                </p>
              </div>
            </div>

            <div className="mb-3">
              <div className="mb-2 flex justify-between text-xs">
                <span className="text-muted-foreground">Gastado este mes</span>
                <span className="font-semibold text-foreground">{fmt(estesMesEgrARS, "ARS")} / {fmt(totalIngARS, "ARS")} acumulado</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full bg-[#ddb7ff] transition-all" style={{ width: `${pctUsado}%` }} />
              </div>
              <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
                <span>{pctUsado}% gastado este mes</span>
                <span>{balanceARS >= 0 ? fmt(balanceARS, "ARS") + " disponible" : "Balance negativo"}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                { label: "Ingresado", value: fmt(totalIngARS, "ARS"), icon: TrendingUp, c: "text-primary" },
                { label: "Gastado total", value: fmt(transactions.filter(t => t.currency === "ARS" && t.type === "egreso").reduce((s, t) => s + t.amount, 0), "ARS"), icon: ArrowDownRight, c: "text-destructive" },
                { label: "Balance USD", value: fmt(balanceUSD, "USD"), icon: Smile, c: "text-[#ddb7ff]" },
              ].map(s => {
                const Icon = s.icon;
                return (
                  <div key={s.label} className="rounded-lg border border-border bg-card/60 p-3 text-center">
                    <Icon size={14} className={cn("mx-auto mb-1", s.c)} />
                    <p className="text-sm font-bold text-foreground">{s.value}</p>
                    <p className="text-[10px] text-muted-foreground">{s.label}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Lista de Deseos */}
          <div className="rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <Gift size={15} className="text-[#ddb7ff]" />
                <h2 className="text-sm font-semibold text-foreground">Lista de Deseos</h2>
                <span className="rounded-full bg-[#ddb7ff]/10 px-2 py-0.5 text-[10px] font-medium text-[#ddb7ff]">{wishes.length}</span>
              </div>
              <button
                onClick={() => setWishFormOpen(true)}
                className="flex items-center gap-1.5 text-xs font-medium text-[#ddb7ff] hover:text-[#ddb7ff]/80"
              >
                <Plus size={12} /> Agregar
              </button>
            </div>

            {wishes.length === 0 ? (
              <div className="flex flex-col items-center gap-3 px-5 py-10 text-center">
                <Gift size={28} className="text-[#ddb7ff]/40" />
                <p className="text-sm text-muted-foreground">Sin deseos cargados — agregá lo que querés comprar</p>
                <button
                  onClick={() => setWishFormOpen(true)}
                  className="flex items-center gap-1.5 rounded-lg border border-[#ddb7ff]/30 px-3 py-1.5 text-xs font-medium text-[#ddb7ff] hover:bg-[#ddb7ff]/10"
                >
                  <Plus size={12} /> Agregar primer deseo
                </button>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {wishProgress.map((w, idx) => (
                  <div key={w.id} className="px-5 py-4">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ddb7ff]/10 text-[10px] font-bold text-[#ddb7ff]">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">{w.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {fmt(w.covered, w.currency)} / {fmt(w.target_amount, w.currency)}
                            {w.reached && <span className="ml-2 text-primary font-medium">✓ Alcanzado</span>}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className={cn(
                          "text-sm font-bold tabular-nums",
                          w.reached ? "text-primary" : "text-foreground"
                        )}>
                          {w.pct}%
                        </span>
                        <button
                          onClick={() => handleDeleteWish(w.id)}
                          className="rounded p-1 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          w.reached ? "bg-primary" : "bg-[#ddb7ff]"
                        )}
                        style={{ width: `${w.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-border bg-card lg:col-span-2">
              <div className="border-b border-border px-5 py-4">
                <h2 className="text-sm font-semibold text-foreground">Historial ({transactions.length})</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px]">
                  <thead>
                    <tr className="border-b border-border">
                      {["Fecha", "Descripción", "Tipo", "Moneda", "Monto", ""].map(h => (
                        <th key={h} className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {transactions.length === 0 ? (
                      <tr><td colSpan={6} className="px-5 py-10 text-center text-sm text-muted-foreground">Sin movimientos — agregá fondos o un gasto</td></tr>
                    ) : transactions.map(t => (
                      <tr key={t.id} className="transition-colors hover:bg-secondary/30">
                        <td className="px-5 py-3.5 text-xs tabular-nums text-muted-foreground">{fmtDate(t.date)}</td>
                        <td className="px-5 py-3.5 text-sm text-foreground">{t.description ?? "—"}</td>
                        <td className="px-5 py-3.5">
                          <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                            t.type === "ingreso" ? "bg-primary/10 text-primary" : "bg-[#ddb7ff]/10 text-[#ddb7ff]"
                          )}>
                            {t.type === "ingreso" ? "Recarga" : "Gasto"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-xs font-semibold text-muted-foreground">{t.currency}</td>
                        <td className={cn("px-5 py-3.5 text-sm font-semibold tabular-nums",
                          t.type === "ingreso" ? "text-primary" : "text-destructive"
                        )}>
                          {t.type === "ingreso" ? "+" : "-"}{fmt(t.amount, t.currency)}
                        </td>
                        <td className="px-5 py-3.5">
                          <button onClick={() => handleDeleteTx(t.id)} className="rounded p-1 text-muted-foreground hover:text-destructive">
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="mb-4 text-sm font-semibold text-foreground">Gastos mensuales (ARS)</h2>
                <div className="flex h-24 items-end gap-2">
                  {monthBars.map((b, i) => (
                    <div key={i} className="flex flex-1 flex-col items-center gap-1">
                      <div className="relative w-full">
                        <div className="h-20 w-full overflow-hidden rounded-t-sm bg-secondary">
                          <div
                            className="absolute bottom-0 left-0 right-0 rounded-t-sm bg-[#ddb7ff]/60 transition-all"
                            style={{ height: `${(b.egr / maxBar) * 100}%` }}
                          />
                        </div>
                      </div>
                      <span className="text-[10px] text-muted-foreground">{b.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="mb-3 text-sm font-semibold text-foreground">Configuración</h2>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">% asignado por ingreso</span>
                    <span className="font-semibold text-foreground">{config?.monthly_percentage ?? 10}%</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Movimientos</span>
                    <span className="font-semibold text-foreground">{transactions.length}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Deseos cargados</span>
                    <span className="font-semibold text-foreground">{wishes.length}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Balance USD</span>
                    <span className={cn("font-semibold", balanceUSD >= 0 ? "text-primary" : "text-destructive")}>{fmt(balanceUSD, "USD")}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Transaction form */}
      <Dialog open={txFormOpen} onOpenChange={setTxFormOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Nuevo Movimiento</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                value={txForm.type}
                onChange={e => setTxForm({ ...txForm, type: e.target.value as "ingreso" | "egreso" })}
              >
                <option value="egreso">Gasto (sacar fondos)</option>
                <option value="ingreso">Recarga (agregar fondos)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ff-desc">Descripción (opcional)</Label>
              <Input id="ff-desc" placeholder="Ej: Cena restaurante" value={txForm.description} onChange={e => setTxForm({ ...txForm, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Monto</Label>
                <Input type="number" min="0.01" step="0.01" placeholder="0.00" value={txForm.amount} onChange={e => setTxForm({ ...txForm, amount: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Moneda</Label>
                <select
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  value={txForm.currency}
                  onChange={e => setTxForm({ ...txForm, currency: e.target.value as Currency })}
                >
                  <option value="ARS">ARS — Pesos</option>
                  <option value="USD">USD — Dólares</option>
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Fecha</Label>
              <Input type="date" value={txForm.date} onChange={e => setTxForm({ ...txForm, date: e.target.value })} />
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setTxFormOpen(false)} disabled={saving}>Cancelar</Button>
            <Button onClick={handleSaveTx} disabled={saving}>
              {saving && <Loader2 size={14} className="animate-spin mr-1" />}
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Wish form */}
      <Dialog open={wishFormOpen} onOpenChange={setWishFormOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Nuevo Deseo</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="wish-name">¿Qué querés comprar?</Label>
              <Input
                id="wish-name"
                placeholder="Ej: Auriculares Sony WH-1000XM5"
                value={wishForm.name}
                onChange={e => setWishForm({ ...wishForm, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Precio objetivo</Label>
                <Input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={wishForm.target_amount}
                  onChange={e => setWishForm({ ...wishForm, target_amount: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Moneda</Label>
                <select
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  value={wishForm.currency}
                  onChange={e => setWishForm({ ...wishForm, currency: e.target.value as Currency })}
                >
                  <option value="ARS">ARS — Pesos</option>
                  <option value="USD">USD — Dólares</option>
                </select>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Los deseos se ordenan por prioridad. El primero en la lista se llena antes que los siguientes.
            </p>
          </div>
          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setWishFormOpen(false)} disabled={saving}>Cancelar</Button>
            <Button onClick={handleSaveWish} disabled={saving}>
              {saving && <Loader2 size={14} className="animate-spin mr-1" />}
              Agregar Deseo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Config form */}
      <Dialog open={cfgFormOpen} onOpenChange={setCfgFormOpen}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader><DialogTitle>Configurar Fun Fund</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ff-pct">% sugerido por ingreso</Label>
              <Input id="ff-pct" type="number" min="0" max="100" step="0.5" placeholder="10" value={cfgPct} onChange={e => setCfgPct(e.target.value)} />
              <p className="text-xs text-muted-foreground">Al registrar un ingreso en Flujo de Caja, se te sugerirá asignar este porcentaje al Fun Fund.</p>
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setCfgFormOpen(false)} disabled={saving}>Cancelar</Button>
            <Button onClick={handleSaveConfig} disabled={saving}>
              {saving && <Loader2 size={14} className="animate-spin mr-1" />}
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
