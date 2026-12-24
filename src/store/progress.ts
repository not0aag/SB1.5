import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ACHIEVEMENTS, courseIds } from '../content';
import { addDays, daysBetween, todayKey } from '../lib/dates';
import { createCard, isDue, reviewCard, type SrsCard } from '../lib/srs';

export const STORAGE_KEY = 'sb-academy-progress';
export const STORAGE_VERSION = 1;
export const MAX_HEARTS = 5;
export const HEART_REGEN_MS = 30 * 60 * 1000;

export type ThemeMode = 'light' | 'dark';

export interface LessonResult {
  lessonId: string;
  courseId: string;
  crowns: number;
  bestAccuracy: number;
  completedAt: string;
}

export interface ProgressState {
  version: number;
  xp: number;
  hearts: number;
  heartsUpdatedAt: number;
  streak: number;
  lastStudyDate: string | null;
  streakFreeze: number;
  dailyGoal: number;
  dailyXpDate: string;
  dailyXp: number;
  studyDays: string[];
  completedLessons: Record<string, LessonResult>;
  startedCourses: string[];
  srs: Record<string, SrsCard>;
  achievements: string[];
  reviewedCount: number;
  theme: ThemeMode;
  muted: boolean;
  displayName: string;
}

export interface LessonSummaryInput {
  lessonId: string;
  courseId: string;
  xpEarned: number;
  accuracy: number;
  mistakes: string[];
  practicedItemIds: string[];
  perfect: boolean;
}

const initialState = (): ProgressState => ({
  version: STORAGE_VERSION,
  xp: 0,
  hearts: MAX_HEARTS,
  heartsUpdatedAt: Date.now(),
  streak: 0,
  lastStudyDate: null,
  streakFreeze: 1,
  dailyGoal: 20,
  dailyXpDate: todayKey(),
  dailyXp: 0,
  studyDays: [],
  completedLessons: {},
  startedCourses: [],
  srs: {},
  achievements: [],
  reviewedCount: 0,
  theme: 'light',
  muted: false,
  displayName: 'Learner',
});

function regenHearts(state: ProgressState, now = Date.now()): ProgressState {
  if (state.hearts >= MAX_HEARTS) {
    return { ...state, heartsUpdatedAt: now };
  }
  const gained = Math.floor((now - state.heartsUpdatedAt) / HEART_REGEN_MS);
  if (gained <= 0) return state;
  const hearts = Math.min(MAX_HEARTS, state.hearts + gained);
  return {
    ...state,
    hearts,
    heartsUpdatedAt:
      hearts >= MAX_HEARTS ? now : state.heartsUpdatedAt + gained * HEART_REGEN_MS,
  };
}

function applyStreak(state: ProgressState, today: string): ProgressState {
  if (state.lastStudyDate === today) return state;
  if (!state.lastStudyDate) {
    return { ...state, streak: 1, lastStudyDate: today };
  }
  const gap = daysBetween(state.lastStudyDate, today);
  if (gap === 1) {
    return { ...state, streak: state.streak + 1, lastStudyDate: today };
  }
  if (gap === 2 && state.streakFreeze > 0) {
    return {
      ...state,
      streak: state.streak + 1,
      lastStudyDate: today,
      streakFreeze: state.streakFreeze - 1,
    };
  }
  return { ...state, streak: 1, lastStudyDate: today };
}

function unlockAchievements(state: ProgressState): ProgressState {
  const unlocked = new Set(state.achievements);
  if (Object.keys(state.completedLessons).length >= 1) unlocked.add('first-lesson');
  if (Object.values(state.completedLessons).some((entry) => entry.bestAccuracy === 100)) {
    unlocked.add('perfect-lesson');
  }
  if (state.streak >= 3) unlocked.add('streak-3');
  if (state.streak >= 7) unlocked.add('streak-7');
  if (state.xp >= 100) unlocked.add('xp-100');
  if (state.reviewedCount >= 10) unlocked.add('review-10');
  if (courseIds().every((id) => state.startedCourses.includes(id))) {
    unlocked.add('all-courses');
  }
  return { ...state, achievements: [...unlocked] };
}

function addDailyXp(state: ProgressState, amount: number, today: string): ProgressState {
  const dailyXp = state.dailyXpDate === today ? state.dailyXp + amount : amount;
  return { ...state, dailyXpDate: today, dailyXp, xp: state.xp + amount };
}

interface ProgressActions {
  hydrateClock: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleMuted: () => void;
  setDailyGoal: (goal: number) => void;
  setDisplayName: (name: string) => void;
  startCourse: (courseId: string) => void;
  loseHeart: () => void;
  refillHearts: () => void;
  completeLesson: (input: LessonSummaryInput) => void;
  gradeReview: (itemId: string, quality: number) => void;
  dueItemIds: (today?: string) => string[];
  resetProgress: () => void;
}

