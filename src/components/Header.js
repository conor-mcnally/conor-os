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
    <div className='flex items-center justify-between pb-3 border-b border-[var(--border-main)] relative'>

      {/* Afterline glow */}
      <div className='absolute bottom-[-3px] left-0 right-0 h-px bg-[rgba(100,160,220,0.08)]' />


      {/* Crest + title */}
      <div className='flex items-center gap-[14px]'>
        <div className='w-[42px] h-[42px] bg-[rgba(18,30,50,0.9)] border border-[var(--border-glow)] flex items-center justify-center text-[20px] text-[var(--ice)]'
          style={{clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)'}}>
          ᛞ
        </div>
        <div>
          <div className='text-[17px] text-[var(--ice)] tracking-[3px] font-semibold' style={{ fontFamily: 'var(--font-title)' }}>
            Chronicle of {HERO.name}
          </div>
          <div className='font-[var(--font-body)] italic text-[11px] text-[var(--text-dim)] tracking-[2px]'>
            {HERO.title}
          </div>
        </div>
      </div>

      {/* Clock */}
      <div className='text-right'>
        <div className='font-[var(--font-title)] text-[16px] text-[var(--ice)] tracking-[2px]'>
          {timeStr}
        </div>
        <div className='font-[var(--font-title)] text-[9px] text-[var(--text-dim)] tracking-[1px] mt-[2px]'>
          {dateStr}
        </div>
      </div>
    </div>
  );
}
