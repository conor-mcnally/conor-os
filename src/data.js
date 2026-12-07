// ============================================================
//  CONOR/OS — STARTING DATA
//  This is what a brand-new dashboard starts with. After that,
//  everything is edited on the dashboard itself and saved in
//  the browser, so changes here won't show up on their own.
//  To load this file again, use "Reset" in the footer
//  (export a backup first if you want to keep your data).
// ============================================================

export const HERO = {
  name: "Conor",
  title: "Dovahkiin of the Northern Reaches",
  subtitle: "Champion · Pathfinder · Builder",
};

// --- HABITS ---
// pips: array of 7 booleans (Mon–Sun) for the current week, true = completed.
// They clear every Monday; past weeks are kept in the archive.
export const HABITS = [
  { id: 1, label: "Dawn run",   pips: [true, true, true, true, true, false, false] },
  { id: 2, label: "Cold plunge",pips: [true, true, true, true, true, true,  true ] },
  { id: 3, label: "Study tome", pips: [true, true, false,true, false,false, false] },
  { id: 4, label: "Temperance", pips: [true, true, true, true, true, true,  true ] },
  { id: 5, label: "Chronicle",  pips: [true, true, true, true, false,false, false] },
];

// --- VITALS ---
// Today's values. They reset to 0 at midnight (past days go to the archive).
// Steps and sleep fill in from Garmin when it has today's data.
// sleep.score: Garmin sleep score 0–100 (null = not logged yet)
export const VITALS = {
  steps:       { value: 8340,  target: 10000, unit: "steps" },
  sleep:       { value: 7.2,   target: 8,     unit: "hrs", score: null },
  water:       { value: 1.8,   target: 3,     unit: "L"     },
  calories:    { value: 1840,  target: 2400,  unit: "kcal"  },
};

// --- SCHEDULE ---
// time: 24-hour start time. The block that's on "now" follows the clock.
export const SCHEDULE = [
  { id: 1, time: "07:00", label: "Dawn protocol",       detail: "run & chronicle"     },
  { id: 2, time: "09:00", label: "Deep craft",          detail: "forge the dashboard" },
  { id: 3, time: "12:00", label: "Midday rest",         detail: "& wandering"         },
  { id: 4, time: "14:00", label: "Council of allies",   detail: "client call"         },
  { id: 5, time: "16:00", label: "Apprenticeship hour", detail: "learning block"      },
  { id: 6, time: "19:00", label: "Evening vigil",       detail: "wind-down"           },
];

// --- QUESTS (tasks) ---
// priority: "urgent" | "soon" | "low"
// done: true | false
export const QUESTS = [
  { id: 1, label: "Finish the dashboard artefact",    priority: "urgent", done: false },
  { id: 2, label: "Dispatch payment to Liam",         priority: "urgent", done: false },
  { id: 3, label: "Review the treasury ledger",       priority: "low",    done: true  },
  { id: 4, label: "Seek the healer's counsel",        priority: "soon",   done: false },
  { id: 5, label: "Rewrite the scrolls of record",    priority: "low",    done: false },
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
// The month is filled in automatically.
// pay: each payday this month, e.g. { id, date: "2026-12-04", amount: 780 }.
//   Starts empty every month (past months are kept in the archive).
// expenses: amounts are negative.
//   fixed: true  → same every month (rent, subscriptions), carried over as-is
//   fixed: false → varies (shopping), reset to £0 each month
export const TREASURY = {
  pay: [],
  expenses: [
    { id: 1, label: "Keep & lodging",      amount: -900, fixed: true  },
    { id: 2, label: "Provisions",          amount: -280, fixed: false },
    { id: 3, label: "Guild subscriptions", amount: -64,  fixed: true  },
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
