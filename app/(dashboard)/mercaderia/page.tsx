import {
  Plus,
  Search,
  AlertTriangle,
  Package,
  TrendingDown,
  ImageIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const kpis = [
  { label: "Productos Totales", value: "48", sub: "en catálogo" },
  { label: "Stock Crítico", value: "3", sub: "requieren reposición", alert: true },
  { label: "Valor Inventario", value: "$ 284.000", sub: "costo total" },
  { label: "Vendido este mes", value: "$ 45.230", sub: "18 productos" },
];

type StockNivel = "ok" | "bajo" | "critico";

const productos: {
  nombre: string;
  categoria: string;
  stock: number;
  minimo: number;
  precio: string;
  costo: string;
  imagen: boolean;
  nivel: StockNivel;
}[] = [
  {
    nombre: "Camisa Oxford Blanca M",
    categoria: "Camisas",
    stock: 2,
    minimo: 5,
    precio: "$ 8.500",
    costo: "$ 4.200",
    imagen: true,
    nivel: "critico",
  },
  {
    nombre: "Pantalón Jean Slim 32",
    categoria: "Pantalones",
    stock: 3,
    minimo: 5,
    precio: "$ 12.000",
    costo: "$ 6.500",
    imagen: false,
    nivel: "bajo",
  },
  {
    nombre: "Remera Básica Negra L",
    categoria: "Remeras",
    stock: 1,
    minimo: 8,
    precio: "$ 4.200",
    costo: "$ 1.800",
    imagen: true,
    nivel: "critico",
  },
  {
    nombre: "Zapatillas Runner Azul 42",
    categoria: "Calzado",
    stock: 8,
    minimo: 4,
    precio: "$ 28.000",
    costo: "$ 14.000",
    imagen: true,
    nivel: "ok",
  },
  {
    nombre: "Buzo Hoodie Gris XL",
    categoria: "Buzos",
    stock: 12,
    minimo: 6,
    precio: "$ 15.500",
    costo: "$ 8.000",
    imagen: false,
    nivel: "ok",
  },
  {
    nombre: "Bufanda Lana Bordo",
    categoria: "Accesorios",
    stock: 7,
    minimo: 5,
    precio: "$ 3.800",
    costo: "$ 1.500",
    imagen: true,
    nivel: "ok",
  },
  {
    nombre: "Campera Inflable Negra S",
    categoria: "Camperas",
    stock: 4,
    minimo: 4,
    precio: "$ 32.000",
    costo: "$ 18.000",
    imagen: true,
    nivel: "bajo",
  },
];

const stockConfig: Record<
  StockNivel,
  { label: string; textClass: string; bgClass: string }
> = {
  critico: {
    label: "Crítico",
    textClass: "text-destructive",
    bgClass: "bg-destructive/10",
  },
  bajo: {
    label: "Bajo",
    textClass: "text-amber-400",
    bgClass: "bg-amber-400/10",
  },
  ok: {
    label: "OK",
    textClass: "text-primary",
    bgClass: "bg-primary/10",
  },
};

const categorias = [
  { label: "Camisas", count: 8 },
  { label: "Pantalones", count: 12 },
  { label: "Remeras", count: 15 },
  { label: "Calzado", count: 6 },
  { label: "Buzos", count: 4 },
  { label: "Accesorios", count: 3 },
];

export default function MercaderiaPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Mercadería
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Control de stock e inventario con imágenes
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90">
          <Plus size={15} />
          Agregar Producto
        </button>
      </div>

      {/* Alerta crítica */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
        <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-400" />
        <div>
          <p className="text-sm font-semibold text-amber-400">
            3 productos con stock crítico
          </p>
          <p className="mt-0.5 text-xs text-amber-400/70">
            Camisa Oxford M, Remera Básica L — considerar reposición
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className={cn(
              "rounded-xl border bg-card p-5",
              k.alert ? "border-destructive/30" : "border-border"
            )}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {k.label}
              </p>
              {k.alert ? (
                <TrendingDown size={14} className="text-destructive" />
              ) : (
                <Package size={14} className="text-muted-foreground" />
              )}
            </div>
            <p
              className={cn(
                "mt-3 text-2xl font-bold tracking-tight",
                k.alert ? "text-destructive" : "text-foreground"
              )}
            >
              {k.value}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {/* Tabla principal */}
        <div className="rounded-xl border border-border bg-card lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold text-foreground">Productos</h2>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-1.5">
                <Search size={13} className="text-muted-foreground" />
                <input
                  placeholder="Buscar producto..."
                  className="w-36 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
              <div className="flex gap-1 rounded-lg bg-secondary p-1">
                {["Todos", "Crítico", "Bajo"].map((f, i) => (
                  <button
                    key={f}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-[11px] font-medium",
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
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-border">
                  {[
                    "Producto",
                    "Categoría",
                    "Stock",
                    "Precio",
                    "Costo",
                    "Estado",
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
                {productos.map((p, i) => {
                  const cfg = stockConfig[p.nivel];
                  const pct = Math.min(
                    100,
                    Math.round((p.stock / Math.max(p.minimo, 1)) * 100)
                  );
                  return (
                    <tr
                      key={i}
                      className="group transition-colors hover:bg-secondary/30"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary">
                            {p.imagen ? (
                              <ImageIcon
                                size={14}
                                className="text-muted-foreground"
                              />
                            ) : (
                              <Package
                                size={14}
                                className="text-muted-foreground"
                              />
                            )}
                          </div>
                          <p className="text-sm font-medium text-foreground">
                            {p.nombre}
                          </p>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] text-muted-foreground">
                          {p.categoria}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-secondary">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                p.nivel === "critico"
                                  ? "bg-destructive"
                                  : p.nivel === "bajo"
                                    ? "bg-amber-400"
                                    : "bg-primary"
                              )}
                              style={{ width: `${Math.min(pct, 100)}%` }}
                            />
                          </div>
                          <span className="text-sm font-semibold tabular-nums text-foreground">
                            {p.stock}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            / {p.minimo}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm font-medium tabular-nums text-foreground">
                        {p.precio}
                      </td>
                      <td className="px-5 py-4 text-sm tabular-nums text-muted-foreground">
                        {p.costo}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                            cfg.bgClass,
                            cfg.textClass
                          )}
                        >
                          {cfg.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Panel lateral */}
        <div className="flex flex-col gap-4">
          {/* Por categoría */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-4 text-sm font-semibold text-foreground">
              Por Categoría
            </h2>
            <div className="space-y-3">
              {categorias.map((c) => (
                <div
                  key={c.label}
                  className="flex items-center justify-between"
                >
                  <span className="text-xs text-muted-foreground">
                    {c.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary/60"
                        style={{ width: `${(c.count / 15) * 100}%` }}
                      />
                    </div>
                    <span className="w-4 text-right text-xs font-semibold text-foreground">
                      {c.count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Acciones rápidas */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-3 text-sm font-semibold text-foreground">
              Acciones Rápidas
            </h2>
            <div className="space-y-2">
              {[
                "Registrar compra",
                "Ajustar stock",
                "Exportar inventario",
                "Ver críticos",
              ].map((a) => (
                <button
                  key={a}
                  className="w-full rounded-lg border border-border px-3 py-2.5 text-left text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-secondary hover:text-foreground"
                >
                  {a} →
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
