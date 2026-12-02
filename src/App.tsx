import ConsoleShell from "./components/ConsoleShell";
import { LocaleProvider } from "./i18n/LocaleProvider";

/**
 * The loading spinner lives as static markup inside #root in index.html, so it
 * paints before any JavaScript runs; React replaces it with the console on the
 * first render instead of rendering a spinner and waiting extra frames.
 */
function App() {
  return (
    <LocaleProvider>
      <div>
        <ConsoleShell />
      </div>
    </LocaleProvider>
  );
}

export default App;
