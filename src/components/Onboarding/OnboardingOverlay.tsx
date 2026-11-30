import React, { useCallback, useState } from "react";
import "./OnboardingOverlay.css";
import { ESCAPE_LAYER, useEscapeLayer } from "@/lib/use-escape-layer";
import { useSaltoNavigation } from "../Salto/SaltoNavigationContext";
import { cvProfile } from "../Cv/data/profile";

/**
 * Compact first-visit card. It introduces the two navigation modes without
 * blocking the solar system or competing with the single express-mode switch.
 */
export const OnboardingOverlay: React.FC = () => {
  const navigation = useSaltoNavigation();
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
          aria-label="Fechar boas-vindas"
        >
          ✕
        </button>

        <div className="onboarding-kicker">
          {cvProfile.name.toLocaleUpperCase("pt-BR")} // FULL STACK
        </div>
        <h2 id="onboarding-title">
          Full stack com base em design: entrego produtos de ponta a ponta — do
          design system ao deploy — com testes, CI e IA no fluxo.
        </h2>
        <p className="onboarding-role">Full Stack Developer</p>
        <p className="onboarding-copy">
          Comece pelos projetos ou explore a órbita: cada planeta é uma área e o
          cinturão é a camada de IA.
        </p>

        <div className="onboarding-actions">
          <button
            type="button"
            className="onboarding-primary"
            onClick={() => {
              navigation?.openSalto();
              dismiss();
            }}
          >
            VER PROJETOS
          </button>
          <button
            type="button"
            className="onboarding-secondary"
            onClick={dismiss}
          >
            EXPLORAR ÓRBITA
          </button>
        </div>

        <p className="onboarding-hint">Tab navega · Enter seleciona · Esc volta</p>
      </div>
    </div>
  );
};
