import React, { useState } from 'react';
import { useCopy } from '../copy';
import { useList } from '../store';
import { AddButton, BAR_COLORS, ColorSwatch, NumberField, Panel, ProgressBar, RemoveButton, TextField } from './ui';

export default function CampaignsPanel() {
  const [campaigns, { add, update, remove }] = useList('campaigns');
  const [editing, setEditing] = useState(false);
  const copy = useCopy();

  const cycleColor = (c) =>
    update(c.id, { color: BAR_COLORS[(BAR_COLORS.indexOf(c.color) + 1) % BAR_COLORS.length] });

  return (
    <Panel title={copy.goals} delay={0.25} editing={editing} onToggleEdit={() => setEditing(e => !e)}>
      <div className="space-y-3.5">
        {campaigns.map(c => (
          <div key={c.id}>
            {editing ? (
              <div className="mb-2 flex items-center gap-1.5">
                <TextField
                  value={c.label}
                  onChange={label => update(c.id, { label })}
                  aria-label="Goal"
                  className="flex-1"
                />
                <NumberField
                  min={0}
                  max={100}
                  value={c.progress}
                  onChange={progress => update(c.id, { progress })}
                  aria-label="Progress percent"
                  className="w-12 text-right"
                />
                <span className="text-sm text-ink-muted">%</span>
                <ColorSwatch color={c.color} onClick={() => cycleColor(c)} />
                <RemoveButton label={c.label} onClick={() => remove(c.id)} />
              </div>
            ) : (
              <div className="mb-1.5 flex justify-between gap-2 text-sm">
                <span className="text-ink">{c.label}</span>
                <span className="font-semibold tabular-nums text-ink">{c.progress}%</span>
              </div>
            )}
            <ProgressBar value={c.progress} color={c.color} />
          </div>
        ))}
      </div>

      {editing && (
        <AddButton onClick={() => add({ label: copy.newGoal, progress: 0, color: 'ice' })}>
          {copy.addGoal}
        </AddButton>
      )}
    </Panel>
  );
}
