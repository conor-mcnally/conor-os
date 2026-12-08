import React, { useState } from 'react';
import { useCopy } from '../copy';
import { useList } from '../store';
import { AddButton, BAR_COLORS, ColorSwatch, named, Panel, ProgressSlider, RemoveButton, TextField } from './ui';

export default function CampaignsPanel() {
  const [campaigns, { add, update, remove, setAll }] = useList('campaigns');
  const [focusId, setFocusId] = useState(null); // newly added goal, to focus its name
  const [editing, setEditing] = useState(false);
  const copy = useCopy();

  const cycleColor = (c) =>
    update(c.id, { color: BAR_COLORS[(BAR_COLORS.indexOf(c.color) + 1) % BAR_COLORS.length] });

  return (
    <Panel title={copy.goals} delay={0.25} editing={editing} onToggleEdit={() => { if (editing) setAll(list => list.filter(named)); setFocusId(null); setEditing(e => !e); }}>
      <div className="space-y-2.5">
        {campaigns.map(c => (
          <div key={c.id}>
            {editing ? (
              <div className="mb-2 flex items-center gap-1.5">
                <TextField
                  value={c.label}
                  onChange={label => update(c.id, { label })}
                  aria-label="Goal"
                  placeholder={copy.newGoal}
                  autoFocus={c.id === focusId}
                  className="flex-1"
                />
                <ColorSwatch color={c.color} onClick={() => cycleColor(c)} />
                <RemoveButton label={c.label} onClick={() => remove(c.id)} />
              </div>
            ) : (
              <div className="flex justify-between gap-2 text-sm">
                <span className="text-ink">{c.label}</span>
                <span className="font-semibold tabular-nums text-ink">{c.progress}%</span>
              </div>
            )}
            {/* Click or drag the bar to set progress */}
            <ProgressSlider
              value={c.progress}
              color={c.color}
              onChange={progress => update(c.id, { progress })}
              label={`${c.label} progress`}
            />
          </div>
        ))}
      </div>

      {editing && (
        <AddButton onClick={() => setFocusId(add({ label: '', progress: 0, color: 'ice' }))}>
          {copy.addGoal}
        </AddButton>
      )}
    </Panel>
  );
}
