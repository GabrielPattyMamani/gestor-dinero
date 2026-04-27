"use client";

import { useEffect, useState } from "react";
import { Wallet, Pencil, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import type { SaldoInicial } from "@/types";

function formatARS(n: number) {
  return "$ " + n.toLocaleString("es-AR", { minimumFractionDigits: 2 });
}
function formatUSD(n: number) {
  return "U$ " + n.toLocaleString("en-US", { minimumFractionDigits: 2 });
}

export function SaldoInicialCard() {
  const supabase = createClient();
  const [saldo, setSaldo] = useState<SaldoInicial | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formArs, setFormArs] = useState("");
  const [formUsd, setFormUsd] = useState("");

  async function fetchSaldo() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("saldo_inicial")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    setSaldo(data ?? null);
    setLoading(false);
  }

  useEffect(() => { fetchSaldo(); }, []);

  function openEdit() {
    setFormArs(saldo ? String(saldo.saldo_ars) : "0");
    setFormUsd(saldo ? String(saldo.saldo_usd) : "0");
    setOpen(true);
  }

  async function handleSave() {
    const ars = parseFloat(formArs.replace(",", ".")) || 0;
    const usd = parseFloat(formUsd.replace(",", ".")) || 0;

    if (ars < 0 || usd < 0) {
      toast.error("Los valores no pueden ser negativos");
      return;
    }

    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return; }

    const { error } = await supabase
      .from("saldo_inicial")
      .upsert(
        { user_id: user.id, saldo_ars: ars, saldo_usd: usd },
        { onConflict: "user_id" }
      );

    setSaving(false);

    if (error) {
      toast.error("Error al guardar el saldo inicial");
      return;
    }

    toast.success("Saldo inicial guardado");
    setOpen(false);
    fetchSaldo();
  }

  return (
    <>
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet size={14} className="text-primary" />
            <p className="text-sm font-semibold text-foreground">Saldo Inicial</p>
          </div>
          <button
            onClick={openEdit}
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            title="Editar saldo inicial"
          >
            <Pencil size={13} />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 size={12} className="animate-spin" />
            Cargando...
          </div>
        ) : saldo ? (
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-xs text-muted-foreground">Pesos (ARS)</span>
              <span className="text-xs font-semibold text-foreground tabular-nums">
                {formatARS(saldo.saldo_ars)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs text-muted-foreground">Dólares (USD)</span>
              <span className="text-xs font-semibold text-[#adc6ff] tabular-nums">
                {formatUSD(saldo.saldo_usd)}
              </span>
            </div>
          </div>
        ) : (
          <button
            onClick={openEdit}
            className="mt-1 text-xs font-medium text-primary hover:underline"
          >
            + Configurar saldo inicial
          </button>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Saldo Inicial</DialogTitle>
          </DialogHeader>
          <p className="text-xs text-muted-foreground -mt-2">
            Ingresá el dinero con el que arrancás. Podés actualizar estos valores en cualquier momento.
          </p>

          <div className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <Label htmlFor="saldo-ars">Pesos argentinos (ARS)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                <Input
                  id="saldo-ars"
                  type="number"
                  min="0"
                  step="0.01"
                  className="pl-7"
                  placeholder="0.00"
                  value={formArs}
                  onChange={(e) => setFormArs(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="saldo-usd">Dólares (USD)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">U$</span>
                <Input
                  id="saldo-usd"
                  type="number"
                  min="0"
                  step="0.01"
                  className="pl-8"
                  placeholder="0.00"
                  value={formUsd}
                  onChange={(e) => setFormUsd(e.target.value)}
                />
              </div>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={saving}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 size={14} className="animate-spin mr-1" /> : null}
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
