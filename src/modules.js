// The dashboard's modules: one panel each. Where they go is in layout.js.
import HabitsPanel from './components/HabitsPanel';
import VitalsPanel from './components/VitalsPanel';
import SchedulePanel from './components/SchedulePanel';
import QuestsPanel from './components/QuestsPanel';
import CampaignsPanel from './components/CampaignsPanel';
import TreasuryPanel from './components/TreasuryPanel';
import StudiesPanel from './components/StudiesPanel';

// `title` is the key of the module's name in copy.js, so themes can rename it
export const MODULES = {
  habits:   { title: 'habits',   Component: HabitsPanel,    about: 'Daily habits with streaks' },
  health:   { title: 'health',   Component: VitalsPanel,    about: 'Steps, sleep, water and Garmin stats' },
  schedule: { title: 'schedule', Component: SchedulePanel,  about: 'Calendar and your routine' },
  tasks:    { title: 'tasks',    Component: QuestsPanel,    about: 'To-do list with priorities' },
  goals:    { title: 'goals',    Component: CampaignsPanel, about: 'Long-term goals with progress' },
  money:    { title: 'money',    Component: TreasuryPanel,  about: 'Pay, expenses and what’s left' },
  learning: { title: 'learning', Component: StudiesPanel,   about: 'Topics with streaks and targets' },
};
