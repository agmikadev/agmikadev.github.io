import { useState, useEffect } from 'react';
import ConsoleShell from './components/ConsoleShell';
import { LoadingSpinner } from './components/LoadingSpinner/LoadingSpinner';
import { LocaleProvider } from './i18n/LocaleProvider';

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsLoading(false);
      });
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <LocaleProvider>
      <div>
        {isLoading ? <LoadingSpinner /> : <ConsoleShell />}
      </div>
    </LocaleProvider>
  );
}

export default App;
