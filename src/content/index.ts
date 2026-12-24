import { flattenLessons, reviewItemsFromCourse } from './helpers';
import { frenchCourse } from './fr';
import { sanskritCourse } from './sa';
import { spanishCourse } from './es';
import type { Course, CourseId, Lesson, ReviewItem } from './types';

export const courses: Course[] = [sanskritCourse, spanishCourse, frenchCourse];

export const TEAM = [
  {
    name: 'Alen Aiju George',
    role: 'Course design & Sanskrit track',
    bio: 'Shaped the original Sanskrit quizzes, audio prompts, and Samskrita Bharati identity.',
  },
  {
    name: 'Sukhmanpreet Singh Aulakh',
    role: 'Spanish track & interaction',
    bio: 'Built the first multilingual quiz flow and beginner Spanish question set.',
  },
  {
    name: 'Neil Patrick Saldanha',
    role: 'French track & presentation',
    bio: 'Extended the academy to French and helped present the learner-facing pages.',
  },
] as const;

export const ACHIEVEMENTS = [
  {
    id: 'first-lesson',
    title: 'First lamp',
    description: 'Complete your first lesson.',
  },
  {
    id: 'perfect-lesson',
    title: 'Clear pronunciation',
    description: 'Finish a lesson with 100% accuracy.',
  },
  {
    id: 'streak-3',
    title: 'Three-day flame',
    description: 'Keep a 3-day streak.',
  },
  {
    id: 'streak-7',
    title: 'Week of practice',
    description: 'Keep a 7-day streak.',
  },
  {
    id: 'xp-100',
    title: 'Scholar',
    description: 'Earn 100 XP.',
  },
  {
    id: 'review-10',
    title: 'Remembered',
    description: 'Review 10 due items.',
  },
  {
    id: 'all-courses',
    title: 'Three paths',
    description: 'Start Sanskrit, Spanish, and French.',
  },
] as const;

export function getCourse(courseId: string | undefined): Course | undefined {
  return courses.find((course) => course.id === courseId);
}

export function getLesson(
  courseId: string | undefined,
  lessonId: string | undefined,
):
  | {
      course: Course;
      lesson: Lesson;
    }
  | undefined {
  const course = getCourse(courseId);
  if (!course || !lessonId) return undefined;
  const lesson = flattenLessons(course).find((entry) => entry.id === lessonId);
  if (!lesson) return undefined;
  return { course, lesson };
}

export function allReviewItems(): ReviewItem[] {
  return courses.flatMap((course) => reviewItemsFromCourse(course));
}

export function courseIds(): CourseId[] {
  return courses.map((course) => course.id);
}

export { flattenLessons };
export type { Course, CourseId, Lesson };
