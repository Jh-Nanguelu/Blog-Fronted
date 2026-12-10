import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { api } from "../lib/api";

const VISITOR_KEY = "harib_visitor_id";
const SESSION_KEY = "harib_session_id";

// Deduplicación defensiva para evitar doble conteo en React 18 StrictMode durante desarrollo
let lastPageviewPath = "";
let lastPageviewAt = 0;

function getOrCreateId(storage: Storage, key: string, prefix: string): string {
  let value = storage.getItem(key);
  if (!value) {
    const random =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    value = `${prefix}-${random}`;
    storage.setItem(key, value);
  }
  return value;
}

function getCleanExternalReferrer(): string | undefined {
  const ref = document.referrer;
  if (!ref) return undefined;
  try {
    const refUrl = new URL(ref);
    if (refUrl.host === window.location.host) {
      return undefined;
    }
    return ref;
  } catch {
    return ref;
  }
}

/**
 * Tracker real de navegación conectado al backend CMS y al microservicio UPCHIAPAS `metrics-navigation`.
 * Registra pageviews reales al navegar, profundidad de scroll y tiempo real de lectura al salir de cada ruta.
 */
export function useNavigationTracker() {
  const location = useLocation();
  const enterTimeRef = useRef<number>(Date.now());
  const maxScrollRef = useRef<number>(0);
  const flushedRef = useRef<boolean>(false);

  useEffect(() => {
    // No mezclar tráfico administrativo con métricas de visitantes
    if (location.pathname.startsWith("/admin")) {
      return;
    }

    const visitorId = getOrCreateId(localStorage, VISITOR_KEY, "vis");
    const sessionId = getOrCreateId(sessionStorage, SESSION_KEY, "sess");
    const currentPath = location.pathname;
    const externalReferrer = getCleanExternalReferrer();

    enterTimeRef.current = Date.now();
    maxScrollRef.current = 0;
    flushedRef.current = false;

    // 1. Registrar Pageview real (deduplicando dobles montajes en <800ms)
    const now = Date.now();
    if (!(lastPageviewPath === currentPath && now - lastPageviewAt < 800)) {
      lastPageviewPath = currentPath;
      lastPageviewAt = now;
      api.trackEvent({
        event_type: "pageview",
        path: currentPath,
        host: window.location.host,
        referrer: externalReferrer,
        session_id: sessionId,
        visitor_id: visitorId,
      });
    }

    // 2. Monitorear profundidad de scroll
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        maxScrollRef.current = 1;
        return;
      }
      const ratio = Math.min(1, Math.max(0, window.scrollY / docHeight));
      if (ratio > maxScrollRef.current) {
        maxScrollRef.current = Number(ratio.toFixed(2));
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    const flushReadingTime = () => {
      if (flushedRef.current) return;
      const elapsed = Date.now() - enterTimeRef.current;
      if (elapsed >= 1500) {
        flushedRef.current = true;
        api.trackEvent({
          event_type: "reading_time",
          path: currentPath,
          host: window.location.host,
          referrer: externalReferrer,
          session_id: sessionId,
          visitor_id: visitorId,
          duration_ms: elapsed,
          scroll_depth: maxScrollRef.current,
        });
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flushReadingTime();
      }
    };

    window.addEventListener("beforeunload", flushReadingTime);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("beforeunload", flushReadingTime);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      flushReadingTime();
    };
  }, [location.pathname]);
}
