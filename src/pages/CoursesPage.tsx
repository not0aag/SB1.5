import { Link } from 'react-router-dom';
import { ProgressRing } from '../components/ProgressRing';
import { courses, flattenLessons } from '../content';
import { courseProgress, useProgress } from '../store/progress';

export function CoursesPage() {
  const completed = useProgress((state) => state.completedLessons);

  return (
    <>
      <h1>Courses</h1>
      <p className="lede">Choose a language. Each path unlocks lesson by lesson.</p>
      <div className="card-grid">
        {courses.map((course) => {
          const lessons = flattenLessons(course);
          const value = courseProgress(
            lessons.map((lesson) => lesson.id),
            completed,
          );
          return (
            <article key={course.id} className="card course-card">
              <div className="motif" aria-hidden="true">
                {course.motif}
              </div>
              <p className="muted">
                {course.level} · {lessons.length} lessons
              </p>
              <h2>
                {course.name}{' '}
                <span className="deva" lang={course.id === 'sa' ? 'sa' : course.id}>
                  {course.nativeName}
                </span>
              </h2>
              <p>{course.description}</p>
              <ProgressRing value={value} label={`${course.name} progress`} />
              <Link className="btn" to={`/courses/${course.id}`}>
                Open path
              </Link>
            </article>
          );
        })}
      </div>
    </>
  );
}
