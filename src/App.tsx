import { useState, useEffect } from 'react';
import ConsoleShell from './components/ConsoleShell';
import { LoadingSpinner } from './components/LoadingSpinner/LoadingSpinner';
import './App.css';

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
    <div>
      {isLoading ? <LoadingSpinner /> : <ConsoleShell />}
    </div>
  );
}

export default App;
