export interface SrsCard {
  itemId: string;
  ease: number;
  interval: number;
  repetitions: number;
  due: string;
  lapses: number;
}

export function createCard(itemId: string, today: string): SrsCard {
  return {
    itemId,
    ease: 2.5,
    interval: 0,
    repetitions: 0,
    due: today,
    lapses: 0,
  };
}

/** SM-2 quality is 0–5. Scores below 3 reset the repetition streak. */
export function reviewCard(card: SrsCard, quality: number, today: string): SrsCard {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  let { ease, interval, repetitions, lapses } = card;

  if (q < 3) {
    repetitions = 0;
    interval = 1;
    lapses += 1;
  } else {
    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 6;
    else interval = Math.max(1, Math.round(interval * ease));
    repetitions += 1;
  }

  ease = Math.max(1.3, ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));

  return {
    ...card,
    ease: Number(ease.toFixed(2)),
    interval,
    repetitions,
    lapses,
    due: addDaysSafe(today, interval),
  };
}

export function isDue(card: SrsCard, today: string): boolean {
  return card.due <= today;
}

export function qualityFromResult(correct: boolean, hesitated = false): number {
  if (!correct) return 1;
  return hesitated ? 3 : 5;
}

function addDaysSafe(key: string, days: number): string {
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
