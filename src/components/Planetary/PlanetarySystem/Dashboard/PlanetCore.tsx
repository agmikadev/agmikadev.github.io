import React, { useEffect, useMemo, useRef, useState } from "react";
import type { PlanetTool } from "../../data/PlanetaryData";
import { canonicalTech, canonicalTechList } from "../../data/technologies";
import { useAllMissions } from "../../data/hooks";
import { useSaltoNavigation } from "../../../Salto/SaltoNavigationContext";
import { useLocale } from "@/i18n/use-locale";
import "./PlanetCore.css";

interface PlanetCoreProps {
  codename: string;
  tools: PlanetTool[];
  statsCount?: number;
  hasAI?: boolean;
}

type CoreBucketId =
  | "stack"
  | "interface"
  | "data"
  | "platform"
  | "quality"
  | "ai"
  | "llm"
  | "orchestration"
  | "mcp"
  | "evaluation"
  | "skill"
  | "other";

const BUCKET_ORDER: CoreBucketId[] = [
  "stack",
  "interface",
  "data",
  "platform",
  "quality",
  "ai",
  "llm",
  "orchestration",
  "mcp",
  "evaluation",
  "skill",
  "other",
];

/** Groups shown before the "ver tudo" control appears. */
const COLLAPSED_GROUP_LIMIT = 4;

/** Raw `PlanetTool.category` values folded into readable groups for the HUD. */
const CATEGORY_TO_BUCKET: Record<string, CoreBucketId> = {
  framework: "stack",
  language: "stack",
  runtime: "stack",
  state: "stack",
  styling: "interface",
  animation: "interface",
  "3d": "interface",
  design: "interface",
  database: "data",
  orm: "data",
  data: "data",
  "data-viz": "data",
  validation: "data",
  auth: "platform",
  build: "platform",
  ci: "platform",
  containers: "platform",
  edge: "platform",
  hosting: "platform",
  pkg: "platform",
  serverless: "platform",
  vcs: "platform",
  testing: "quality",
  forms: "stack",
  ai: "ai",
  ml: "ai",
  ocr: "ai",
  prompt: "ai",
  rag: "ai",
  vision: "ai",
  llm: "llm",
  orchestration: "orchestration",
  mcp: "mcp",
  evaluation: "evaluation",
  skill: "skill",
};

interface CoreTool {
  id: string;
  name: string;
  canonical: string | null;
  navigable: boolean;
}

interface CoreGroup {
  id: CoreBucketId;
  label: string;
  tools: CoreTool[];
}

const buildGroups = (
  tools: PlanetTool[],
  labels: Record<CoreBucketId, string>,
  listedTechnologies: Set<string>,
): CoreGroup[] => {
  const groups = new Map<CoreBucketId, CoreTool[]>();
  const seen = new Set<string>();

  for (const tool of tools) {
    const bucket = CATEGORY_TO_BUCKET[tool.category ?? ""] ?? "other";
    const canonical = canonicalTech(tool.name);
    const name = canonical ?? tool.name;

    if (seen.has(name)) continue;
    seen.add(name);

    const entries = groups.get(bucket) ?? [];
    entries.push({
      id: tool.id,
      name,
      canonical,
      navigable: canonical !== null && listedTechnologies.has(canonical),
    });
    groups.set(bucket, entries);
  }

  return BUCKET_ORDER.flatMap((id) => {
    const entries = groups.get(id);
    return entries ? [{ id, label: labels[id], tools: entries }] : [];
  });
};

/**
 * Bottom-anchored stack index for the planet HUD. Every chip that exists in the
 * project archive filters SALTO by that technology; the rest stay informational.
 */
export const PlanetCore: React.FC<PlanetCoreProps> = ({
  codename,
  tools,
  statsCount = 0,
  hasAI = false,
}) => {
  const navigation = useSaltoNavigation();
  const { t } = useLocale();
  const { missions } = useAllMissions();
  const [expanded, setExpanded] = useState(false);
  const groupsRef = useRef<HTMLDivElement>(null);
  const listedTechnologies = useMemo(
    () => new Set(missions.flatMap((mission) => canonicalTechList(mission.technologies))),
    [missions],
  );
  const groups = useMemo(
    () => buildGroups(tools, t.planetCore.buckets, listedTechnologies),
    [tools, t, listedTechnologies],
  );
  const uniqueCount = useMemo(
    () => groups.reduce((total, group) => total + group.tools.length, 0),
    [groups],
  );
  const hasMoreGroups = groups.length > COLLAPSED_GROUP_LIMIT;
  const visibleGroups = expanded ? groups : groups.slice(0, COLLAPSED_GROUP_LIMIT);
  const hiddenGroups = groups.length - visibleGroups.length;

  // When the extra groups do not fit, reveal them instead of silently
  // appending content below the fold (overlay scrollbars are invisible here).
  useEffect(() => {
    const container = groupsRef.current;
    if (!container) return;
    container.scrollTop = expanded ? container.scrollHeight : 0;
  }, [expanded]);

  if (tools.length === 0) return null;

  return (
    <section
      className={`planet-core ${expanded ? "planet-core--expanded" : ""}`}
      aria-label={t.planetCore.aria(codename)}
    >
      <header className="planet-core__header">
        <span className="planet-core__label">{t.planetCore.label(codename)}</span>
        <span className="planet-core__count">{uniqueCount}</span>
      </header>

      <div className="planet-core__groups" id="planet-core-groups" ref={groupsRef}>
        {visibleGroups.map((group, groupIndex) => (
          <div key={group.id} className="planet-core__group">
            <span className="planet-core__group-label">{group.label}</span>
            <div className="planet-core__tools">
              {group.tools.map((tool) =>
                tool.navigable && navigation ? (
                  <button
                    key={tool.id}
                    type="button"
                    className="planet-core__tool planet-core__tool--button"
                    onClick={() => navigation.openSalto(tool.canonical!)}
                    aria-label={t.planetCore.seeProjectsWith(tool.name)}
                    title={t.planetCore.seeProjectsWith(tool.name)}
                  >
                    {tool.name}
                  </button>
                ) : (
                  <span key={tool.id} className="planet-core__tool">
                    {tool.name}
                  </span>
                ),
              )}
              {groupIndex === 0 && (
                <span className="planet-core__rest">+{uniqueCount - group.tools.length}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <footer className="planet-core__footer">
        <div className="planet-core__meta">
          {statsCount > 0 && <span>{t.planetCore.skills(statsCount)}</span>}
          {hasAI && <span className="planet-core__signal">{t.planetCore.aiIntegrated}</span>}
        </div>

        {hasMoreGroups && (
          <button
            type="button"
            className="planet-core__toggle"
            onClick={() => setExpanded((current) => !current)}
            aria-expanded={expanded}
            aria-controls="planet-core-groups"
          >
            {expanded ? t.planetCore.collapse : t.planetCore.showAll(hiddenGroups)}
          </button>
        )}
      </footer>
    </section>
  );
};
