"use client";

import { useEffect, useState, useMemo } from "react";
import { Plus, AlertCircle, Clock, CheckCircle2, XCircle, Loader2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import type { Deuda, Currency } from "@/types";

const supabase = createClient();

function fmt(amount: number, currency: string) {
  return (currency === "USD" ? "U$ " : "$ ") + amount.toLocaleString("es-AR", { minimumFractionDigits: 2 });
}

function fmtDate(s: string | null) {
  if (!s) return "Sin vencimiento";
  const [y, m, d] = s.split("T")[0].split("-");
  return `${d}/${m}/${y}`;
}

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

function getDiasRestantes(due_date: string | null): number | null {
  if (!due_date) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(due_date + "T00:00:00");
  return Math.floor((due.getTime() - today.getTime()) / 86400000);
}

type Estado = "pagado" | "vencida" | "proxima" | "vigente";

function getEstado(d: Deuda): Estado {
  if (d.status === "pagado") return "pagado";
  if (!d.due_date) return "vigente";
  const dias = getDiasRestantes(d.due_date);
  if (dias === null) return "vigente";
  if (dias < 0) return "vencida";
  if (dias <= 7) return "proxima";
  return "vigente";
}

const estadoCfg: Record<Estado, { label: string; icon: React.ElementType; textClass: string; bgClass: string }> = {
  pagado:  { label: "Pagado",  icon: CheckCircle2, textClass: "text-primary",     bgClass: "bg-primary/10" },
  vencida: { label: "Vencida", icon: XCircle,      textClass: "text-destructive", bgClass: "bg-destructive/10" },
  proxima: { label: "Próxima", icon: Clock,         textClass: "text-amber-400",  bgClass: "bg-amber-400/10" },
  vigente: { label: "Vigente", icon: CheckCircle2, textClass: "text-primary",     bgClass: "bg-primary/10" },
};

const emptyForm = {
  creditor: "",
  amount: "",
  currency: "ARS" as Currency,
  due_date: "",
  description: "",
};

type FilterTab = "todas" | "pendientes" | "pagadas";

export default function DeudasPage() {
  const [deudas, setDeudas] = useState<Deuda[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<FilterTab>("pendientes");
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  async function fetchData() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    const { data } = await supabase.from("deudas").select("*").eq("user_id", user.id).order("due_date", { ascending: true, nullsFirst: false });
    setDeudas(data ?? []);
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  const filtered = useMemo(() => {
    if (tab === "pendientes") return deudas.filter(d => d.status === "pendiente");
    if (tab === "pagadas") return deudas.filter(d => d.status === "pagado");
    return deudas;
  }, [deudas, tab]);

  const pendientes = deudas.filter(d => d.status === "pendiente");
  const vencidas = pendientes.filter(d => getEstado(d) === "vencida");
  const proximas = pendientes.filter(d => getEstado(d) === "proxima");
  const vigentes = pendientes.filter(d => getEstado(d) === "vigente");

  const totalPendienteARS = pendientes.filter(d => d.currency === "ARS").reduce((s, d) => s + d.amount, 0);
  const totalPendienteUSD = pendientes.filter(d => d.currency === "USD").reduce((s, d) => s + d.amount, 0);
  const totalVencidasARS = vencidas.filter(d => d.currency === "ARS").reduce((s, d) => s + d.amount, 0);

  async function handleSave() {
    if (!form.creditor.trim()) { toast.error("Ingresá el nombre del acreedor"); return; }
    const amount = parseFloat(form.amount.replace(",", "."));
    if (!amount || amount <= 0) { toast.error("Ingresá un monto válido"); return; }
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return; }
    const { error } = await supabase.from("deudas").insert({
      user_id: user.id,
      creditor: form.creditor.trim(),
      amount,
      currency: form.currency,
      due_date: form.due_date || null,
      description: form.description.trim() || null,
      status: "pendiente",
    });
    setSaving(false);
    if (error) { toast.error("Error al guardar"); return; }
    toast.success("Deuda registrada");
    setFormOpen(false);
    setForm(emptyForm);
    fetchData();
  }

  async function handlePagar(id: string) {
    const { error } = await supabase.from("deudas").update({ status: "pagado", paid_at: new Date().toISOString() }).eq("id", id);
    if (error) { toast.error("Error al actualizar"); return; }
    toast.success("Deuda marcada como pagada");
    fetchData();
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("deudas").delete().eq("id", id);
    if (error) { toast.error("Error al eliminar"); return; }
    toast.success("Deuda eliminada");
    fetchData();
  }

  const timeline = pendientes
    .filter(d => d.due_date)
    .sort((a, b) => (a.due_date ?? "").localeCompare(b.due_date ?? ""))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Gestión de Deudas</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">Control de deudas con vencimientos y estados</p>
        </div>
        <button
          onClick={() => setFormOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus size={15} />
          Nueva Deuda
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-4 text-muted-foreground"><Loader2 size={16} className="animate-spin" /> Cargando...</div>
      ) : (
        <>
          {vencidas.length > 0 && (
            <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4">
              <AlertCircle size={16} className="mt-0.5 shrink-0 text-destructive" />
              <div>
                <p className="text-sm font-semibold text-destructive">
                  {vencidas.length} {vencidas.length === 1 ? "deuda vencida requiere" : "deudas vencidas requieren"} atención inmediata
                </p>
                <p className="mt-0.5 text-xs text-destructive/70">
                  Total: {fmt(totalVencidasARS, "ARS")} · {vencidas.map(d => d.creditor).join(", ")}
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Pendiente ARS", value: fmt(totalPendienteARS, "ARS"), sub: `${pendientes.length} deudas` },
              { label: "Total Pendiente USD", value: fmt(totalPendienteUSD, "USD"), sub: `${pendientes.filter(d => d.currency === "USD").length} deudas` },
              { label: "Vencidas", value: String(vencidas.length), sub: vencidas.length > 0 ? fmt(totalVencidasARS, "ARS") : "Al día", alert: vencidas.length > 0 },
              { label: "Próximas (7 días)", value: String(proximas.length), sub: `${vigentes.length} vigentes`, warn: proximas.length > 0 },
            ].map(r => (
              <div key={r.label} className={cn("rounded-xl border bg-card p-5",
                r.alert ? "border-destructive/40" : r.warn ? "border-amber-500/30" : "border-border"
              )}>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{r.label}</p>
                <p className={cn("mt-3 text-2xl font-bold tracking-tight",
                  r.alert ? "text-destructive" : r.warn ? "text-amber-400" : "text-foreground"
                )}>{r.value}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{r.sub}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="text-sm font-semibold text-foreground">Deudas por Acreedor</h2>
              <div className="flex gap-1 rounded-lg bg-secondary p-1">
                {(["pendientes", "todas", "pagadas"] as FilterTab[]).map(f => (
                  <button key={f} onClick={() => setTab(f)}
                    className={cn("rounded-md px-3 py-1 text-xs font-medium transition-colors capitalize",
                      tab === f ? "bg-card text-foreground" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {f === "pendientes" ? "Pendientes" : f === "todas" ? "Todas" : "Pagadas"}
                  </button>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="border-b border-border">
                    {["Acreedor", "Concepto", "Monto", "Moneda", "Vencimiento", "Estado", ""].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={7} className="px-5 py-10 text-center text-sm text-muted-foreground">Sin deudas registradas</td></tr>
                  ) : filtered.map(d => {
                    const estado = getEstado(d);
                    const cfg = estadoCfg[estado];
                    const Icon = cfg.icon;
                    const dias = getDiasRestantes(d.due_date);
                    return (
                      <tr key={d.id} className="transition-colors hover:bg-secondary/30">
                        <td className="px-5 py-4 text-sm font-semibold text-foreground">{d.creditor}</td>
                        <td className="px-5 py-4 text-sm text-muted-foreground">{d.description ?? "—"}</td>
                        <td className="px-5 py-4 text-sm font-bold tabular-nums text-foreground">{fmt(d.amount, d.currency)}</td>
                        <td className="px-5 py-4">
                          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">{d.currency}</span>
                        </td>
                        <td className="px-5 py-4 text-sm tabular-nums text-foreground">
                          {fmtDate(d.due_date)}
                          {dias !== null && d.status === "pendiente" && (
                            <p className={cn("text-[10px]", dias < 0 ? "text-destructive" : dias <= 7 ? "text-amber-400" : "text-muted-foreground")}>
                              {dias < 0 ? `Vencida hace ${Math.abs(dias)} día(s)` : dias === 0 ? "Vence hoy" : `En ${dias} día(s)`}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold", cfg.bgClass, cfg.textClass)}>
                            <Icon size={11} />{cfg.label}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5">
                            {d.status === "pendiente" && (
                              <button onClick={() => handlePagar(d.id)} className="rounded-lg border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:border-primary hover:text-primary">
                                Pagar
                              </button>
                            )}
                            <button onClick={() => handleDelete(d.id)} className="rounded p-1 text-muted-foreground hover:text-destructive">
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {timeline.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="mb-4 text-sm font-semibold text-foreground">Próximos Vencimientos</h2>
              <div className="relative">
                <div className="absolute bottom-2 left-4 top-2 w-px bg-border" />
                <div className="space-y-4 pl-10">
                  {timeline.map(d => {
                    const estado = getEstado(d);
                    const cfg = estadoCfg[estado];
                    return (
                      <div key={d.id} className="relative">
                        <div className={cn("absolute -left-[33px] flex h-6 w-6 items-center justify-center rounded-full border-2 border-background",
                          estado === "vencida" ? "bg-destructive" : estado === "proxima" ? "bg-amber-400" : "bg-primary"
                        )} />
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-foreground">{d.creditor}</p>
                            <p className="text-xs text-muted-foreground">{fmtDate(d.due_date)} · {fmt(d.amount, d.currency)}</p>
                          </div>
                          <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", cfg.bgClass, cfg.textClass)}>{cfg.label}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Nueva Deuda</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="d-creditor">Acreedor / Proveedor</Label>
              <Input id="d-creditor" placeholder="Ej: Textil Nord SA" value={form.creditor} onChange={e => setForm({ ...form, creditor: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="d-desc">Concepto (opcional)</Label>
              <Input id="d-desc" placeholder="Ej: Compra tela temporada" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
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
              <Label>Fecha de vencimiento (opcional)</Label>
              <Input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} />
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
    </div>
  );
}