export type ProgressStore = ProgressState & ProgressActions;

export const useProgress = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...initialState(),
      hydrateClock: () => set((state) => regenHearts(state)),
      setTheme: (theme) => set({ theme }),
      toggleMuted: () => set((state) => ({ muted: !state.muted })),
      setDailyGoal: (dailyGoal) => set({ dailyGoal }),
      setDisplayName: (displayName) => set({ displayName }),
      startCourse: (courseId) =>
        set((state) =>
          unlockAchievements({
            ...state,
            startedCourses: state.startedCourses.includes(courseId)
              ? state.startedCourses
              : [...state.startedCourses, courseId],
          }),
        ),
      loseHeart: () =>
        set((state) => {
          const current = regenHearts(state);
          return {
            ...current,
            hearts: Math.max(0, current.hearts - 1),
            heartsUpdatedAt: Date.now(),
          };
        }),
      refillHearts: () => set({ hearts: MAX_HEARTS, heartsUpdatedAt: Date.now() }),
      completeLesson: (input) =>
        set((state) => {
          const today = todayKey();
          const previous = state.completedLessons[input.lessonId];
          const crowns = Math.min(5, (previous?.crowns ?? 0) + 1);
          let next: ProgressState = {
            ...regenHearts(state),
            completedLessons: {
              ...state.completedLessons,
              [input.lessonId]: {
                lessonId: input.lessonId,
                courseId: input.courseId,
                crowns,
                bestAccuracy: Math.max(previous?.bestAccuracy ?? 0, input.accuracy),
                completedAt: today,
              },
            },
            studyDays: state.studyDays.includes(today)
              ? state.studyDays
              : [...state.studyDays, today],
            startedCourses: state.startedCourses.includes(input.courseId)
              ? state.startedCourses
              : [...state.startedCourses, input.courseId],
          };
          next = addDailyXp(next, input.xpEarned, today);
          next = applyStreak(next, today);
          const srs = { ...next.srs };
          for (const itemId of input.practicedItemIds) {
            const card = srs[itemId] ?? createCard(itemId, today);
            const missed = input.mistakes.includes(itemId);
            srs[itemId] = reviewCard(card, missed ? 2 : 4, today);
          }
          next = { ...next, srs };
          return unlockAchievements(next);
        }),
      gradeReview: (itemId, quality) =>
        set((state) => {
          const today = todayKey();
          const card = state.srs[itemId] ?? createCard(itemId, today);
          const reviewedCount = state.reviewedCount + 1;
          let next: ProgressState = {
            ...state,
            srs: { ...state.srs, [itemId]: reviewCard(card, quality, today) },
            reviewedCount,
            studyDays: state.studyDays.includes(today)
              ? state.studyDays
              : [...state.studyDays, today],
          };
          next = addDailyXp(next, 2, today);
          next = applyStreak(next, today);
          return unlockAchievements(next);
        }),
      dueItemIds: (today = todayKey()) =>
        Object.values(get().srs)
          .filter((card) => isDue(card, today))
          .map((card) => card.itemId),
      resetProgress: () =>
        set({ ...initialState(), theme: get().theme, muted: get().muted }),
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      partialize: (state) => ({
        version: state.version,
        xp: state.xp,
        hearts: state.hearts,
        heartsUpdatedAt: state.heartsUpdatedAt,
        streak: state.streak,
        lastStudyDate: state.lastStudyDate,
        streakFreeze: state.streakFreeze,
        dailyGoal: state.dailyGoal,
        dailyXpDate: state.dailyXpDate,
        dailyXp: state.dailyXp,
        studyDays: state.studyDays,
        completedLessons: state.completedLessons,
        startedCourses: state.startedCourses,
        srs: state.srs,
        achievements: state.achievements,
        reviewedCount: state.reviewedCount,
        theme: state.theme,
        muted: state.muted,
        displayName: state.displayName,
      }),
    },
  ),
);

export function courseProgress(
  courseLessonIds: string[],
  completed: Record<string, LessonResult>,
) {
  if (courseLessonIds.length === 0) return 0;
  const done = courseLessonIds.filter((id) => completed[id]).length;
  return Math.round((done / courseLessonIds.length) * 100);
}

export function isLessonUnlocked(
  lessonIds: string[],
  lessonId: string,
  completed: Record<string, LessonResult>,
): boolean {
  const index = lessonIds.indexOf(lessonId);
  if (index <= 0) return true;
  return Boolean(completed[lessonIds[index - 1] ?? '']);
}

export function nextStreakDate(lastStudyDate: string | null): string | null {
  return lastStudyDate ? addDays(lastStudyDate, 1) : null;
}

export { ACHIEVEMENTS };
