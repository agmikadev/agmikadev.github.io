import React, { useCallback, useRef, useState } from "react";
import { loadMissions } from "@/lib/portfolio-api";
import { MISSION_ARCHIVE, type MissionType } from "../Planetary/data/MissionData";
import { useLocale } from "@/i18n/use-locale";

const loadCvPreview = () => import("./CvPreview");

const CvPreview = React.lazy(() =>
  loadCvPreview().then((module) => ({ default: module.CvPreview })),
);

/**
 * Replaces the old /resume.pdf link: opens a print-ready CV built from the
 * profile and the current mission data at the moment of the click.
 */
export const CvDownloadButton: React.FC = () => {
  const { t } = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [missions, setMissions] = useState<MissionType[] | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const openPreview = useCallback(async () => {
    if (isLoading) return;

    setIsLoading(true);
    try {
      // Force a fresh D1 read so the CV reflects the latest projects, and fetch
      // the lazy preview chunk in parallel: the button keeps its loading state
      // until both are ready, so there is no idle gap before the dialog opens.
      const [remote] = await Promise.all([loadMissions({ force: true }), loadCvPreview()]);
      setMissions(remote && remote.length > 0 ? remote : MISSION_ARCHIVE);
      setIsOpen(true);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  const closePreview = useCallback(() => {
    setIsOpen(false);
    requestAnimationFrame(() => {
      buttonRef.current?.focus({ preventScroll: true });
    });
  }, []);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="resume-download-btn"
        onClick={openPreview}
        disabled={isLoading}
        aria-haspopup="dialog"
        aria-label={t.cv.downloadAria}
        title={t.cv.downloadTitle}
      >
        <span className="btn-icon" aria-hidden="true">
          {isLoading ? "…" : "↓"}
        </span>
        <span className="btn-text">{isLoading ? t.cv.generating : t.cv.download}</span>
      </button>

      {isOpen && missions && (
        <React.Suspense fallback={null}>
          <CvPreview missions={missions} onClose={closePreview} />
        </React.Suspense>
      )}
    </>
  );
};
