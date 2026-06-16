// ============================================================
//  CONOR/OS — DATA CONFIG
//  Edit this file to update your dashboard content.
//  No React knowledge needed — just change the values below.
// ============================================================

export const HERO = {
  name: "Conor",
  title: "Dovahkiin of the Northern Reaches",
  subtitle: "Champion · Pathfinder · Builder",
};

// --- HABITS ---
// pips: array of 7 booleans (Mon–Sun), true = completed
export const HABITS = [
  { id: 1, label: "Dawn run",   pips: [true, true, true, true, true, false, false] },
  { id: 2, label: "Cold plunge",pips: [true, true, true, true, true, true,  true ] },
  { id: 3, label: "Study tome", pips: [true, true, false,true, false,false, false] },
  { id: 4, label: "Temperance", pips: [true, true, true, true, true, true,  true ] },
  { id: 5, label: "Chronicle",  pips: [true, true, true, true, false,false, false] },
];

// --- VITALS ---
// These will later be replaced by Garmin sync data
export const VITALS = {
  steps:       { value: 8340,  target: 10000, unit: "steps" },
  sleep:       { value: 7.2,   target: 8,     unit: "hrs"   },
  water:       { value: 1.8,   target: 3,     unit: "L"     },
  calories:    { value: 1840,  target: 2400,  unit: "kcal"  },
};

// --- SCHEDULE ---
// time: display string, active: true for the current block
export const SCHEDULE = [
  { time: "VII",  label: "Dawn protocol", detail: "run & chronicle",     active: false },
  { time: "IX",   label: "Deep craft",    detail: "forge the dashboard", active: false },
  { time: "XII",  label: "Midday rest",   detail: "& wandering",         active: false },
  { time: "XIV",  label: "Council of allies", detail: "client call",     active: true  },
  { time: "XVI",  label: "Apprenticeship hour", detail: "learning block",active: false },
  { time: "XIX",  label: "Evening vigil", detail: "wind-down",           active: false },
];

// --- QUESTS (tasks) ---
// priority: "urgent" | "soon" | "low"
// done: true | false
export const QUESTS = [
  { id: 1, label: "Finish the dashboard artefact",    priority: "urgent", done: false },
  { id: 2, label: "Dispatch payment to Liam",         priority: "urgent", done: false },
  { id: 3, label: "Review the treasury ledger",       priority: "low",    done: true  },
  { id: 4, label: "Seek the healer's counsel",        priority: "soon",   done: false },
  { id: 5, label: "Rewrite the scrolls of record",   priority: "low",    done: false },
  { id: 6, label: "Study chapters four and five",     priority: "low",    done: false },
];

// --- LONG CAMPAIGNS (goals) ---
// progress: 0–100
// color: "ice" | "fire" | "void" | "storm" | "gold"
export const CAMPAIGNS = [
  { id: 1, label: "Build the war chest — £10k",   progress: 68, color: "ice"   },
  { id: 2, label: "Conquer the half-marathon",     progress: 42, color: "fire"  },
  { id: 3, label: "Launch the side venture",       progress: 25, color: "void"  },
  { id: 4, label: "Master the arcane React arts",  progress: 61, color: "storm" },
];

// --- TREASURY (finance) ---
export const TREASURY = {
  month: "May",
  income: 3200,
  expenses: [
    { label: "Keep & lodging",     amount: -900  },
    { label: "Provisions",         amount: -280  },
    { label: "Guild subscriptions",amount: -64   },
  ],
};

// --- ARCANE STUDIES (learning) ---
// streak: number of days, progress: 0–100
export const STUDIES = [
  { id: 1, label: "React mastery",      streak: 12, progress: 61, icon: "⚡" },
  { id: 2, label: "Market divination",  streak: 5,  progress: 33, icon: "📈" },
  { id: 3, label: "Strength doctrine",  streak: 0,  progress: 18, icon: "⚔️" },
];

// --- WEEKLY QUOTE ---
export const MOTTO = "There is no greater glory than to forge your own path.";
