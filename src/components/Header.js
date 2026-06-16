import React, { useState, useEffect } from 'react';
import { HERO } from '../data';

export default function Header() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const pad = n => String(n).padStart(2, '0');
  const timeStr = `${pad(time.getHours())}:${pad(time.getMinutes())}:${pad(time.getSeconds())}`;
  const dateStr = `${days[time.getDay()]} · ${time.getDate()} ${months[time.getMonth()]} · ${time.getFullYear()}`;

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingBottom: '12px',
      borderBottom: '1px solid var(--border-main)',
      position: 'relative',
    }}>
      {/* After line glow */}
      <div style={{
        position: 'absolute', bottom: '-3px', left: 0, right: 0,
        height: '1px', background: 'rgba(100,160,220,0.08)',
      }} />

      {/* Crest + title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{
          width: 42, height: 42,
          background: 'rgba(18,30,50,0.9)',
          border: '1px solid var(--border-glow)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 20, color: 'var(--ice)',
          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
        }}>
          ᛞ
        </div>
        <div>
          <div style={{
            fontFamily: 'var(--font-title)',
            fontSize: 17, fontWeight: 600,
            color: 'var(--ice)',
            letterSpacing: '3px',
          }}>
            Chronicle of {HERO.name}
          </div>
          <div style={{
            fontFamily: 'var(--font-body)',
            fontStyle: 'italic',
            fontSize: 11,
            color: 'var(--text-dim)',
            letterSpacing: '2px',
          }}>
            {HERO.title}
          </div>
        </div>
      </div>

      {/* Clock */}
      <div style={{ textAlign: 'right' }}>
        <div style={{
          fontFamily: 'var(--font-title)',
          fontSize: 16,
          color: 'var(--ice)',
          letterSpacing: '2px',
        }}>
          {timeStr}
        </div>
        <div style={{
          fontFamily: 'var(--font-title)',
          fontSize: 9,
          color: 'var(--text-dim)',
          letterSpacing: '1px',
          marginTop: 2,
        }}>
          {dateStr}
        </div>
      </div>
    </div>
  );
}
