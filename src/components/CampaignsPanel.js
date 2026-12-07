import React, { useState } from 'react';
import { useList } from '../store';
import { AddButton, BAR_COLORS, ColorSwatch, NumberField, Panel, ProgressBar, RemoveButton, TextField } from './ui';

export default function CampaignsPanel() {
  const [campaigns, { add, update, remove }] = useList('campaigns');
  const [editing, setEditing] = useState(false);

  const cycleColor = (c) =>
    update(c.id, { color: BAR_COLORS[(BAR_COLORS.indexOf(c.color) + 1) % BAR_COLORS.length] });

  return (
    <Panel title="Long Campaigns" delay={0.25} editing={editing} onToggleEdit={() => setEditing(e => !e)}>
      <div className="space-y-3">
        {campaigns.map(c => (
          <div key={c.id}>
            {editing ? (
              <div className="mb-1.5 flex items-center gap-1.5">
                <TextField
                  value={c.label}
                  onChange={label => update(c.id, { label })}
                  aria-label="Campaign"
                  className="flex-1 text-[12px] italic"
                />
                <NumberField
                  min={0}
                  max={100}
                  value={c.progress}
                  onChange={progress => update(c.id, { progress })}
                  aria-label="Progress percent"
                  className="w-10 text-right font-title text-[11px]"
                />
                <span className="font-title text-[11px] text-ink-dim">%</span>
                <ColorSwatch color={c.color} onClick={() => cycleColor(c)} />
                <RemoveButton label={c.label} onClick={() => remove(c.id)} />
              </div>
            ) : (
              <div className="mb-1 flex justify-between gap-2">
                <span className="text-[12px] italic text-ink">{c.label}</span>
                <span className="font-title text-[11px] text-ice">{c.progress}%</span>
              </div>
            )}
            <ProgressBar value={c.progress} color={c.color} />
          </div>
        ))}
      </div>

      {editing && (
        <AddButton onClick={() => add({ label: 'New campaign', progress: 0, color: 'ice' })}>
          add campaign
        </AddButton>
      )}
    </Panel>
  );
}
