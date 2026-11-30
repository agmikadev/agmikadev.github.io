import type { MissionType } from "@/components/Planetary/data/MissionData";
import type { BeltMissionReport } from "@/components/Planetary/data/BeltData";
import { normalizeBeltList, normalizeMissionList } from "@/lib/mission-guards";

const DEFAULT_API_BASE =
  "https://star-system-portfolio-api.agmikadesign.workers.dev";

const API_BASE = (
  import.meta.env.VITE_PORTFOLIO_API_URL || DEFAULT_API_BASE
).replace(/\/$/, "");

const REQUEST_TIMEOUT_MS = 3500;

/**
 * Bump this when the D1 seed changes so the browser/edge cache is bypassed
 * immediately after a content update.
 */
const DATA_VERSION = "2026-11-08-perspectives";

interface MissionsResponse {
  missions?: unknown;
  count?: number;
}

interface VisitsResponse {
  total?: number | null;
}

interface StatsResponse {
  visits?: number;
}

let missionsCache: MissionType[] | null = null;
let missionsInflight: Promise<MissionType[] | null> | null = null;
let beltMissionsCache: BeltMissionReport[] | null = null;
let beltMissionsInflight: Promise<BeltMissionReport[] | null> | null = null;
let visitRequest: Promise<number | null> | null = null;

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  if (!API_BASE) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...init?.headers,
      },
    });

    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

interface LoadMissionsOptions {
  /** Bypass the per-session cache (used by the CV generator). */
  force?: boolean;
}

/**
 * Loads the project cards from D1. The caller keeps the static archive as
 * fallback, so the portfolio still works if the Worker is offline.
 */
export async function loadMissions(
  options: LoadMissionsOptions = {},
): Promise<MissionType[] | null> {
  if (!options.force && missionsCache) return missionsCache;
  if (!options.force && missionsInflight) return missionsInflight;

  const cacheBust = options.force ? `&t=${Date.now()}` : "";
  const pending = request<MissionsResponse>(
    `/v1/missions?v=${DATA_VERSION}${cacheBust}`,
  )
    .then((data) => normalizeMissionList(data?.missions))
    .then((list) => {
      if (list) missionsCache = list;
      // A failed force-reload keeps the last good payload.
      return list ?? missionsCache;
    })
    .finally(() => {
      if (missionsInflight === pending) missionsInflight = null;
    });

  missionsInflight = pending;
  return pending;
}

export async function loadBeltMissions(): Promise<BeltMissionReport[] | null> {
  if (beltMissionsCache) return beltMissionsCache;
  if (beltMissionsInflight) return beltMissionsInflight;

  const pending = request<MissionsResponse>(
    `/v1/missions?belt=1&v=${DATA_VERSION}`,
  )
    .then((data) => normalizeBeltList(data?.missions))
    .then((list) => {
      if (list) beltMissionsCache = list;
      return list ?? beltMissionsCache;
    })
    .finally(() => {
      if (beltMissionsInflight === pending) beltMissionsInflight = null;
    });

  beltMissionsInflight = pending;
  return pending;
}

/**
 * Anonymous, cookie-less page-view counter. One request per browser session.
 */
export async function trackVisit(): Promise<number | null> {
  if (visitRequest) return visitRequest;

  visitRequest = request<VisitsResponse>("/v1/visits", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      path: window.location.pathname,
      referrer: document.referrer || null,
    }),
  }).then((data) => (typeof data?.total === "number" ? data.total : null));

  return visitRequest;
}

export async function loadVisitCount(): Promise<number | null> {
  // If a visit write is in flight (React StrictMode mounts effects twice),
  // wait for it before reading the aggregate.
  if (visitRequest) {
    const total = await visitRequest;
    if (total != null) return total;
  }

  const data = await request<StatsResponse>("/v1/stats");
  return typeof data?.visits === "number" ? data.visits : null;
}
