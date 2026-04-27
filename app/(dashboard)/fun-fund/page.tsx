import { Smile, Plus, TrendingUp, ArrowDownRight, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const gastos = [
  {
    fecha: "20/04/2025",
    descripcion: "Cena restaurante",
    categoria: "Comida",
    monto: "-$4.500",
  },
  {
    fecha: "18/04/2025",
    descripcion: "Entrada cine",
    categoria: "Entretenimiento",
    monto: "-$2.800",
  },
  {
    fecha: "15/04/2025",
    descripcion: "Ropa personal",
    categoria: "Shopping",
    monto: "-$3.200",
  },
  {
    fecha: "10/04/2025",
    descripcion: "Spotify Premium",
    categoria: "Suscripción",
    monto: "-$1.500",
  },
  {
    fecha: "05/04/2025",
    descripcion: "Recarga Fun Fund",
    categoria: "Depósito",
    monto: "+$20.000",
  },
];

const categorias = [
  { label: "Comida & Salidas", pct: 38, color: "bg-[#ddb7ff]", monto: "$4.500" },
  { label: "Entretenimiento", pct: 24, color: "bg-[#adc6ff]", monto: "$2.800" },
  { label: "Shopping", pct: 27, color: "bg-primary", monto: "$3.200" },
  { label: "Suscripciones", pct: 11, color: "bg-amber-400", monto: "$1.500" },
];

const meses = [
  { mes: "Ene", usado: 40 },
  { mes: "Feb", usado: 65 },
  { mes: "Mar", usado: 30 },
  { mes: "Abr", usado: 25 },
];

export default function FunFundPage() {
  const presupuesto = 42000;
  const usado = 12000;
  const disponible = presupuesto - usado;
  const pctUsado = Math.round((usado / presupuesto) * 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Fondo de Diversión
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Ahorro para gastos recreativos sin afectar el flujo principal
          </p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground">
            <Settings size={14} />
            Configurar
          </button>
          <button className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90">
            <Plus size={15} />
            Agregar Gasto
          </button>
        </div>
      </div>

      {/* Balance principal */}
      <div className="rounded-xl border border-[#ddb7ff]/30 bg-gradient-to-br from-[#ddb7ff]/10 via-card to-card p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ddb7ff]/20">
            <Smile size={20} className="text-[#ddb7ff]" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Balance Fun Fund
            </p>
            <p className="text-3xl font-bold tracking-tight text-foreground">
              $ {disponible.toLocaleString("es-AR")}
            </p>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-3">
          <div className="mb-2 flex justify-between text-xs">
            <span className="text-muted-foreground">Utilizado este mes</span>
            <span className="font-semibold text-foreground">
              ${usado.toLocaleString("es-AR")} / ${presupuesto.toLocaleString("es-AR")}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-[#ddb7ff] transition-all"
              style={{ width: `${pctUsado}%` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
            <span>{pctUsado}% utilizado</span>
            <span>{100 - pctUsado}% disponible</span>
          </div>
        </div>

        {/* Mini stats */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            {
              label: "Presupuesto",
              value: `$${presupuesto.toLocaleString("es-AR")}`,
              icon: TrendingUp,
              c: "text-primary",
            },
            {
              label: "Gastado",
              value: `$${usado.toLocaleString("es-AR")}`,
              icon: ArrowDownRight,
              c: "text-destructive",
            },
            {
              label: "Disponible",
              value: `$${disponible.toLocaleString("es-AR")}`,
              icon: Smile,
              c: "text-[#ddb7ff]",
            },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="rounded-lg border border-border bg-card/60 p-3 text-center"
              >
                <Icon size={14} className={cn("mx-auto mb-1", s.c)} />
                <p className="text-sm font-bold text-foreground">{s.value}</p>
                <p className="text-[10px] text-muted-foreground">{s.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Historial */}
        <div className="rounded-xl border border-border bg-card lg:col-span-2">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold text-foreground">
              Historial de Gastos
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px]">
              <thead>
                <tr className="border-b border-border">
                  {["Fecha", "Descripción", "Categoría", "Monto"].map((h) => (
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
                {gastos.map((g, i) => (
                  <tr key={i} className="transition-colors hover:bg-secondary/30">
                    <td className="px-5 py-3.5 text-xs tabular-nums text-muted-foreground">
                      {g.fecha}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-foreground">
                      {g.descripcion}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-[#ddb7ff]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#ddb7ff]">
                        {g.categoria}
                      </span>
                    </td>
                    <td
                      className={cn(
                        "px-5 py-3.5 text-sm font-semibold tabular-nums",
                        g.monto.startsWith("+")
                          ? "text-primary"
                          : "text-destructive"
                      )}
                    >
                      {g.monto}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Panel derecho */}
        <div className="flex flex-col gap-4">
          {/* Desglose */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-4 text-sm font-semibold text-foreground">
              Desglose por Categoría
            </h2>
            <div className="space-y-3">
              {categorias.map((c) => (
                <div key={c.label}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-muted-foreground">{c.label}</span>
                    <span className="font-semibold text-foreground">
                      {c.monto}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className={cn("h-full rounded-full", c.color)}
                      style={{ width: `${c.pct}%` }}
                    />
                  </div>
                  <p className="mt-0.5 text-right text-[10px] text-muted-foreground">
                    {c.pct}%
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Histórico mensual */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-4 text-sm font-semibold text-foreground">
              Uso Mensual
            </h2>
            <div className="flex h-24 items-end gap-2">
              {meses.map((m) => (
                <div key={m.mes} className="flex flex-1 flex-col items-center gap-1">
                  <div className="relative w-full">
                    <div className="h-20 w-full overflow-hidden rounded-t-sm bg-secondary">
                      <div
                        className="absolute bottom-0 left-0 right-0 rounded-t-sm bg-[#ddb7ff]/60 transition-all"
                        style={{ height: `${m.usado}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    {m.mes}
                  </span>
                </div>
              ))}
            </div>

            {/* Config */}
            <div className="mt-4 rounded-lg border border-border bg-muted/40 p-3">
              <p className="mb-1 text-xs font-medium text-foreground">
                Configuración actual
              </p>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Presupuesto mensual</span>
                  <span className="font-semibold text-foreground">$42.000</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Auto-recarga</span>
                  <span className="font-semibold text-primary">Activa</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Alerta en</span>
                  <span className="font-semibold text-foreground">80%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
