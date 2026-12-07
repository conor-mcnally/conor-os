import React, { useState } from 'react';
import { useCopy } from '../copy';
import { useList } from '../store';
import { Panel, RemoveButton, TextField } from './ui';

const PRIORITIES = ['urgent', 'soon', 'low'];

const BADGE = {
  urgent: 'bg-danger-soft text-danger',
  soon:   'bg-warn-soft text-warn',
  low:    'bg-subtle text-ink-muted',
  done:   'bg-success-soft text-success',
};

const BADGE_CLASS = 'shrink-0 rounded-full px-2 py-0.5 text-xs font-medium capitalize';

export default function QuestsPanel() {
  const [quests, { add, update, remove, setAll }] = useList('quests');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const copy = useCopy();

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
      title={copy.tasks}
      aside={`${doneCount}/${quests.length} done`}
      delay={0.2}
      editing={editing}
      onToggleEdit={() => setEditing(e => !e)}
    >
      <div className="divide-y divide-line">
        {sorted.map(quest => (
          <div key={quest.id} className="flex items-center gap-3 py-2">
            <button
              type="button"
              onClick={() => update(quest.id, { done: !quest.done })}
              title="Toggle complete"
              aria-label={`Mark "${quest.label}" as ${quest.done ? 'not done' : 'done'}`}
              className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold text-on-accent transition-colors ${
                quest.done ? 'border-success bg-success' : 'border-line-strong hover:border-accent'
              }`}
            >
              {quest.done && '✓'}
            </button>

            {editing ? (
              <>
                <TextField
                  value={quest.label}
                  onChange={label => update(quest.id, { label })}
                  aria-label="Task"
                  className="flex-1"
                />
                <button
                  type="button"
                  onClick={() => cyclePriority(quest)}
                  title="Change priority"
                  className={`${BADGE_CLASS} ${BADGE[quest.priority]} ring-1 ring-inset ring-line-strong hover:opacity-80`}
                >
                  {quest.priority}
                </button>
                <RemoveButton label={quest.label} onClick={() => remove(quest.id)} />
              </>
            ) : (
              <>
                <div className={`flex-1 text-sm ${quest.done ? 'text-ink-faint line-through' : 'text-ink'}`}>
                  {quest.label}
                </div>
                <div className={`${BADGE_CLASS} ${BADGE[quest.done ? 'done' : quest.priority]}`}>
                  {quest.done ? 'done' : quest.priority}
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={addQuest} className="mt-3">
        <TextField
          value={draft}
          onChange={setDraft}
          placeholder={copy.newTaskHint}
          aria-label="New task"
          className="w-full"
        />
      </form>

      {editing && doneCount > 0 && (
        <button
          type="button"
          onClick={() => setAll(list => list.filter(q => !q.done))}
          className="mt-2 rounded-md px-2 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-danger-soft hover:text-danger"
        >
          Clear {doneCount} completed
        </button>
      )}
    </Panel>
  );
}
