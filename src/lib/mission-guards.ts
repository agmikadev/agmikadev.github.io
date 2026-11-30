import type { MissionType } from "@/components/Planetary/data/MissionData";
import type { BeltMissionReport } from "@/components/Planetary/data/BeltData";
import type { MissionPerspectives } from "@/components/Planetary/data/perspectives";

type UnknownRecord = Record<string, unknown>;

const HTTP_PROTOCOLS = ["https://", "http://"];
const LINK_PROTOCOLS = [...HTTP_PROTOCOLS, "mailto:"];

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

function stringOrUndefined(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function objectOrUndefined(value: unknown): MissionPerspectives | undefined {
  return isRecord(value) ? (value as MissionPerspectives) : undefined;
}

function normalizeLinks(
  value: unknown,
  protocols: string[],
): { label: string; url: string }[] {
  if (!Array.isArray(value)) return [];

  const links: { label: string; url: string }[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    const { label, url } = item;
    if (typeof label !== "string" || typeof url !== "string") continue;
    if (!protocols.some((protocol) => url.startsWith(protocol))) continue;
    links.push({ label, url });
  }
  return links;
}

function normalizeDecisions(
  value: unknown,
): { decision: string; why: string; tradeoff: string }[] | undefined {
  if (!Array.isArray(value)) return undefined;

  const decisions: { decision: string; why: string; tradeoff: string }[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    const { decision, why, tradeoff } = item;
    if (
      !isNonEmptyString(decision) ||
      !isNonEmptyString(why) ||
      !isNonEmptyString(tradeoff)
    ) {
      continue;
    }
    decisions.push({ decision, why, tradeoff });
  }
  return decisions.length > 0 ? decisions : undefined;
}

function normalizeArchitecture(value: unknown): string[] | undefined {
  const nodes = stringArray(value);
  return nodes.length >= 2 ? nodes : undefined;
}

function applyCaseExtras(
  mission: MissionType | BeltMissionReport,
  value: UnknownRecord,
): void {
  const impactMetric = stringOrUndefined(value.impactMetric);
  if (impactMetric !== undefined) mission.impactMetric = impactMetric;

  const decisions = normalizeDecisions(value.decisions);
  if (decisions !== undefined) mission.decisions = decisions;

  const architecture = normalizeArchitecture(value.architecture);
  if (architecture !== undefined) mission.architecture = architecture;

  const codeLinks = normalizeLinks(value.codeLinks, HTTP_PROTOCOLS);
  if (codeLinks.length > 0) mission.codeLinks = codeLinks;

  const tier = value.tier;
  if (tier === "flagship" || tier === "selected" || tier === "archive") {
    mission.tier = tier;
  }
}

export function normalizeMission(value: unknown): MissionType | null {
  if (!isRecord(value)) return null;

  const { id, title } = value;
  if (!isNonEmptyString(id) || !isNonEmptyString(title)) return null;

  const mission: MissionType = {
    id,
    title,
    year: typeof value.year === "string" ? value.year : "",
    role: typeof value.role === "string" ? value.role : "",
    summary: typeof value.summary === "string" ? value.summary : "",
    planetIds: stringArray(value.planetIds),
    highlights: stringArray(value.highlights),
    challenges: typeof value.challenges === "string" ? value.challenges : "",
    impact: typeof value.impact === "string" ? value.impact : "",
    technologies: stringArray(value.technologies),
  };

  const aiWorkflow = stringOrUndefined(value.aiWorkflow);
  if (aiWorkflow !== undefined) mission.aiWorkflow = aiWorkflow;

  const externalLinks = normalizeLinks(value.external_links, LINK_PROTOCOLS);
  if (externalLinks.length > 0) mission.external_links = externalLinks;

  const imageUrl = stringOrUndefined(value.imageUrl);
  if (imageUrl !== undefined) mission.imageUrl = imageUrl;

  if (value.featured === true) mission.featured = true;

  const perspectives = objectOrUndefined(value.perspectives);
  if (perspectives !== undefined) mission.perspectives = perspectives;

  applyCaseExtras(mission, value);

  return mission;
}

export function normalizeBeltMission(
  value: unknown,
): BeltMissionReport | null {
  if (!isRecord(value)) return null;

  const { id, title } = value;
  if (!isNonEmptyString(id) || !isNonEmptyString(title)) return null;

  const mission: BeltMissionReport = {
    id,
    title,
    year: typeof value.year === "string" ? value.year : "",
    role: typeof value.role === "string" ? value.role : "",
    summary: typeof value.summary === "string" ? value.summary : "",
    highlights: stringArray(value.highlights),
    challenges: typeof value.challenges === "string" ? value.challenges : "",
    impact: typeof value.impact === "string" ? value.impact : "",
    technologies: stringArray(value.technologies),
  };

  const aiWorkflow = stringOrUndefined(value.aiWorkflow);
  if (aiWorkflow !== undefined) mission.aiWorkflow = aiWorkflow;

  const externalLinks = normalizeLinks(value.external_links, LINK_PROTOCOLS);
  if (externalLinks.length > 0) mission.external_links = externalLinks;

  const imageUrl = stringOrUndefined(value.imageUrl);
  if (imageUrl !== undefined) mission.imageUrl = imageUrl;

  if (value.featured === true) mission.featured = true;

  const perspectives = objectOrUndefined(value.perspectives);
  if (perspectives !== undefined) mission.perspectives = perspectives;

  applyCaseExtras(mission, value);

  return mission;
}

export function normalizeMissionList(value: unknown): MissionType[] | null {
  if (!Array.isArray(value)) return null;

  const missions = value
    .map((item) => normalizeMission(item))
    .filter((mission): mission is MissionType => mission !== null);

  return missions.length > 0 ? missions : null;
}

export function normalizeBeltList(
  value: unknown,
): BeltMissionReport[] | null {
  if (!Array.isArray(value)) return null;

  const missions = value
    .map((item) => normalizeBeltMission(item))
    .filter((mission): mission is BeltMissionReport => mission !== null);

  return missions.length > 0 ? missions : null;
}
