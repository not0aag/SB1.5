import type {
  Choice,
  Course,
  CourseId,
  Exercise,
  FillBlankExercise,
  Lesson,
  MatchExercise,
  MatchPair,
  MultipleChoiceExercise,
  ReviewItem,
  TranslateExercise,
  TypeExercise,
  Unit,
  VocabItem,
} from './types';

export function vocab(
  id: string,
  target: string,
  english: string,
  extras: Partial<VocabItem> = {},
): VocabItem {
  return {
    id,
    target,
    english,
    speakText: extras.speakText ?? extras.transliteration ?? target,
    ...extras,
  };
}

export function choice(id: string, label: string, sublabel?: string): Choice {
  return { id, label, sublabel };
}

export function mc(
  id: string,
  question: string,
  choices: Choice[],
  correctId: string,
  explanation: string,
  itemIds: string[],
  extras: Partial<MultipleChoiceExercise> = {},
): MultipleChoiceExercise {
  return {
    id,
    type: 'multiple-choice',
    prompt: extras.prompt ?? 'Choose the correct answer',
    question,
    choices,
    correctId,
    explanation,
    itemIds,
    ...extras,
  };
}

export function listenChoose(
  id: string,
  speakText: string,
  choices: Choice[],
  correctId: string,
  explanation: string,
  itemIds: string[],
  extras: Partial<MultipleChoiceExercise> = {},
): MultipleChoiceExercise {
  return {
    id,
    type: 'listen-choose',
    prompt: extras.prompt ?? 'Listen and choose',
    question: extras.question ?? 'What did you hear?',
    speakText,
    choices,
    correctId,
    explanation,
    itemIds,
    ...extras,
  };
}

export function translate(
  id: string,
  source: string,
  answer: string[],
  wordBank: string[],
  explanation: string,
  itemIds: string[],
): TranslateExercise {
  return {
    id,
    type: 'translate',
    prompt: 'Build the translation',
    source,
    answer,
    wordBank,
    explanation,
    itemIds,
  };
}

export function match(
  id: string,
  pairs: MatchPair[],
  explanation: string,
  itemIds: string[],
): MatchExercise {
  return {
    id,
    type: 'match',
    prompt: 'Match the pairs',
    pairs,
    explanation,
    itemIds,
  };
}

export function typeAnswer(
  id: string,
  question: string,
  accepted: string[],
  explanation: string,
  itemIds: string[],
  extras: Partial<TypeExercise> = {},
): TypeExercise {
  return {
    id,
    type: extras.type ?? 'type-answer',
    prompt: extras.prompt ?? 'Type the answer',
    question,
    accepted,
    explanation,
    itemIds,
    ...extras,
  };
}

export function fillBlank(
  id: string,
  sentence: string,
  blank: string,
  choices: string[],
  explanation: string,
  itemIds: string[],
): FillBlankExercise {
  return {
    id,
    type: 'fill-blank',
    prompt: 'Fill in the blank',
    sentence,
    blank,
    choices,
    explanation,
    itemIds,
  };
}

export function lesson(
  id: string,
  title: string,
  summary: string,
  exercises: Exercise[],
  xp = 15,
): Lesson {
  return { id, title, summary, exercises, xp };
}

export function unit(
  id: string,
  title: string,
  description: string,
  lessons: Lesson[],
): Unit {
  return { id, title, description, lessons };
}

export function course(data: Course): Course {
  return data;
}

export function flattenLessons(courseData: Course): Lesson[] {
  return courseData.units.flatMap((entry) => entry.lessons);
}

export function findLesson(courseData: Course, lessonId: string): Lesson | undefined {
  return flattenLessons(courseData).find((entry) => entry.id === lessonId);
}

export function lessonIndex(courseData: Course, lessonId: string): number {
  return flattenLessons(courseData).findIndex((entry) => entry.id === lessonId);
}

export function nextLessonId(courseData: Course, lessonId: string): string | undefined {
  const lessons = flattenLessons(courseData);
  const index = lessons.findIndex((entry) => entry.id === lessonId);
  return index >= 0 ? lessons[index + 1]?.id : undefined;
}

export function reviewItemsFromCourse(courseData: Course): ReviewItem[] {
  const items: ReviewItem[] = [];
  for (const current of flattenLessons(courseData)) {
    for (const exercise of current.exercises) {
      if (exercise.type === 'multiple-choice' || exercise.type === 'listen-choose') {
        const correct = exercise.choices.find((entry) => entry.id === exercise.correctId);
        if (!correct) continue;
        items.push({
          id: exercise.id,
          courseId: courseData.id,
          prompt: exercise.display ?? exercise.question,
          answer: correct.label,
          accepted: [correct.label, correct.sublabel ?? ''].filter(Boolean),
          speakText: exercise.speakText ?? correct.label,
          display: exercise.display,
        });
      } else if (exercise.type === 'type-answer' || exercise.type === 'listen-type') {
        items.push({
          id: exercise.id,
          courseId: courseData.id,
          prompt: exercise.display ?? exercise.question,
          answer: exercise.accepted[0] ?? '',
          accepted: exercise.accepted,
          speakText: exercise.speakText ?? exercise.accepted[0] ?? '',
          display: exercise.display,
        });
      } else if (exercise.type === 'fill-blank') {
        items.push({
          id: exercise.id,
          courseId: courseData.id,
          prompt: exercise.sentence,
          answer: exercise.blank,
          accepted: [exercise.blank],
          speakText: exercise.blank,
        });
      }
    }
  }
  return items;
}

export function allItemIds(courseData: Course): string[] {
  return flattenLessons(courseData).flatMap((entry) =>
    entry.exercises.flatMap((exercise) => exercise.itemIds),
  );
}

export type { CourseId };
