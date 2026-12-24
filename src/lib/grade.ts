import { answersMatch, sequenceMatch } from './answers';
import type { Exercise } from '../content/types';

export interface GradeInput {
  choiceId?: string;
  tokens?: string[];
  text?: string;
  matchedIds?: string[];
}

export function gradeExercise(exercise: Exercise, input: GradeInput): boolean {
  switch (exercise.type) {
    case 'multiple-choice':
    case 'listen-choose':
      return input.choiceId === exercise.correctId;
    case 'translate':
      return sequenceMatch(input.tokens ?? [], exercise.answer);
    case 'match':
      return (input.matchedIds ?? []).length === exercise.pairs.length;
    case 'type-answer':
    case 'listen-type':
    case 'speak':
      return answersMatch(input.text ?? '', exercise.accepted);
    case 'fill-blank':
      return answersMatch(input.choiceId ?? input.text ?? '', [exercise.blank]);
    default:
      return false;
  }
}

export function correctAnswerLabel(exercise: Exercise): string {
  switch (exercise.type) {
    case 'multiple-choice':
    case 'listen-choose':
      return (
        exercise.choices.find((choice) => choice.id === exercise.correctId)?.label ?? ''
      );
    case 'translate':
      return exercise.answer.join(' ');
    case 'match':
      return exercise.pairs.map((pair) => `${pair.left} = ${pair.right}`).join(', ');
    case 'type-answer':
    case 'listen-type':
    case 'speak':
      return exercise.accepted[0] ?? '';
    case 'fill-blank':
      return exercise.blank;
    default:
      return '';
  }
}
