import React, { useEffect, useState } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Footer from './components/Footer';
import GarminDialog from './components/GarminDialog';
import CalendarDialog from './components/CalendarDialog';

export default function App() {
  const [customising, setCustomising] = useState(false);

  // Escape leaves Customise
  useEffect(() => {
    if (!customising) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setCustomising(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [customising]);

  return (
    <div className="min-h-screen bg-page">
      <div className="mx-auto grid min-h-screen max-w-[1600px] grid-rows-[auto_1fr_auto] gap-5 px-6 py-5">
        <Header customising={customising} onCustomise={() => setCustomising(c => !c)} />
        <Dashboard customising={customising} />
        <Footer />
      </div>

      <GarminDialog />
      <CalendarDialog />
    </div>
  );
}
