// Picks an emoji for a habit from its name, e.g. "Morning run" → 🏃.
// First match wins, so more specific patterns come before general ones.

const RULES = [
  // "No …" / "Quit …" habits
  [/\b(smok|vap|cigarette)/, '🚭'],
  [/\b(no|less|quit|stop|limit)\b.*\b(phone|screen|social|scroll|instagram|tiktok|youtube)/, '📵'],
  [/^(no|quit|stop|avoid|zero)\b/, '🚫'],

  // Movement
  [/\b(run|running|jog|5k|10k|marathon)/, '🏃'],
  [/\b(gym|lift|weights|strength|workout|work out|press.?ups?|push.?ups?|pull.?ups?|squat)/, '🏋️'],
  [/\b(swim)/, '🏊'],
  [/\b(cycl|bike|biking|ride|spin)/, '🚴'],
  [/\b(yoga|pilates)/, '🧘'],
  [/\b(stretch|mobility|foam roll)/, '🤸'],
  [/\b(dog)/, '🐕'],
  [/\b(walk|steps|hike|hiking)/, '🚶'],
  [/\b(climb|boulder)/, '🧗'],
  [/\b(football|soccer|tennis|padel|basketball|golf|sport)/, '⚽'],

  // Body and mind
  [/\b(cold plunge|cold shower|ice bath|cold water)/, '🧊'],
  [/\b(sauna)/, '♨️'],
  [/\b(meditat|mindful|breath|breathwork)/, '🧘'],
  [/\b(gratitude|grateful|pray|prayer)/, '🙏'],
  [/\bmake (the |my )?bed\b/, '🛏️'],
  [/\b(sleep|bed|bedtime|nap)\b/, '😴'],
  [/\b(wake|early|sunrise|morning routine)/, '🌅'],
  [/\b(water|hydrat)/, '💧'],
  [/\b(vitamin|supplement|creatine|meds|medication|pill|omega)/, '💊'],
  [/\b(protein)/, '🥩'],
  [/\b(cook|meal prep|recipe)/, '🍳'],
  [/\b(fruit|veg|salad|healthy eat|eat well|diet|nutrition)/, '🥗'],
  [/\b(coffee|caffeine)/, '☕'],
  [/\b(sugar|sweets|snack)/, '🍬'],
  [/\b(alcohol|sober|drink|beer|wine)/, '🍺'],
  [/\b(teeth|floss|brush)/, '🪥'],
  [/\b(skincare|skin care|moisturi[sz]e|sunscreen|spf)/, '🧴'],
  [/\b(posture)/, '🧍'],
  [/\b(therapy|mood|mental)/, '💭'],

  // Mind and skills
  [/\b(journal|diary)/, '📓'],
  [/\b(writ|blog)/, '✍️'],
  [/\b(read|book|kindle)/, '📚'],
  [/\b(study|studying|learn|revise|revision|course|lesson|tome)/, '📖'],
  [/\b(code|coding|program|leetcode|dev|build)/, '💻'],
  [/\b(spanish|french|german|italian|japanese|language|duolingo)/, '🗣️'],
  [/\b(piano|keys)/, '🎹'],
  [/\b(guitar|bass|music|practi[cs]e|instrument|sing)/, '🎸'],
  [/\b(draw|sketch|paint|art)/, '🎨'],
  [/\b(photo)/, '📷'],
  [/\b(podcast|listen)/, '🎧'],
  [/\b(news)/, '📰'],

  // Life admin
  [/\b(clean|tidy|chores|hoover|vacuum|dishes)/, '🧹'],
  [/\b(laundry|washing)/, '🧺'],
  [/\b(budget|save|saving|money|invest|spend)/, '💰'],
  [/\b(plant|garden)/, '🪴'],
  [/\b(call|text|mum|mom|dad|family|friend)/, '📞'],
  [/\b(plan|review|inbox|email)/, '🗒️'],
];

export const FALLBACK_EMOJI = '⭐';

// Extra patterns for countdowns (events rather than habits)
const EVENT_RULES = [
  [/\b(birthday|bday)/, '🎂'],
  [/\b(christmas|xmas)/, '🎄'],
  [/\b(new year|nye)/, '🎆'],
  [/\b(halloween)/, '🎃'],
  [/\b(easter)/, '🐣'],
  [/\b(valentine)/, '💘'],
  [/\b(anniversary)/, '💞'],
  [/\b(wedding|engagement)/, '💍'],
  [/\b(baby|due date)/, '👶'],
  [/\b(holiday|trip|travel|flight|vacation|abroad|getaway)/, '✈️'],
  [/\b(festival|concert|gig|tour)/, '🎵'],
  [/\b(exam|test|deadline|interview|presentation)/, '📝'],
  [/\b(graduat)/, '🎓'],
  [/\b(move|moving|new flat|new house)/, '🏠'],
  [/\b(race|half.?marathon|marathon|parkrun|10k|5k)/, '🏃'],
  [/\b(payday|pay day)/, '💷'],
  [/\b(match|game)/, '🏟️'],
  [/\b(party)/, '🎉'],
];

// Emoji for a countdown: event patterns first, then habit ones, then 📅
export function eventEmoji(name) {
  const text = String(name || '').toLowerCase().trim();
  const rule = EVENT_RULES.find(([pattern]) => pattern.test(text));
  if (rule) return rule[1];
  const fromHabits = emojiFor(text);
  return fromHabits === FALLBACK_EMOJI ? '📅' : fromHabits;
}

export function emojiFor(name) {
  const text = String(name || '').toLowerCase().trim();
  if (!text) return FALLBACK_EMOJI;
  const rule = RULES.find(([pattern]) => pattern.test(text));
  return rule ? rule[1] : FALLBACK_EMOJI;
}

// The emoji to show: one you picked, otherwise the automatic one
export const habitEmoji = (habit) => (habit.icon && habit.icon.trim()) || emojiFor(habit.label);
