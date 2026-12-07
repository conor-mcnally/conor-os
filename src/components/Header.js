import React, { useState, useEffect } from 'react';
import { useSection } from '../store';
import { InlineEdit } from './ui';

export default function Header() {
  const [hero, setHero] = useSection('hero');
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
    <header className="relative flex items-center justify-between border-b border-edge pb-3">
      {/* Afterline glow */}
      <div className="absolute -bottom-[3px] left-0 right-0 h-px bg-[rgb(100_160_220/0.08)]" />

      {/* Crest + title */}
      <div className="flex items-center gap-3.5">
        <div className="flex size-[42px] items-center justify-center border border-edge-glow bg-[rgb(18_30_50/0.9)] text-[20px] text-ice [clip-path:polygon(50%_0%,100%_25%,100%_75%,50%_100%,0%_75%,0%_25%)]">
          ᛞ
        </div>
        <div>
          <h1 className="font-title text-[17px] font-semibold tracking-[3px] text-ice">
            Chronicle of{' '}
            <InlineEdit
              value={hero.name}
              onSave={name => setHero(h => ({ ...h, name }))}
              label="your name"
              inputClassName="w-40 font-title text-[15px] tracking-[2px]"
            />
          </h1>
          <div className="text-[11px] italic tracking-[2px] text-ink-dim">
            <InlineEdit
              value={hero.title}
              onSave={title => setHero(h => ({ ...h, title }))}
              label="your title"
              className="italic"
              inputClassName="w-72 text-[11px] italic"
            />
          </div>
        </div>
      </div>

      {/* Clock */}
      <div className="text-right font-title">
        <div className="text-[16px] tracking-[2px] text-ice">{timeStr}</div>
        <div className="mt-0.5 text-[9px] tracking-[1px] text-ink-dim">{dateStr}</div>
      </div>
    </header>
  );
}
