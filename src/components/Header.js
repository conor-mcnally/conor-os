import React from 'react';
import { useSection } from '../store';
import ThemePicker from './ThemePicker';
import { useNow } from '../time';
import { InlineEdit } from './ui';

function greeting(hour) {
  if (hour < 5) return 'Good night';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function Header() {
  const [hero, setHero] = useSection('hero');
  const time = useNow(1000);

  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const pad = n => String(n).padStart(2, '0');
  const timeStr = `${pad(time.getHours())}:${pad(time.getMinutes())}:${pad(time.getSeconds())}`;
  const dateStr = `${days[time.getDay()]}, ${time.getDate()} ${months[time.getMonth()]} ${time.getFullYear()}`;

  return (
    <header className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-accent font-display text-lg font-semibold text-on-accent">
          {hero.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="font-display text-xl font-semibold tracking-tight text-ink">
            {greeting(time.getHours())},{' '}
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
              label="your subtitle"
              inputClassName="w-80"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <ThemePicker />
        <div className="text-right">
          <div className="font-display text-xl font-semibold tabular-nums text-ink">{timeStr}</div>
          <div className="text-sm text-ink-muted">{dateStr}</div>
        </div>
      </div>
    </header>
  );
}
