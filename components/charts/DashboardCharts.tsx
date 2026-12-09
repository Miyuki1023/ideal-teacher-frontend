"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, PieChart as PieIcon, TrendingUp } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import type { DocentesStats } from "@/types/api";

const PALETTE = [
  "#4f46e5",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
];

export function DashboardCharts({ stats }: { stats: DocentesStats }) {
  const hasRatings = stats.ratingDistribution.some((item) => item.count > 0);
  const hasCarreras = stats.byCarrera.length > 0;
  const hasNiveles = stats.byNivel.length > 0;
  const hasTimeline = stats.reviewsTimeline.length > 0;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {/* 1. Distribución de calificaciones */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
        <div className="mb-4">
          <h2 className="text-base font-semibold">
            Distribución de calificaciones
          </h2>
          <p className="text-xs text-muted">
            Conteo real de reseñas agrupadas por puntaje (1 a 5 estrellas)
          </p>
        </div>

        {!hasRatings ? (
          <EmptyState
            icon={BarChart3}
            title="Sin calificaciones aún"
            description="Publica la primera reseña de un docente para visualizar la distribución real."
          />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.ratingDistribution}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    borderRadius: "12px",
                    color: "var(--foreground)",
                  }}
                />
                <Bar
                  dataKey="count"
                  name="Reseñas"
                  fill="#4f46e5"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* 2. Docentes por carrera */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
        <div className="mb-4">
          <h2 className="text-base font-semibold">Docentes por carrera</h2>
          <p className="text-xs text-muted">
            Cantidad de profesores y promedio por especialidad académica
          </p>
        </div>

        {!hasCarreras ? (
          <EmptyState
            icon={BarChart3}
            title="Sin carreras registradas"
            description="Registra docentes para visualizar la distribución por carrera."
          />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.byCarrera}
                margin={{ top: 8, right: 12, left: -16, bottom: 16 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="carrera"
                  tick={{ fill: "var(--muted)", fontSize: 11 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={48}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    borderRadius: "12px",
                    color: "var(--foreground)",
                  }}
                />
                <Bar
                  dataKey="count"
                  name="Docentes"
                  fill="#0ea5e9"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* 3. Evolución mensual de reseñas */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
        <div className="mb-4">
          <h2 className="text-base font-semibold">
            Actividad de reseñas por periodo
          </h2>
          <p className="text-xs text-muted">
            Reseñas registradas mensualmente en la plataforma
          </p>
        </div>

        {!hasTimeline ? (
          <EmptyState
            icon={TrendingUp}
            title="Sin historial mensual"
            description="Cuando los estudiantes publiquen reseñas aparecerá la tendencia por mes."
          />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={stats.reviewsTimeline}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="reviewsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="period"
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    borderRadius: "12px",
                    color: "var(--foreground)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Reseñas"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#reviewsFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* 4. Distribución por nivel académico */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
        <div className="mb-4">
          <h2 className="text-base font-semibold">
            Distribución por nivel académico
          </h2>
          <p className="text-xs text-muted">
            Proporción real de docentes por nivel de enseñanza
          </p>
        </div>

        {!hasNiveles ? (
          <EmptyState
            icon={PieIcon}
            title="Sin niveles registrados"
            description="Agrega docentes para ver la proporción por nivel académico."
          />
        ) : (
          <div className="h-64 w-full flex flex-col sm:flex-row items-center gap-4">
            <div className="h-52 w-full sm:w-3/5">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.byNivel}
                    dataKey="count"
                    nameKey="nivel"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {stats.byNivel.map((entry, idx) => (
                      <Cell
                        key={entry.nivel}
                        fill={PALETTE[idx % PALETTE.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border)",
                      borderRadius: "12px",
                      color: "var(--foreground)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="w-full sm:w-2/5 space-y-2 text-sm">
              {stats.byNivel.map((entry, idx) => (
                <li
                  key={entry.nivel}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
                    />
                    <span className="truncate text-muted">{entry.nivel}</span>
                  </span>
                  <span className="font-semibold tabular-nums">
                    {entry.count}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
