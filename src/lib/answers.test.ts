import { describe, expect, it } from 'vitest';
import { answersMatch, normalizeAnswer, sequenceMatch } from './answers';
import { gradeExercise } from './grade';
import type { MultipleChoiceExercise } from '../content/types';

describe('answer helpers', () => {
  it('ignores case, punctuation, and IAST diacritics', () => {
    expect(normalizeAnswer('Dhanyavādaḥ!')).toBe('dhanyavadah');
    expect(answersMatch('dhanyavadah', ['dhanyavādaḥ'])).toBe(true);
    expect(answersMatch('Gracias.', ['gracias'])).toBe(true);
  });

  it('compares word-bank sequences', () => {
    expect(sequenceMatch(['Hola', 'amigo'], ['hola', 'amigo'])).toBe(true);
    expect(sequenceMatch(['amigo', 'Hola'], ['Hola', 'amigo'])).toBe(false);
  });
});

describe('exercise grading', () => {
  const exercise: MultipleChoiceExercise = {
    id: 'q1',
    type: 'multiple-choice',
    prompt: 'Choose',
    question: 'Hola',
    choices: [
      { id: 'a', label: 'Hello' },
      { id: 'b', label: 'Goodbye' },
    ],
    correctId: 'a',
    explanation: 'Hola means hello.',
    itemIds: ['es-hola'],
  };

  it('scores multiple choice by option id', () => {
    expect(gradeExercise(exercise, { choiceId: 'a' })).toBe(true);
    expect(gradeExercise(exercise, { choiceId: 'b' })).toBe(false);
  });
});
