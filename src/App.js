import React from 'react';
import './index.css';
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
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-void)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Atmospheric background gradients */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
        background: `
          radial-gradient(ellipse at 15% 0%, rgba(30,60,100,0.18) 0%, transparent 55%),
          radial-gradient(ellipse at 85% 100%, rgba(10,20,40,0.25) 0%, transparent 50%)
        `
      }} />

      <div style={{
        position: 'relative', zIndex: 1,
        padding: '14px 16px',
        display: 'grid',
        gridTemplateRows: 'auto 1fr auto',
        gap: '12px',
        minHeight: '100vh',
      }}>
        <Header />

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.5fr 1fr',
          gap: '12px',
          alignItems: 'start',
        }}>
          {/* Left column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <HabitsPanel />
            <VitalsPanel />
          </div>

          {/* Centre column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <SchedulePanel />
            <QuestsPanel />
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <CampaignsPanel />
            <TreasuryPanel />
            <StudiesPanel />
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
}
