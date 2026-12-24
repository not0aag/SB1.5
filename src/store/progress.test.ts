import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEY, useProgress } from './progress';

describe('progress store', () => {
  beforeEach(() => {
    useProgress.getState().resetProgress();
    localStorage.clear();
  });

  it('awards XP, streak, and a first-lesson achievement', () => {
    useProgress.getState().completeLesson({
      lessonId: 'es-greetings',
      courseId: 'es',
      xpEarned: 15,
      accuracy: 100,
      mistakes: [],
      practicedItemIds: ['es-hola'],
      perfect: true,
    });

    const state = useProgress.getState();
    expect(state.xp).toBe(15);
    expect(state.streak).toBe(1);
    expect(state.achievements).toContain('first-lesson');
    expect(state.achievements).toContain('perfect-lesson');
    expect(state.completedLessons['es-greetings']?.crowns).toBe(1);
    expect(state.srs['es-hola']).toBeDefined();
  });

  it('loses hearts and can persist through localStorage', () => {
    useProgress.getState().loseHeart();
    expect(useProgress.getState().hearts).toBe(4);
    const raw = localStorage.getItem(STORAGE_KEY);
    expect(raw).toBeTruthy();
    expect(raw).toContain('"hearts":4');
  });
});
