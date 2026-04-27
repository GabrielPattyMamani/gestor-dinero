"use client";

import { useEffect, useState, useRef } from "react";
import { Plus, Loader2, Trash2, Package, Search, ImageIcon, X, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import type { Mercaderia, Currency } from "@/types";

const supabase = createClient();

function fmt(amount: number, currency: string) {
  return (currency === "USD" ? "U$ " : "AR$ ") + amount.toLocaleString("es-AR", { minimumFractionDigits: 2 });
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

async function toWebP(file: File, maxPx = 1920, quality = 0.85): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  let { width, height } = bitmap;
  if (width > maxPx || height > maxPx) {
    const scale = maxPx / Math.max(width, height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      blob => (blob ? resolve(blob) : reject(new Error("WebP conversion failed"))),
      "image/webp",
      quality
    );
  });
}

const emptyForm = {
  description: "",
  amount: "",
  currency: "ARS" as Currency,
  date: todayStr(),
  notes: "",
};

export default function MercaderiaPage() {
  const [items, setItems] = useState<Mercaderia[]>([]);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Mercaderia | null>(null);
  const [saving, setSaving] = useState(false);
  const [converting, setConverting] = useState(false);
  const [form, setForm] = useState(emptyForm);
  // "existing" = signed URL from storage (no revocar), "new" = object URL (revocar al limpiar)
  const [previewSrc, setPreviewSrc] = useState<"existing" | "new" | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function fetchData() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    const { data } = await supabase
      .from("mercaderia")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false });
    const rows = data ?? [];
    setItems(rows);

    const withImages = rows.filter(i => i.image_url);
    if (withImages.length > 0) {
      const urls: Record<string, string> = {};
      await Promise.all(withImages.map(async item => {
        const { data: signed } = await supabase.storage
          .from("mercaderia")
          .createSignedUrl(item.image_url!, 3600);
        if (signed) urls[item.id] = signed.signedUrl;
      }));
      setSignedUrls(urls);
    } else {
      setSignedUrls({});
    }
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewSrc === "new" && preview) URL.revokeObjectURL(preview);
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setPreviewSrc("new");
  }

  function clearImage() {
    if (previewSrc === "new" && preview) URL.revokeObjectURL(preview);
    setImageFile(null);
    setPreview(null);
    setPreviewSrc(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function openNew() {
    setEditingItem(null);
    setForm(emptyForm);
    setImageFile(null);
    setPreview(null);
    setPreviewSrc(null);
    setFormOpen(true);
  }

  function openEdit(item: Mercaderia) {
    setEditingItem(item);
    setForm({
      description: item.description,
      amount: String(item.amount),
      currency: item.currency,
      date: item.date,
      notes: item.notes ?? "",
    });
    setImageFile(null);
    if (item.image_url && signedUrls[item.id]) {
      setPreview(signedUrls[item.id]);
      setPreviewSrc("existing");
    } else {
      setPreview(null);
      setPreviewSrc(null);
    }
    setFormOpen(true);
  }

  function handleFormClose() {
    if (previewSrc === "new" && preview) URL.revokeObjectURL(preview);
    setFormOpen(false);
    setEditingItem(null);
    setForm(emptyForm);
    setImageFile(null);
    setPreview(null);
    setPreviewSrc(null);
  }

  const filtered = items.filter(i =>
    !search || i.description.toLowerCase().includes(search.toLowerCase())
  );

  const totalARS = items.filter(i => i.currency === "ARS").reduce((s, i) => s + i.amount, 0);
  const totalUSD = items.filter(i => i.currency === "USD").reduce((s, i) => s + i.amount, 0);
  const esteMessARS = items
    .filter(i => i.currency === "ARS" && isThisMonth(i.date))
    .reduce((s, i) => s + i.amount, 0);

  async function handleSave() {
    if (!form.description.trim()) { toast.error("Ingresá una descripción"); return; }
    const amount = parseFloat(form.amount.replace(",", "."));
    if (!amount || amount < 0) { toast.error("Ingresá un monto válido"); return; }
    if (!form.date) { toast.error("Ingresá una fecha"); return; }

    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return; }

    // ── Determinar qué pasa con la imagen ──────────────────────
    let finalImagePath: string | null = editingItem?.image_url ?? null;

    if (imageFile) {
      // Nuevo archivo seleccionado → convertir, subir, borrar el anterior si existía
      try {
        setConverting(true);
        const webpBlob = await toWebP(imageFile);
        setConverting(false);
        const filename = `${user.id}/${crypto.randomUUID()}.webp`;
        const { error: uploadError } = await supabase.storage
          .from("mercaderia")
          .upload(filename, webpBlob, { contentType: "image/webp" });
        if (uploadError) {
          toast.error("Error al subir la imagen");
          setSaving(false);
          return;
        }
        if (editingItem?.image_url) {
          await supabase.storage.from("mercaderia").remove([editingItem.image_url]);
        }
        finalImagePath = filename;
      } catch {
        setConverting(false);
        toast.error("Error al convertir la imagen");
        setSaving(false);
        return;
      }
    } else if (previewSrc === null && editingItem?.image_url) {
      // El usuario quitó la imagen existente sin reemplazarla
      await supabase.storage.from("mercaderia").remove([editingItem.image_url]);
      finalImagePath = null;
    }
    // Si previewSrc === "existing" y no hay imageFile → conservar finalImagePath sin cambios

    const payload = {
      description: form.description.trim(),
      amount,
      currency: form.currency,
      date: form.date,
      notes: form.notes.trim() || null,
      image_url: finalImagePath,
    };

    const { error } = editingItem
      ? await supabase.from("mercaderia").update(payload).eq("id", editingItem.id)
      : await supabase.from("mercaderia").insert({ user_id: user.id, ...payload });

    setSaving(false);
    if (error) { toast.error("Error al guardar"); return; }
    toast.success(editingItem ? "Registro actualizado" : "Registro agregado");
    handleFormClose();
    fetchData();
  }

  async function handleDelete(item: Mercaderia) {
    if (item.image_url) {
      await supabase.storage.from("mercaderia").remove([item.image_url]);
    }
    const { error } = await supabase.from("mercaderia").delete().eq("id", item.id);
    if (error) { toast.error("Error al eliminar"); return; }
    toast.success("Registro eliminado");
    fetchData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Mercadería</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">Registro de compras y facturas</p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus size={15} />
          Nueva Compra
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-4 text-muted-foreground">
          <Loader2 size={16} className="animate-spin" /> Cargando...
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total registros", value: String(items.length),   sub: "facturas / compras" },
              { label: "Valor total ARS", value: fmt(totalARS, "ARS"),   sub: `${items.filter(i => i.currency === "ARS").length} registros` },
              { label: "Valor total USD", value: fmt(totalUSD, "USD"),   sub: `${items.filter(i => i.currency === "USD").length} registros` },
              { label: "Este mes (ARS)",  value: fmt(esteMessARS, "ARS"), sub: `${items.filter(i => isThisMonth(i.date)).length} registros` },
            ].map(k => (
              <div key={k.label} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{k.label}</p>
                  <Package size={14} className="text-muted-foreground" />
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight text-foreground">{k.value}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{k.sub}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
              <h2 className="text-sm font-semibold text-foreground">Registros ({filtered.length})</h2>
              <div className="flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-1.5">
                <Search size={13} className="text-muted-foreground" />
                <input
                  placeholder="Buscar..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-40 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr className="border-b border-border">
                    {["Factura", "Fecha", "Descripción", "Moneda", "Monto", "Notas", ""].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-10 text-center text-sm text-muted-foreground">
                        Sin registros — agregá tu primera compra
                      </td>
                    </tr>
                  ) : filtered.map(item => (
                    <tr key={item.id} className="transition-colors hover:bg-secondary/30">
                      <td className="px-5 py-3.5">
                        {signedUrls[item.id] ? (
                          <button onClick={() => setLightbox(signedUrls[item.id])} className="group">
                            <img
                              src={signedUrls[item.id]}
                              alt="factura"
                              className="h-10 w-10 rounded-md object-cover ring-1 ring-border transition-all group-hover:ring-primary"
                            />
                          </button>
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-secondary">
                            <ImageIcon size={14} className="text-muted-foreground/40" />
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs tabular-nums text-muted-foreground">{fmtDate(item.date)}</td>
                      <td className="px-5 py-3.5 text-sm font-medium text-foreground">{item.description}</td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                          {item.currency}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-sm font-semibold tabular-nums text-foreground">
                        {fmt(item.amount, item.currency)}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted-foreground">{item.notes ?? "—"}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEdit(item)}
                            className="rounded p-1 text-muted-foreground transition-colors hover:text-foreground"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            onClick={() => handleDelete(item)}
                            className="rounded p-1 text-muted-foreground transition-colors hover:text-destructive"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Create / Edit form */}
      <Dialog open={formOpen} onOpenChange={open => { if (!open) handleFormClose(); }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{editingItem ? "Editar Compra" : "Nueva Compra / Factura"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="m-desc">Descripción</Label>
              <Input
                id="m-desc"
                placeholder="Ej: Factura proveedor telas"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Monto total</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })}
                />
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
              <Input
                type="date"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-notes">Notas (opcional)</Label>
              <Input
                id="m-notes"
                placeholder="Ej: Proveedor Textil Nord, factura A-0042"
                value={form.notes}
                onChange={e => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            {/* Image */}
            <div className="space-y-1.5">
              <Label>Foto de factura (opcional)</Label>
              {preview ? (
                <div className="relative w-full overflow-hidden rounded-lg border border-border">
                  <img
                    src={preview}
                    alt="preview"
                    className="max-h-40 w-full object-contain bg-secondary/30"
                  />
                  <button
                    onClick={clearImage}
                    type="button"
                    className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-background/80 text-muted-foreground hover:text-destructive"
                  >
                    <X size={13} />
                  </button>
                  <div className="flex items-center justify-between border-t border-border px-3 py-1.5">
                    <span className="text-[10px] text-muted-foreground">
                      {previewSrc === "new" ? "Se convertirá a WebP antes de guardar" : "Imagen actual — reemplazá o quitá si querés cambiarla"}
                    </span>
                    {previewSrc === "existing" && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-[10px] text-primary hover:underline"
                      >
                        Reemplazar
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center gap-2 rounded-lg border border-dashed border-border bg-secondary/20 py-6 text-muted-foreground transition-colors hover:border-primary/50 hover:bg-primary/5 hover:text-foreground"
                >
                  <ImageIcon size={20} />
                  <span className="text-xs">Hacé clic para adjuntar imagen</span>
                  <span className="text-[10px] text-muted-foreground/60">JPG, PNG, HEIC — se convierte a WebP automáticamente</span>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={handleFormClose} disabled={saving}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving || converting}>
              {(saving || converting) && <Loader2 size={14} className="animate-spin mr-1" />}
              {converting ? "Convirtiendo..." : editingItem ? "Guardar cambios" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            onClick={() => setLightbox(null)}
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X size={16} />
          </button>
          <img
            src={lightbox}
            alt="factura"
            className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain shadow-2xl"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
