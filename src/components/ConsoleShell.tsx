import { useState, useEffect, useCallback, useMemo, useRef, type FC, type ReactNode } from 'react';
import './styles/ConsoleShell.css';
import './styles/Console.css';
import { SideStrip } from './SideStrip';
import { PlanetarySystem } from './Planetary';
import { ConsoleHeader } from './ConsoleHeader';
import { OnboardingOverlay } from './Onboarding/OnboardingOverlay';
import { SaltoScreen } from './Salto/SaltoScreen';
import { SaltoNavigationContext } from './Salto/SaltoNavigationContext';
import { ProjectViewProvider } from './Projects';
import { usePlanets } from './Planetary/data/hooks';
import type { PlanetModel } from './Planetary/data';
import { ESCAPE_LAYER, useEscapeLayer } from '@/lib/use-escape-layer';
import { useLocale } from '@/i18n/use-locale';

interface ConsoleShellProps {
  children?: ReactNode;
}

type Screen = 'orbit' | 'salto';

const HISTORY_SOURCE = 'star-system-portfolio';

interface ConsoleHistoryState {
  source: typeof HISTORY_SOURCE;
  screen: Screen;
  planetId: string | null;
  tech?: string;
  caseId?: string;
}

const readHistoryState = (): ConsoleHistoryState | null => {
  const state = window.history.state as Partial<ConsoleHistoryState> | null;
  return state?.source === HISTORY_SOURCE
    ? (state as ConsoleHistoryState)
    : null;
};

const pushHistoryState = (
  state: Omit<ConsoleHistoryState, 'source'>,
) => {
  window.history.pushState({ source: HISTORY_SOURCE, ...state }, '');
};

const goBackInHistory = () => {
  const state = readHistoryState();
  if (state && (state.screen !== 'orbit' || state.planetId)) {
    window.history.back();
  }
};

