import { describe, expect, it } from 'vitest';
import { createCard, isDue, qualityFromResult, reviewCard } from './srs';

describe('SM-2 scheduler', () => {
  it('schedules a first successful review one day later', () => {
    const card = reviewCard(createCard('namah', '2026-12-24'), 5, '2026-12-24');
    expect(card.repetitions).toBe(1);
    expect(card.interval).toBe(1);
    expect(card.due).toBe('2026-12-25');
    expect(isDue(card, '2026-12-24')).toBe(false);
    expect(isDue(card, '2026-12-25')).toBe(true);
  });

  it('uses a six-day interval after the second success', () => {
    const first = reviewCard(createCard('hola', '2026-12-24'), 4, '2026-12-24');
    const second = reviewCard(first, 5, '2026-12-25');
    expect(second.interval).toBe(6);
    expect(second.due).toBe('2026-12-31');
  });

  it('resets repetitions after a failed review', () => {
    const learned = reviewCard(createCard('merci', '2026-12-24'), 5, '2026-12-24');
    const failed = reviewCard(learned, 1, '2026-12-25');
    expect(failed.repetitions).toBe(0);
    expect(failed.interval).toBe(1);
    expect(failed.lapses).toBe(1);
  });

  it('maps correctness onto SM-2 quality scores', () => {
    expect(qualityFromResult(true)).toBe(5);
    expect(qualityFromResult(true, true)).toBe(3);
    expect(qualityFromResult(false)).toBe(1);
  });
});
