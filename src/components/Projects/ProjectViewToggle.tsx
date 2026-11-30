import React from "react";
import { LayoutGrid, List } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";
import { useProjectView, type ProjectView } from "./ProjectViewContext";
import { useLocale } from "@/i18n/use-locale";
import "./ProjectViewToggle.css";

interface ProjectViewToggleProps {
  className?: string;
}

/** Cards/list switch shared by SALTO and the planet HUD. */
export const ProjectViewToggle: React.FC<ProjectViewToggleProps> = ({
  className,
}) => {
  const { view, setView } = useProjectView();
  const { t } = useLocale();

  const VIEW_OPTIONS: { value: ProjectView; label: string; icon: React.ReactNode }[] = [
    {
      value: "cards",
      label: t.projects.cards,
      icon: <LayoutGrid size={14} aria-hidden="true" />,
    },
    {
      value: "list",
      label: t.projects.list,
      icon: <List size={14} aria-hidden="true" />,
    },
  ];

  return (
    <ToggleGroup
      type="single"
      value={view}
      onValueChange={(value) => {
        if (value === "cards" || value === "list") setView(value);
      }}
      className={`view-toggle ${className ?? ""}`.trim()}
      aria-label={t.projects.viewModeAria}
    >
      {VIEW_OPTIONS.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          className="view-toggle__item"
          data-view-option={option.value}
          aria-label={
            option.value === "cards"
              ? t.projects.viewAsCards
              : t.projects.viewAsList
          }
          title={
            option.value === "cards"
              ? t.projects.viewAsCards
              : t.projects.viewAsList
          }
        >
          {option.icon}
          <span className="view-toggle__label">{option.label}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
};
