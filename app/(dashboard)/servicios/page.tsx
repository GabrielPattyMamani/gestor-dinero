"use client";

import { useEffect, useState, useMemo } from "react";
import { Plus, AlertTriangle, Clock, CheckCircle2, XCircle, Loader2, Trash2, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import type { Servicio, Currency } from "@/types";

const supabase = createClient();

function fmt(amount: number, currency: string) {
  return (currency === "USD" ? "U$ " : "$ ") + amount.toLocaleString("es-AR", { minimumFractionDigits: 2 });
}

function fmtDate(s: string | null) {
  if (!s) return "Sin fecha";
  const [y, m, d] = s.split("T")[0].split("-");
  return `${d}/${m}/${y}`;
}

function getDias(due_date: string | null): number | null {
  if (!due_date) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const due = new Date(due_date + "T00:00:00");
  return Math.floor((due.getTime() - today.getTime()) / 86400000);
}

function addOneMonth(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  d.setMonth(d.getMonth() + 1);
  return d.toISOString().split("T")[0];
}

type EstadoUI = "activo" | "proximo" | "vencido";

function getEstado(s: Servicio): EstadoUI {
  if (!s.due_date || s.status === "pagado") return "activo";
  const dias = getDias(s.due_date);
  if (dias === null) return "activo";
  if (dias < 0) return "vencido";
  if (dias <= 7) return "proximo";
  return "activo";
}

const estadoCfg: Record<EstadoUI, { label: string; icon: React.ElementType; textClass: string; bgClass: string; borderClass: string }> = {
  activo:  { label: "Activo",       icon: CheckCircle2, textClass: "text-primary",     bgClass: "bg-primary/10",    borderClass: "border-primary/20" },
  proximo: { label: "Vence pronto", icon: Clock,        textClass: "text-amber-400",  bgClass: "bg-amber-400/10", borderClass: "border-amber-400/20" },
  vencido: { label: "Vencido",      icon: XCircle,      textClass: "text-destructive", bgClass: "bg-destructive/10", borderClass: "border-destructive/30" },
};

const emptyForm = {
  name: "",
  amount: "",
  currency: "ARS" as Currency,
  due_date: "",
  description: "",
  recurrent: false,
};

export default function ServiciosPage() {
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  async function fetchData() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    const { data } = await supabase.from("servicios").select("*").eq("user_id", user.id).order("due_date", { ascending: true, nullsFirst: false });
    setServicios(data ?? []);
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  const activos  = servicios.filter(s => getEstado(s) === "activo");
  const proximos = servicios.filter(s => getEstado(s) === "proximo");
  const vencidos = servicios.filter(s => getEstado(s) === "vencido");
  const totalARS = servicios.filter(s => s.currency === "ARS" && s.status !== "pagado").reduce((sum, s) => sum + s.amount, 0);
  const totalUSD = servicios.filter(s => s.currency === "USD" && s.status !== "pagado").reduce((sum, s) => sum + s.amount, 0);

  async function handleSave() {
    if (!form.name.trim()) { toast.error("Ingresá el nombre del servicio"); return; }
    const amount = parseFloat(form.amount.replace(",", "."));
    if (!amount || amount <= 0) { toast.error("Ingresá un monto válido"); return; }
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return; }
    const { error } = await supabase.from("servicios").insert({
      user_id: user.id,
      name: form.name.trim(),
      amount,
      currency: form.currency,
      due_date: form.due_date || null,
      description: form.description.trim() || null,
      status: "pendiente",
      recurrent: form.recurrent,
    });
    setSaving(false);
    if (error) { toast.error("Error al guardar"); return; }
    toast.success("Servicio registrado");
    setFormOpen(false);
    setForm(emptyForm);
    fetchData();
  }

  async function handlePagar(s: Servicio) {
    const updates: Partial<Servicio> = { status: "pagado", paid_at: new Date().toISOString() };
    const { error } = await supabase.from("servicios").update(updates).eq("id", s.id);
    if (error) { toast.error("Error al actualizar"); return; }
    toast.success("Servicio marcado como pagado");
    fetchData();
  }

  async function handleRenovar(s: Servicio) {
    if (!s.due_date) { toast.error("El servicio no tiene fecha de vencimiento"); return; }
    const newDate = addOneMonth(s.due_date);
    const { error } = await supabase.from("servicios").update({ due_date: newDate, status: "pendiente", paid_at: null }).eq("id", s.id);
    if (error) { toast.error("Error al renovar"); return; }
    toast.success(`Servicio renovado hasta ${fmtDate(newDate)}`);
    fetchData();
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("servicios").delete().eq("id", id);
    if (error) { toast.error("Error al eliminar"); return; }
    toast.success("Servicio eliminado");
    fetchData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Servicios</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">Seguimiento de suscripciones con vencimientos y alertas</p>
        </div>
        <button
          onClick={() => setFormOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus size={15} />
          Nuevo Servicio
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-4 text-muted-foreground"><Loader2 size={16} className="animate-spin" /> Cargando...</div>
      ) : (
        <>
          {vencidos.length > 0 && (
            <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4">
              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-destructive" />
              <div>
                <p className="text-sm font-semibold text-destructive">
                  {vencidos.length} {vencidos.length === 1 ? "servicio vencido" : "servicios vencidos"}
                </p>
                <p className="mt-0.5 text-xs text-destructive/70">{vencidos.map(s => s.name).join(", ")}</p>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Servicios activos",   value: String(activos.length),  ok: true },
              { label: "Vence esta semana",   value: String(proximos.length), warn: proximos.length > 0 },
              { label: "Vencidos",            value: String(vencidos.length), alert: vencidos.length > 0 },
              { label: "Costo mensual ARS",   value: fmt(totalARS, "ARS") },
            ].map(r => (
              <div key={r.label} className={cn("rounded-xl border bg-card p-5",
                r.alert ? "border-destructive/30" : r.warn ? "border-amber-500/20" : r.ok ? "border-primary/20" : "border-border"
              )}>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{r.label}</p>
                <p className={cn("mt-3 text-2xl font-bold tracking-tight",
                  r.alert ? "text-destructive" : r.warn ? "text-amber-400" : r.ok ? "text-primary" : "text-foreground"
                )}>{r.value}</p>
              </div>
            ))}
          </div>

          {servicios.length === 0 ? (
            <div className="rounded-xl border border-border bg-card px-5 py-12 text-center text-sm text-muted-foreground">
              Sin servicios — agregá tu primera suscripción
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {servicios.map(s => {
                const estado = getEstado(s);
                const cfg = estadoCfg[estado];
                const Icon = cfg.icon;
                const dias = getDias(s.due_date);
                return (
                  <div key={s.id} className={cn("rounded-xl border bg-card p-5 transition-colors", cfg.borderClass)}>
                    <div className="mb-4 flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl", cfg.bgClass)}>
                          <Zap size={16} className={cfg.textClass} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground">{s.name}</p>
                          <p className="text-xs text-muted-foreground">{s.description ?? "Sin descripción"}</p>
                        </div>
                      </div>
                      <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold", cfg.bgClass, cfg.textClass)}>
                        <Icon size={10} />{cfg.label}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-xs text-muted-foreground">Costo</span>
                        <span className="text-sm font-bold text-foreground">{fmt(s.amount, s.currency)} <span className="text-xs font-normal text-muted-foreground">{s.currency}</span></span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs text-muted-foreground">Vencimiento</span>
                        <span className="text-xs font-medium text-foreground">{fmtDate(s.due_date)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs text-muted-foreground">Recurrente</span>
                        <span className={cn("text-xs font-semibold", s.recurrent ? "text-primary" : "text-muted-foreground")}>
                          {s.recurrent ? "Sí" : "No"}
                        </span>
                      </div>
                    </div>
                    {dias !== null && (
                      <div className={cn("mt-4 rounded-lg px-3 py-2 text-xs",
                        dias < 0 ? "bg-destructive/10 text-destructive" : dias <= 7 ? "bg-amber-400/10 text-amber-400" : "bg-secondary text-muted-foreground"
                      )}>
                        {dias < 0 ? `Vencido hace ${Math.abs(dias)} día(s)` : dias === 0 ? "Vence hoy" : `Vence en ${dias} día(s)`}
                      </div>
                    )}
                    <div className="mt-3 flex gap-2">
                      {s.status === "pendiente" && (
                        <button onClick={() => handlePagar(s)} className="flex-1 rounded-lg border border-border py-1.5 text-[11px] font-medium text-muted-foreground hover:border-primary/40 hover:text-primary">
                          Pagar
                        </button>
                      )}
                      {s.due_date && (
                        <button onClick={() => handleRenovar(s)} className="flex-1 rounded-lg border border-border py-1.5 text-[11px] font-medium text-muted-foreground hover:border-primary/40 hover:text-primary">
                          Renovar
                        </button>
                      )}
                      <button onClick={() => handleDelete(s.id)} className="rounded-lg border border-border px-2 py-1.5 text-[11px] font-medium text-muted-foreground hover:border-destructive/40 hover:text-destructive">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-4 text-sm font-semibold text-foreground">Resumen de Costos</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-secondary p-4">
                <p className="text-xs text-muted-foreground">Total en ARS</p>
                <p className="mt-1 text-xl font-bold text-foreground">{fmt(totalARS, "ARS")}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">{servicios.filter(s => s.currency === "ARS").length} servicios</p>
              </div>
              <div className="rounded-lg bg-secondary p-4">
                <p className="text-xs text-muted-foreground">Total en USD</p>
                <p className="mt-1 text-xl font-bold text-foreground">{fmt(totalUSD, "USD")}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">{servicios.filter(s => s.currency === "USD").length} servicios</p>
              </div>
              <div className="rounded-lg bg-secondary p-4">
                <p className="text-xs text-muted-foreground">Total servicios</p>
                <p className="mt-1 text-xl font-bold text-foreground">{servicios.length}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">{activos.length} activos · {vencidos.length} vencidos</p>
              </div>
            </div>
          </div>
        </>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Nuevo Servicio</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="s-name">Nombre del servicio</Label>
              <Input id="s-name" placeholder="Ej: Internet Fibra" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-desc">Descripción (opcional)</Label>
              <Input id="s-desc" placeholder="Ej: Telecom 300MB" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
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
              <Label>Próximo vencimiento (opcional)</Label>
              <Input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.recurrent} onChange={e => setForm({ ...form, recurrent: e.target.checked })} className="rounded" />
              <span className="text-sm text-foreground">Servicio recurrente</span>
            </label>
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
