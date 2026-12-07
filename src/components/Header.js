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
  const dateStr = `${days[time.getDay()]}, ${time.getDate()} ${months[time.getMonth()]} ${time.getFullYear()}`;

  return (
    <header className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-accent text-lg font-semibold text-white">
          {hero.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">
            Chronicle of{' '}
            <InlineEdit
              value={hero.name}
              onSave={name => setHero(h => ({ ...h, name }))}
              label="your name"
              inputClassName="w-40 text-lg font-semibold"
            />
          </h1>
          <div className="text-sm text-ink-muted">
            <InlineEdit
              value={hero.title}
              onSave={title => setHero(h => ({ ...h, title }))}
              label="your title"
              inputClassName="w-80"
            />
          </div>
        </div>
      </div>

      <div className="text-right">
        <div className="text-xl font-semibold tabular-nums text-ink">{timeStr}</div>
        <div className="text-sm text-ink-muted">{dateStr}</div>
      </div>
    </header>
  );
}
