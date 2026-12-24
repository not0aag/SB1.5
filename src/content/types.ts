export type CourseId = 'sa' | 'es' | 'fr';

export type ExerciseType =
  | 'multiple-choice'
  | 'translate'
  | 'match'
  | 'listen-choose'
  | 'listen-type'
  | 'type-answer'
  | 'fill-blank'
  | 'speak';

export interface VocabItem {
  id: string;
  target: string;
  transliteration?: string;
  english: string;
  speakText: string;
  clip?: string;
}

export interface Choice {
  id: string;
  label: string;
  sublabel?: string;
}

export interface MatchPair {
  id: string;
  left: string;
  right: string;
}

interface ExerciseBase {
  id: string;
  type: ExerciseType;
  prompt: string;
  explanation: string;
  itemIds: string[];
}

export interface MultipleChoiceExercise extends ExerciseBase {
  type: 'multiple-choice' | 'listen-choose';
  question: string;
  display?: string;
  transliteration?: string;
  speakText?: string;
  clip?: string;
  choices: Choice[];
  correctId: string;
}

export interface TranslateExercise extends ExerciseBase {
  type: 'translate';
  source: string;
  wordBank: string[];
  answer: string[];
}

export interface MatchExercise extends ExerciseBase {
  type: 'match';
  pairs: MatchPair[];
}

export interface TypeExercise extends ExerciseBase {
  type: 'type-answer' | 'listen-type' | 'speak';
  question: string;
  display?: string;
  transliteration?: string;
  speakText?: string;
  clip?: string;
  accepted: string[];
  hint?: string;
}

export interface FillBlankExercise extends ExerciseBase {
  type: 'fill-blank';
  sentence: string;
  blank: string;
  choices: string[];
}

export type Exercise =
  | MultipleChoiceExercise
  | TranslateExercise
  | MatchExercise
  | TypeExercise
  | FillBlankExercise;

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  xp: number;
  exercises: Exercise[];
}

export interface Unit {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface Course {
  id: CourseId;
  name: string;
  nativeName: string;
  description: string;
  level: string;
  motif: string;
  speechLangs: string[];
  units: Unit[];
}

export interface ReviewItem {
  id: string;
  courseId: CourseId;
  prompt: string;
  answer: string;
  accepted: string[];
  speakText: string;
  display?: string;
}
