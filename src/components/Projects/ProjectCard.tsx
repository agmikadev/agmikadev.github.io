import React from "react";
import { canonicalTechList } from "../Planetary/data/technologies";
import { resolveMissionPerspective } from "../Planetary/data/perspectives";
import { ExternalLinkIcon } from "../ui/ExternalLinkIcon";
import { useSaltoNavigation } from "../Salto/SaltoNavigationContext";
import { Card } from "../Planetary/UI/CardVariants";
import { tierOf } from "../Planetary/data/ordering";
import { useLocale } from "@/i18n/use-locale";
import type { ProjectData } from "./types";
import "./ProjectCard.css";

interface ProjectCardProps {
  mission: ProjectData;
  compact?: boolean;
  perspectivePlanetId?: string;
  onTechClick?: (technology: string) => void;
  onOpenCase: (mission: ProjectData) => void;
}

const ProjectCardComponent: React.FC<ProjectCardProps> = ({
  mission,
  compact = false,
  perspectivePlanetId,
  onTechClick,
  onOpenCase,
}) => {
  const navigation = useSaltoNavigation();
  const { t } = useLocale();
  const tier = tierOf(mission);
  const perspective = resolveMissionPerspective(mission, perspectivePlanetId);
  const role = perspective?.role ?? mission.role;
  const summary = perspective?.summary ?? mission.summary;
  const highlights = perspective?.highlights ?? mission.highlights;
  const technologies = perspective?.technologies ?? mission.technologies;
  const visibleHighlights = highlights.slice(0, 3);
  const canonicalTechnologies = canonicalTechList(technologies);
  const visibleTechnologies = canonicalTechnologies.slice(0, 4);
  const hiddenTechnologies = canonicalTechnologies.length - visibleTechnologies.length;
  const handleTechClick =
    onTechClick ??
    (navigation
      ? (technology: string) => navigation.openSalto(technology)
      : undefined);

  const renderTechnology = (technology: string) => {
    if (handleTechClick) {
      return (
        <button
          key={technology}
          type="button"
          className="project-card__tag project-card__tag--button project-card__tag--active"
          onClick={() => handleTechClick(technology)}
          aria-label={t.projects.seeProjectsWith(technology)}
        >
          {technology}
        </button>
      );
    }

    return (
      <span key={technology} className="project-card__tag project-card__tag--active">
        {technology}
      </span>
    );
  };

  return (
    <Card
      variant="dark"
      className={`project-card ${compact ? "project-card--compact" : ""} ${perspective ? "project-card--perspective" : ""}`}
      data-tier={tier === "archive" ? "archive" : undefined}
    >
      {mission.imageUrl && (
        <div className="project-card__media">
          <img
            className="project-card__image"
            src={mission.imageUrl}
            alt={t.projects.imageAlt(mission.title)}
            loading="lazy"
            decoding="async"
          />
          <span className="project-card__year project-card__year--floating">{mission.year}</span>
        </div>
      )}

      <div className="project-card__content">
        <div className="project-card__header">
          <div className="project-card__heading">
            <h3 className="project-card__title">{mission.title}</h3>
            <div className="project-card__role">
              {role.toUpperCase()}
              {!mission.imageUrl && ` · ${mission.year}`}
            </div>
            {tier === "flagship" && (
              <span className="project-card__tier">{t.projects.featured}</span>
            )}
          </div>
          {!mission.imageUrl && <span className="project-card__year">{mission.year}</span>}
        </div>

        {mission.impactMetric && (
          <p className="project-card__impact-metric">{mission.impactMetric}</p>
        )}

        <p className="project-card__summary">{summary}</p>

        <div className="project-card__section">
          <span className="project-card__label project-card__label--accent">
            {t.projects.built}
          </span>
          <ul className="project-card__highlights">
            {visibleHighlights.map((highlight, index) => (
              <li key={index}>{highlight}</li>
            ))}
          </ul>
        </div>

        <div className="project-card__tags">
          {visibleTechnologies.map(renderTechnology)}
          {hiddenTechnologies > 0 && (
            <span className="project-card__tag project-card__tag--more">+{hiddenTechnologies}</span>
          )}
        </div>

        <div className="project-card__footer">
          <div className="project-card__links">
            {mission.external_links?.map((link) => (
              <a
                key={`${link.label}-${link.url}`}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="project-card__link"
                aria-label={t.projects.newTabAria(link.label)}
              >
                <ExternalLinkIcon />
                {link.label}
              </a>
            ))}
          </div>

          <button
            type="button"
            className="project-card__expand"
            onClick={() => onOpenCase(mission)}
            data-case-trigger={mission.id}
            aria-label={t.projects.viewFullCaseAria(mission.title)}
          >
            {t.projects.viewFullCase}
          </button>
        </div>
      </div>
    </Card>
  );
};

export const ProjectCard = React.memo(ProjectCardComponent);
ProjectCard.displayName = "ProjectCard";
