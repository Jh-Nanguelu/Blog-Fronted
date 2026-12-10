import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw, Server, Zap } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "../../lib/api";
import { cn, formatDuration } from "../../lib/utils";
import { useTheme } from "../../context/ThemeContext";
import type { MetricsDashboard } from "../../types";

export function MetricsDashboardPage() {
  const { theme } = useTheme();
  const [dashboard, setDashboard] = useState<MetricsDashboard | null>(null);
  const [days, setDays] = useState<number>(14);
  const [chartType, setChartType] = useState<"area" | "bar">("area");
  const [loading, setLoading] = useState(true);
  const [syncingAll, setSyncingAll] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const loadMetrics = useCallback(async (selectedDays: number) => {
    setLoading(true);
    try {
      const data = await api.getMetricsDashboard(selectedDays);
      setDashboard(data);
    } catch {
      // Manejado en estado vacío
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMetrics(days);
  }, [days, loadMetrics]);

  const handleFullStaticSync = async () => {
    setSyncingAll(true);
    setSyncNotice(null);
    try {
      const res = await api.triggerFullStaticSync();
      if (res.offline_fallback) {
        setSyncNotice(
          "static-sites-generator no respondió en este momento (fallback seguro activado)."
        );
      } else {
        setSyncNotice(
          `Compilación estática completada: perfil (${res.profile}), ${res.posts_synced} artículos y ${res.projects_synced} proyectos sincronizados.`
        );
      }
      await loadMetrics(days);
    } catch (err) {
      setSyncNotice(err instanceof Error ? err.message : "Error al sincronizar.");
    } finally {
      setSyncingAll(false);
    }
  };

  const accentColor = theme === "dark" ? "#FB923C" : "#EA580C";
  const secondaryStroke = theme === "dark" ? "#A8A29E" : "#57534E";
  const gridStroke = theme === "dark" ? "#292524" : "#E7E5E4";
  const tooltipStyle = {
    backgroundColor: theme === "dark" ? "rgba(25, 25, 24, 0.85)" : "rgba(255, 255, 255, 0.85)",
    borderColor: theme === "dark" ? "rgba(255, 255, 255, 0.12)" : "rgba(20, 20, 19, 0.15)",
    backdropFilter: "blur(12px)",
    borderRadius: "4px",
    fontSize: "12px",
    fontFamily: "JetBrains Mono, monospace",
    color: theme === "dark" ? "#F5F5F4" : "#141413",
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col justify-between gap-4 border-b border-stone-300 pb-5 dark:border-stone-800 sm:flex-row sm:items-end">
        <div>
          <p className="editorial-kicker">01 // Telemetría &amp; Microservicios UPCHIAPAS</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F5F5F4] sm:text-3xl">
            Dashboard de Métricas y Salud
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="input-field w-auto py-2 font-mono text-xs"
          >
            <option value={7}>Últimos 7 días</option>
            <option value={14}>Últimos 14 días</option>
            <option value={30}>Últimos 30 días</option>
          </select>

          <button
            type="button"
            onClick={() => loadMetrics(days)}
            disabled={loading}
            className="btn-secondary py-2"
          >
            <RefreshCw
              className={cn(
                "h-3.5 w-3.5 text-[#EA580C] dark:text-[#FB923C]",
                loading && "animate-spin"
              )}
            />
            <span>Actualizar</span>
          </button>

          <button
            type="button"
            onClick={handleFullStaticSync}
            disabled={syncingAll}
            className="btn-primary py-2"
          >
            {syncingAll ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Zap className="h-3.5 w-3.5" />
            )}
            <span>Compilar Estático</span>
          </button>
        </div>
      </div>

      {syncNotice && (
        <div className="border border-[#EA580C]/40 bg-[#EA580C]/10 px-4 py-3 font-mono text-xs text-[#C2410C] dark:border-[#FB923C]/40 dark:bg-[#FB923C]/10 dark:text-[#FB923C]">
          {syncNotice}
        </div>
      )}

      {/* Salud de Microservicios en cuadrícula 1px */}
      <div className="swiss-surface swiss-divide grid grid-cols-1 divide-y md:grid-cols-2 md:divide-x md:divide-y-0">
        {(dashboard?.services_health || []).map((svc) => {
          const isOnline = svc.status === "online";
          const isDegraded = svc.status === "degraded";
          return (
            <div key={svc.service} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center border border-stone-300 bg-[#F7F7F5] text-[#141413] dark:border-stone-700 dark:bg-[#111110] dark:text-[#F5F5F4]">
                    <Server className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-mono text-xs font-bold text-[#141413] dark:text-[#F5F5F4]">
                      {svc.service}
                    </p>
                    <p className="font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                      {svc.url}
                    </p>
                  </div>
                </div>

                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                    isOnline
                      ? "border-[#EA580C]/50 bg-[#EA580C]/10 text-[#EA580C] dark:border-[#FB923C]/50 dark:text-[#FB923C]"
                      : isDegraded
                      ? "border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                      : "border-stone-300 bg-[#F7F7F5] text-[#57534E] dark:border-stone-700 dark:bg-[#111110] dark:text-[#A8A29E]"
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      isOnline
                        ? "bg-[#EA580C] dark:bg-[#FB923C]"
                        : isDegraded
                        ? "bg-amber-500"
                        : "bg-stone-400"
                    )}
                  />
                  {svc.status}
                  {svc.latency_ms !== null && svc.latency_ms !== undefined && (
                    <span className="ml-1 opacity-75">{svc.latency_ms}ms</span>
                  )}
                </span>
              </div>
              {svc.detail && (
                <p className="mt-3 font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                  {svc.detail}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* KPIs en retícula continua 1px */}
      <div className="swiss-surface swiss-divide grid grid-cols-1 divide-y sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        <div className="p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#57534E] dark:text-[#A8A29E]">
            Pageviews Totales
          </p>
          <p className="mt-2 font-display text-4xl font-bold text-[#141413] dark:text-[#F5F5F4]">
            {dashboard?.total_pageviews ?? 0}
          </p>
          <p className="mt-2 font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">
            Fuente:{" "}
            <span className="text-[#EA580C] dark:text-[#FB923C]">
              {dashboard?.source || "—"}
            </span>
          </p>
        </div>

        <div className="p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#57534E] dark:text-[#A8A29E]">
            Sesiones
          </p>
          <p className="mt-2 font-display text-4xl font-bold text-[#141413] dark:text-[#F5F5F4]">
            {dashboard?.total_sessions ?? 0}
          </p>
          <p className="mt-2 font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">
            Ventana de {days} días
          </p>
        </div>

        <div className="p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#57534E] dark:text-[#A8A29E]">
            Visitantes Únicos
          </p>
          <p className="mt-2 font-display text-4xl font-bold text-[#141413] dark:text-[#F5F5F4]">
            {dashboard?.unique_visitors ?? 0}
          </p>
          <p className="mt-2 font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">
            Estimación sin cookies invasivas
          </p>
        </div>

        <div className="p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#57534E] dark:text-[#A8A29E]">
            Lectura Promedio
          </p>
          <p className="mt-2 font-display text-4xl font-bold text-[#141413] dark:text-[#F5F5F4]">
            {formatDuration(dashboard?.avg_reading_time_seconds ?? 0)}
          </p>
          <p className="mt-2 font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">
            {dashboard?.content_counts.posts_published ?? 0} artículos publicados
          </p>
        </div>
      </div>

      {/* Gráfica de Visitas por Día */}
      <div className="swiss-surface p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4 dark:border-stone-800">
          <div>
            <h2 className="font-display text-lg font-bold text-[#141413] dark:text-[#F5F5F4]">
              Visitas y Sesiones por Día
            </h2>
            <p className="font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">
              Serie temporal consolidada ({days} días)
            </p>
          </div>

          <div className="inline-flex border border-stone-300 bg-[#F7F7F5] dark:border-stone-800 dark:bg-[#111110]">
            <button
              type="button"
              onClick={() => setChartType("area")}
              className={cn(
                "px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors",
                chartType === "area"
                  ? "bg-[#EA580C] font-semibold text-white dark:bg-[#FB923C] dark:text-[#111110]"
                  : "text-[#57534E] hover:text-[#141413] dark:text-[#A8A29E]"
              )}
            >
              Área
            </button>
            <button
              type="button"
              onClick={() => setChartType("bar")}
              className={cn(
                "border-l border-stone-300 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors dark:border-stone-800",
                chartType === "bar"
                  ? "bg-[#EA580C] font-semibold text-white dark:bg-[#FB923C] dark:text-[#111110]"
                  : "text-[#57534E] hover:text-[#141413] dark:text-[#A8A29E]"
              )}
            >
              Barras
            </button>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === "area" ? (
              <AreaChart data={dashboard?.daily_series || []}>
                <defs>
                  <linearGradient id="swissOrangeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={accentColor} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: secondaryStroke, fontFamily: "JetBrains Mono" }}
                  tickFormatter={(v) => String(v).slice(5)}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: secondaryStroke, fontFamily: "JetBrains Mono" }}
                  allowDecimals={false}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="pageviews"
                  name="Pageviews"
                  stroke={accentColor}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#swissOrangeFill)"
                />
                <Area
                  type="monotone"
                  dataKey="sessions"
                  name="Sesiones"
                  stroke={secondaryStroke}
                  strokeWidth={1.75}
                  fillOpacity={0.05}
                  fill={secondaryStroke}
                />
              </AreaChart>
            ) : (
              <BarChart data={dashboard?.daily_series || []}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: secondaryStroke, fontFamily: "JetBrains Mono" }}
                  tickFormatter={(v) => String(v).slice(5)}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: secondaryStroke, fontFamily: "JetBrains Mono" }}
                  allowDecimals={false}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="pageviews" name="Pageviews" fill={accentColor} />
                <Bar dataKey="sessions" name="Sesiones" fill={secondaryStroke} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Rutas y Top Referrers divididos por línea 1px */}
      <div className="swiss-surface swiss-divide grid grid-cols-1 divide-y lg:grid-cols-2 lg:divide-x lg:divide-y-0">
        <div className="p-6">
          <div className="mb-4 flex items-center justify-between border-b border-stone-200 pb-3 dark:border-stone-800">
            <h2 className="font-display text-base font-bold text-[#141413] dark:text-[#F5F5F4]">
              Top Rutas Más Visitadas
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
              Vistas
            </span>
          </div>

          {(dashboard?.top_routes || []).length === 0 ? (
            <p className="font-mono text-xs text-[#57534E]">Sin datos en este periodo.</p>
          ) : (
            <div className="space-y-3.5">
              {dashboard?.top_routes.map((row) => {
                const maxViews = dashboard.top_routes[0]?.views || 1;
                const pct = Math.max(6, Math.round((row.views / maxViews) * 100));
                return (
                  <div key={row.path} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 font-mono text-xs">
                      <span className="truncate text-[#141413] dark:text-[#F5F5F4]">
                        {row.path}
                      </span>
                      <span className="shrink-0 font-semibold text-[#EA580C] dark:text-[#FB923C]">
                        {row.views}
                      </span>
                    </div>
                    <div className="h-1 w-full bg-stone-200 dark:bg-stone-800">
                      <div
                        className="h-full bg-[#EA580C] dark:bg-[#FB923C]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-6">
          <div className="mb-4 flex items-center justify-between border-b border-stone-200 pb-3 dark:border-stone-800">
            <h2 className="font-display text-base font-bold text-[#141413] dark:text-[#F5F5F4]">
              Fuentes de Tráfico (Referrers)
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
              {dashboard?.content_counts.projects_total ?? 0} proyectos
            </span>
          </div>

          {(dashboard?.top_referrers || []).length === 0 ? (
            <p className="font-mono text-xs text-[#57534E]">Sin referrers registrados.</p>
          ) : (
            <div className="divide-y divide-stone-200 dark:divide-stone-800/80">
              {dashboard?.top_referrers.map((item) => (
                <div
                  key={item.referrer}
                  className="flex items-center justify-between py-2.5 font-mono text-xs"
                >
                  <span className="truncate text-[#141413] dark:text-[#F5F5F4]">
                    {item.referrer}
                  </span>
                  <span className="font-semibold text-[#EA580C] dark:text-[#FB923C]">
                    {item.views}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
