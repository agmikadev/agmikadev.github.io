import React, { useCallback, useState } from "react";
import "./OnboardingOverlay.css";
import { ESCAPE_LAYER, useEscapeLayer } from "@/lib/use-escape-layer";
import { useSaltoNavigation } from "../Salto/SaltoNavigationContext";
import { cvProfile } from "../Cv/data/profile";
import { useLocale } from "@/i18n/use-locale";
import { LOCALE_LANG } from "@/i18n/locale";

/**
 * Compact first-visit card. It introduces the two navigation modes without
 * blocking the solar system or competing with the single express-mode switch.
 */
export const OnboardingOverlay: React.FC = () => {
  const navigation = useSaltoNavigation();
  const { locale, t } = useLocale();
  const [visible, setVisible] = useState(() => {
    try {
      return !localStorage.getItem("hasSeenOnboarding:v2");
    } catch {
      return true;
    }
  });

  const dismiss = useCallback(() => {
    try {
      localStorage.setItem("hasSeenOnboarding:v2", "true");
    } catch {
      // Private mode can block storage; dismissal still works for this session.
    }
    setVisible(false);
  }, []);

  useEscapeLayer(visible, ESCAPE_LAYER.onboarding, dismiss);

  if (!visible) return null;

  return (
    <div className="onboarding-overlay" role="dialog" aria-labelledby="onboarding-title">
      <div className="onboarding-content">
        <button
          type="button"
          className="onboarding-close-x"
          onClick={dismiss}
          aria-label={t.onboarding.close}
        >
          ✕
        </button>

        <div className="onboarding-kicker">
          {t.onboarding.kicker(
            cvProfile.name.toLocaleUpperCase(LOCALE_LANG[locale]),
          )}
        </div>
        <h2 id="onboarding-title">{t.pitch}</h2>
        <p className="onboarding-role">{t.onboarding.role}</p>
        <p className="onboarding-copy">{t.onboarding.copy}</p>

        <div className="onboarding-actions">
          <button
            type="button"
            className="onboarding-primary"
            onClick={() => {
              navigation?.openSalto();
              dismiss();
            }}
          >
            {t.onboarding.projects}
          </button>
          <button
            type="button"
            className="onboarding-secondary"
            onClick={dismiss}
          >
            {t.onboarding.explore}
          </button>
        </div>

        <p className="onboarding-hint">{t.onboarding.hint}</p>
      </div>
    </div>
  );
};
