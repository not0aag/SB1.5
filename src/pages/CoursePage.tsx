import { Link, useParams } from 'react-router-dom';
import { flattenLessons, getCourse } from '../content';
import { isLessonUnlocked, useProgress } from '../store/progress';
import { NotFoundPage } from './NotFoundPage';
import { useEffect } from 'react';

export function CoursePage() {
  const { courseId } = useParams();
  const course = getCourse(courseId);
  const completed = useProgress((state) => state.completedLessons);
  const startCourse = useProgress((state) => state.startCourse);

  useEffect(() => {
    if (course) startCourse(course.id);
  }, [course, startCourse]);

  if (!course) return <NotFoundPage />;

  const lessonIds = flattenLessons(course).map((lesson) => lesson.id);

  return (
    <>
      <p>
        <Link to="/courses">← All courses</Link>
      </p>
      <h1>
        {course.name} <span className="deva">{course.nativeName}</span>
      </h1>
      <p className="lede">{course.description}</p>
      <div className="path">
        {course.units.map((unit) => (
          <section key={unit.id} className="unit-block">
            <h2>{unit.title}</h2>
            <p className="muted">{unit.description}</p>
            {unit.lessons.map((lesson) => {
              const unlocked = isLessonUnlocked(lessonIds, lesson.id, completed);
              const done = completed[lesson.id];
              const content = (
                <>
                  <span>
                    <strong>{lesson.title}</strong>
                    <div className="muted">{lesson.summary}</div>
                  </span>
                  <span>{done ? `♛ ${done.crowns}` : unlocked ? 'Start' : 'Locked'}</span>
                </>
              );
              if (!unlocked) {
                return (
                  <div
                    key={lesson.id}
                    className="lesson-node locked"
                    aria-disabled="true"
                  >
                    {content}
                  </div>
                );
              }
              return (
                <Link
                  key={lesson.id}
                  className={`lesson-node ${done ? 'done' : ''}`}
                  to={`/courses/${course.id}/lesson/${lesson.id}`}
                >
                  {content}
                </Link>
              );
            })}
          </section>
        ))}
      </div>
    </>
  );
}
