import React from 'react';
import Header from './components/Header';
import HabitsPanel from './components/HabitsPanel';
import VitalsPanel from './components/VitalsPanel';
import SchedulePanel from './components/SchedulePanel';
import QuestsPanel from './components/QuestsPanel';
import CampaignsPanel from './components/CampaignsPanel';
import TreasuryPanel from './components/TreasuryPanel';
import StudiesPanel from './components/StudiesPanel';
import Footer from './components/Footer';

export default function App() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-void">
      {/* Atmospheric background gradients */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-atmosphere" />

      <div className="relative z-10 grid min-h-screen grid-rows-[auto_1fr_auto] gap-3 px-4 py-3.5">
        <Header />

        <main className="grid grid-cols-[1fr_1.5fr_1fr] items-start gap-3">
          {/* Left column */}
          <div className="flex flex-col gap-3">
            <HabitsPanel />
            <VitalsPanel />
          </div>

          {/* Centre column */}
          <div className="flex flex-col gap-3">
            <SchedulePanel />
            <QuestsPanel />
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-3">
            <CampaignsPanel />
            <TreasuryPanel />
            <StudiesPanel />
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
