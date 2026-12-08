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
import GarminDialog from './components/GarminDialog';
import CalendarDialog from './components/CalendarDialog';

export default function App() {
  return (
    <div className="min-h-screen bg-page">
      <div className="mx-auto grid min-h-screen max-w-[1600px] grid-rows-[auto_1fr_auto] gap-5 px-6 py-5">
        <Header />

        <main className="grid grid-cols-[1fr_1.5fr_1fr] items-start gap-5">
          {/* Left column */}
          <div className="flex flex-col gap-5">
            <HabitsPanel />
            <VitalsPanel />
          </div>

          {/* Centre column */}
          <div className="flex flex-col gap-5">
            <SchedulePanel />
            <QuestsPanel />
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-5">
            <CampaignsPanel />
            <TreasuryPanel />
            <StudiesPanel />
          </div>
        </main>

        <Footer />
      </div>

      <GarminDialog />
      <CalendarDialog />
    </div>
  );
}
