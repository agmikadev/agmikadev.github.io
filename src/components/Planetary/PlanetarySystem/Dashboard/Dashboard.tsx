import React, { useState } from "react";
import { MissionsTab, AnalyticsTab } from "../../UI";
import { Card } from "../../UI/CardVariants";
import { StarBurst } from "../../UI/Symbols";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import type { PlanetModel } from "../../data";
import { useBeltTools } from "../../data/hooks";
import { ScreenAction } from "../../../ui/ScreenAction";
import { ProjectViewToggle, useProjectView } from "../../../Projects";
import { ErrorBoundary } from "../../../ErrorBoundary";
import { PlanetCore } from "./PlanetCore";
import { useLocale } from "@/i18n/use-locale";

import "./Dashboard.css";

const Planet3D = React.lazy(() =>
  import("./Planet3D").then((module) => ({ default: module.Planet3D })),
);

interface DashboardProps {
  planet: PlanetModel;
  isFetched: boolean;
  onBack?: () => void;
}

const BACK_ICON = (
  <svg
    width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

export const Dashboard: React.FC<DashboardProps> = ({ planet, isFetched, onBack }) => {
  const { t } = useLocale();
  const [activeTab, setActiveTab] = useState("missions");
  const { view } = useProjectView();
  const isBelt = planet.shape === "belt";
  const themeColor = planet.color;
  const planetArea = planet.area;
  const planetCodename = planet.name;
  const planetType = isBelt ? planet.area : planet.type;
  const planetDescription = planet.description;

  const beltTools = useBeltTools();
  const coreTools = isBelt ? beltTools : planet.tools;
  const coreStats = isBelt ? 0 : planet.stats.length;
  const coreHasAI = isBelt ? true : Boolean(planet.hasAI);

  if (!planetArea || !themeColor) return null;

  return (
    <div
      className="planet-hud"
      data-variant={isBelt ? "belt" : "planet"}
      style={{ "--theme-color": themeColor } as React.CSSProperties}
    >
      <div className="planet-hud__container">
        <div className="planet-hud__body">
          <div className="planet-hud__left">
            <Card variant="dark" className="planet-hud__info-card">
              {onBack && (
                <ScreenAction
                  className="planet-hud__back"
                  label={t.dashboard.back}
                  icon={BACK_ICON}
                  onClick={onBack}
                  ariaLabel={t.dashboard.backAria}
                />
              )}
              <div className="planet-hud__planet">
                <ErrorBoundary fallback={null}>
                  <React.Suspense fallback={null}>
                    <Planet3D planet={planet} />
                  </React.Suspense>
                </ErrorBoundary>
              </div>
              <div className="planet-hud__info">
                <div className="planet-hud__kicker">{t.dashboard.sector(planetCodename)}</div>
                <h1 className="planet-hud__title" style={{ "--planet-title-color": themeColor } as React.CSSProperties}>
                  <StarBurst size={22} /> {planetArea}
                </h1>
                <div className="planet-hud__debrief">
                  <strong>{t.dashboard.focus}</strong> {planetType}
                  {!isBelt && <br />}
                  {planetDescription}
                </div>
              </div>
              <PlanetCore
                codename={planetCodename ?? ""}
                tools={coreTools}
                statsCount={coreStats}
                hasAI={coreHasAI}
              />
            </Card>
          </div>

          <div className="planet-hud__right">
            {isFetched && (
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="planet-hud__tabs"
              >
                <div className="planet-hud__tabs-header">
                  <TabsList>
                    <TabsTrigger value="missions"><StarBurst size={14} /> {t.dashboard.projectsTab}</TabsTrigger>
                    <TabsTrigger value="analytics"><StarBurst size={14} /> {t.dashboard.skillsTab}</TabsTrigger>
                  </TabsList>
                  <div className="planet-hud__tabs-tools">
                    {!isBelt && (
                      <span className="planet-hud__perspective">
                        {t.dashboard.lens(planetArea)}
                      </span>
                    )}
                    {activeTab === "missions" && <ProjectViewToggle />}
                  </div>
                </div>
                <div
                  className="planet-hud__tabs-body"
                  data-view={activeTab === "missions" ? view : undefined}
                >
                  <div className="planet-hud__content">
                    <TabsContent value="missions">
                      {isBelt ? (
                        <MissionsTab variant="belt" />
                      ) : (
                        <MissionsTab planet={planet} />
                      )}
                    </TabsContent>
                    <TabsContent value="analytics">
                      {isBelt ? (
                        <AnalyticsTab variant="belt" />
                      ) : (
                        <AnalyticsTab planet={planet} />
                      )}
                    </TabsContent>
                  </div>
                </div>
              </Tabs>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
