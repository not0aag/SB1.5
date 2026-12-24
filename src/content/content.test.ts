import { describe, expect, it } from 'vitest';
import { courses, flattenLessons } from './index';

describe('course content', () => {
  it('gives every course at least five lessons and four exercise types', () => {
    for (const course of courses) {
      const lessons = flattenLessons(course);
      const types = new Set(
        lessons.flatMap((lesson) => lesson.exercises.map((ex) => ex.type)),
      );
      expect(lessons.length).toBeGreaterThanOrEqual(5);
      expect(types.size).toBeGreaterThanOrEqual(4);
    }
  });

  it('keeps the original Sanskrit audio lesson', () => {
    const sanskrit = courses.find((course) => course.id === 'sa');
    const listen = flattenLessons(sanskrit!).find((lesson) => lesson.id === 'sa-listen');
    expect(
      listen?.exercises.some((exercise) => 'clip' in exercise && exercise.clip),
    ).toBe(true);
  });
});
