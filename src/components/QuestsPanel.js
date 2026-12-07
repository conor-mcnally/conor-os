import React, { useState } from 'react';
import { useList } from '../store';
import { Panel, RemoveButton, TextField } from './ui';

const PRIORITIES = ['urgent', 'soon', 'low'];

const BADGE = {
  urgent: 'border-[#4a1808] bg-[rgb(80_20_10/0.2)] text-[#a03820]',
  soon:   'border-[#4a4010] bg-[rgb(60_50_5/0.2)] text-[#8a7820]',
  low:    'border-edge-faint bg-transparent text-ink-dim',
};

const BADGE_CLASS = 'shrink-0 border px-[5px] py-0.5 font-title text-[8px] uppercase tracking-[1px]';

export default function QuestsPanel() {
  const [quests, { add, update, remove, setAll }] = useList('quests');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const doneCount = quests.filter(q => q.done).length;

  const sorted = [...quests].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    return PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority);
  });

  const cyclePriority = (q) =>
    update(q.id, { priority: PRIORITIES[(PRIORITIES.indexOf(q.priority) + 1) % PRIORITIES.length] });

  const addQuest = (e) => {
    e.preventDefault();
    const label = draft.trim();
    if (!label) return;
    add({ label, priority: 'soon', done: false });
    setDraft('');
  };

  return (
    <Panel
      title="Active Quests"
      aside={`${doneCount}/${quests.length}`}
      delay={0.2}
      editing={editing}
      onToggleEdit={() => setEditing(e => !e)}
    >
      {sorted.map(quest => (
        <div key={quest.id} className="flex items-start gap-2 border-b border-edge-faint py-1.5">
          <button
            type="button"
            onClick={() => update(quest.id, { done: !quest.done })}
            title="Toggle complete"
            aria-label={`Mark "${quest.label}" as ${quest.done ? 'not done' : 'done'}`}
            className={`mt-1 flex size-[11px] shrink-0 rotate-45 cursor-pointer items-center justify-center border transition-colors ${
              quest.done
                ? 'border-ice bg-ice-dim/25'
                : 'border-edge-glow bg-well/90 hover:border-ice hover:bg-ice/[0.12]'
            }`}
          >
            {quest.done && (
              <span className="block -rotate-45 text-[6px] text-ice">✦</span>
            )}
          </button>

          {editing ? (
            <>
              <TextField
                value={quest.label}
                onChange={label => update(quest.id, { label })}
                aria-label="Quest"
                className="flex-1 text-[13px] italic"
              />
              <button
                type="button"
                onClick={() => cyclePriority(quest)}
                title="Change priority"
                className={`${BADGE_CLASS} ${BADGE[quest.priority]} hover:brightness-150`}
              >
                {quest.priority}
              </button>
              <RemoveButton label={quest.label} onClick={() => remove(quest.id)} />
            </>
          ) : (
            <>
              <div className={`flex-1 text-[13px] italic leading-[1.4] ${quest.done ? 'text-ink-dim line-through' : 'text-ink'}`}>
                {quest.label}
              </div>
              <div className={`${BADGE_CLASS} ${BADGE[quest.priority]}`}>
                {quest.done ? 'done' : quest.priority}
              </div>
            </>
          )}
        </div>
      ))}

      <form onSubmit={addQuest} className="mt-2.5">
        <TextField
          value={draft}
          onChange={setDraft}
          placeholder="New quest… (Enter to add)"
          aria-label="New quest"
          className="w-full text-[13px] italic"
        />
      </form>

      {editing && doneCount > 0 && (
        <button
          type="button"
          onClick={() => setAll(list => list.filter(q => !q.done))}
          className="mt-2 font-title text-[8px] uppercase tracking-[2px] text-ink-dim transition-colors hover:text-danger"
        >
          Clear {doneCount} completed
        </button>
      )}
    </Panel>
  );
}