export const ConsoleShell: FC<ConsoleShellProps> = ({ children }) => {
  const { t } = useLocale();
  const planets = usePlanets();
  const [screen, setScreen] = useState<Screen>('orbit');
  const [selectedPlanetState, setSelectedPlanetState] = useState<PlanetModel | null>(null);
  const [isFetched, setIsFetched] = useState(false);
  const [saltoTech, setSaltoTech] = useState('all');
  const [saltoCaseId, setSaltoCaseId] = useState<string | undefined>();
  const [saltoKey, setSaltoKey] = useState(0);
  const selectedPlanet = useMemo(
    () =>
      selectedPlanetState
        ? planets.find((item) => item.id === selectedPlanetState.id) ??
          selectedPlanetState
        : null,
    [planets, selectedPlanetState],
  );
  const previousScreenRef = useRef<Screen>(screen);
  const lastOpenCaseRef = useRef<string | null>(null);
  // A locale change must localize the open planet without re-running the
  // history bootstrap (which would rewrite history.state back to the orbit).
  const planetsRef = useRef(planets);
  useEffect(() => {
    planetsRef.current = planets;
  }, [planets]);

  const applyHistoryState = useCallback((state: ConsoleHistoryState | null) => {
    if (!state) {
      setScreen('orbit');
      setSelectedPlanetState(null);
      setIsFetched(false);
      return;
    }

    setScreen(state.screen);
    const planet = state.planetId
      ? planetsRef.current.find((item) => item.id === state.planetId) ?? null
      : null;
    setSelectedPlanetState(planet);
    setIsFetched(planet !== null);

    if (state.screen === 'salto') {
      setSaltoTech(state.tech ?? 'all');
      setSaltoCaseId(state.caseId);
      setSaltoKey((key) => key + 1);
    }
  }, []);

  // Give the browser/system back gesture a history entry for each in-app
  // screen, so Back closes SALTO or the HUD instead of leaving the site.
  useEffect(() => {
    window.history.replaceState(
      {
        source: HISTORY_SOURCE,
        screen: 'orbit',
        planetId: null,
      } satisfies ConsoleHistoryState,
      '',
    );

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as Partial<ConsoleHistoryState> | null;
      applyHistoryState(
        state?.source === HISTORY_SOURCE
          ? (state as ConsoleHistoryState)
          : null,
      );
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [applyHistoryState]);

  const handleSelectPlanet = useCallback((planet: PlanetModel | null) => {
    if (planet) {
      pushHistoryState({ screen: 'orbit', planetId: planet.id });
      setSelectedPlanetState(planet);
      setIsFetched(true);
      return;
    }

    setSelectedPlanetState(null);
    setIsFetched(false);
    goBackInHistory();
  }, []);

  const handleFetchComplete = useCallback(() => {
    setIsFetched(true);
  }, []);

  const openSalto = useCallback(
    (technology = 'all', options?: { caseId?: string }) => {
      lastOpenCaseRef.current = options?.caseId ?? null;
      setSaltoCaseId(options?.caseId);
      pushHistoryState({
        screen: 'salto',
        planetId: selectedPlanet?.id ?? null,
        tech: technology,
        ...(options?.caseId ? { caseId: options.caseId } : {}),
      });
      setSaltoTech(technology);
      setSaltoKey((key) => key + 1);
      setScreen('salto');
    },
    [selectedPlanet],
  );

  const closeSalto = useCallback(() => {
    setScreen('orbit');
    goBackInHistory();
  }, []);

  useEscapeLayer(screen === 'salto', ESCAPE_LAYER.screen, closeSalto);

  // Restore focus to the SALTO trigger after the orbit remounts. When SALTO was
  // opened from inside a HUD, the HUD is the target the keyboard contract names.
  useEffect(() => {
    const wasSalto = previousScreenRef.current === 'salto';
    previousScreenRef.current = screen;
    if (!wasSalto || screen !== 'orbit') return;

    const frame = requestAnimationFrame(() => {
      const caseId = lastOpenCaseRef.current;
      const selector = selectedPlanet
        ? '.planet-hud__back'
        : caseId
          ? `.sidebar-brief__case[data-case-id="${CSS.escape(caseId)}"]`
          : '.orbit__salto';
      document
        .querySelector<HTMLElement>(selector)
        ?.focus({ preventScroll: true });
    });

    return () => cancelAnimationFrame(frame);
  }, [screen, selectedPlanet]);

  const navigation = useMemo(() => ({ openSalto }), [openSalto]);

  const isSalto = screen === 'salto';
  const isDashboard = !isSalto && selectedPlanet !== null;

  const command = isSalto
    ? t.console.cliSalto
    : isDashboard
      ? t.console.cliDashboard(selectedPlanet.area)
      : t.console.cliOrbit;

  return (
    <ProjectViewProvider>
      <SaltoNavigationContext.Provider value={navigation}>
        <main className="console" data-screen={screen}>
          <OnboardingOverlay />

          <ConsoleHeader
            key={isSalto ? 'salto' : isDashboard ? `dashboard-${selectedPlanet.id}` : 'orbit'}
            planetId={isSalto ? 'salto' : isDashboard ? selectedPlanet.id : 'orbit'}
            command={command}
            onComplete={isDashboard ? handleFetchComplete : undefined}
          />

          <div className="console__body">
            <section className="console__stage">
              <div className="console__screen">
                {isSalto ? (
                  <SaltoScreen
                    key={saltoKey}
                    initialTech={saltoTech}
                    initialCaseId={saltoCaseId}
                    onBack={closeSalto}
                  />
                ) : (
                  children || (
                    <PlanetarySystem
                      selectedPlanet={selectedPlanet}
                      onSelectPlanet={handleSelectPlanet}
                      isFetched={isFetched}
                      onOpenSalto={() => openSalto()}
                    />
                  )
                )}
              </div>
            </section>

            <SideStrip />
          </div>

          <footer className="console__footer">
            <div className="console__footer-text">
              {isSalto ? t.console.footerSalto : t.console.footerOrbit} // {t.console.footerStatus}
            </div>
            <div className="console__footer-line"></div>
            <div className="console__footer-stars">
              <span>✦</span><span>✦</span><span>✦</span>
            </div>
          </footer>
        </main>
      </SaltoNavigationContext.Provider>
    </ProjectViewProvider>
  );
};

export default ConsoleShell;
