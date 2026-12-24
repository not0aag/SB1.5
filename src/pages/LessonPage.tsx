import { useParams } from 'react-router-dom';
import { LessonPlayer } from '../components/LessonPlayer';
import { getLesson } from '../content';
import { flattenLessons } from '../content/helpers';
import { isLessonUnlocked, useProgress } from '../store/progress';
import { NotFoundPage } from './NotFoundPage';

export function LessonPage() {
  const { courseId, lessonId } = useParams();
  const found = getLesson(courseId, lessonId);
  const completed = useProgress((state) => state.completedLessons);

  if (!found) return <NotFoundPage />;

  const lessonIds = flattenLessons(found.course).map((lesson) => lesson.id);
  if (!isLessonUnlocked(lessonIds, found.lesson.id, completed)) {
    return (
      <section className="empty">
        <h1>Lesson locked</h1>
        <p>Finish the previous lesson on this path to continue.</p>
      </section>
    );
  }

  return <LessonPlayer course={found.course} lesson={found.lesson} />;
}
