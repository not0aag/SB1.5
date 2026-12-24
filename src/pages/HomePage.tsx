import { Link } from 'react-router-dom';
import samskritaBharatiImage from '../assets/images/SamskritaBharati.jpg';
import { Mascot } from '../components/Mascot';
import { ProgressRing } from '../components/ProgressRing';
import { courses, flattenLessons } from '../content';
import { courseProgress, useProgress } from '../store/progress';

export function HomePage() {
  const completed = useProgress((state) => state.completedLessons);
  const dailyXp = useProgress((state) => state.dailyXp);
  const dailyGoal = useProgress((state) => state.dailyGoal);
  const streak = useProgress((state) => state.streak);
  const featured = courses[0];
  const featuredProgress = featured
    ? courseProgress(
        flattenLessons(featured).map((lesson) => lesson.id),
        completed,
      )
    : 0;

  return (
    <>
      <section className="hero">
        <div>
          <p className="muted">नमः · Hola · Bonjour</p>
          <h1>Learn with a warm lamp and a steady streak.</h1>
          <p className="lede">
            Samskrita Bharati Language Academy keeps the original Sanskrit, Spanish, and
            French beginner material, then turns it into lessons, audio practice, and
            spaced review.
          </p>
          <div className="hero-actions">
            <Link className="btn" to="/courses">
              Browse courses
            </Link>
            <Link className="btn secondary" to="/review">
              Review due items
            </Link>
          </div>
        </div>
        <div className="hero-visual">
          <Mascot />
          <img
            src={samskritaBharatiImage}
            alt="Samskrita Bharati emblem from the original academy site"
          />
        </div>
      </section>

      <div className="stat-row">
        <div className="stat">
          <span className="muted">Daily goal</span>
          <strong>
            {dailyXp}/{dailyGoal} XP
          </strong>
        </div>
        <div className="stat">
          <span className="muted">Streak</span>
          <strong>{streak} days</strong>
        </div>
        <div className="stat">
          <span className="muted">Featured course</span>
          <strong>{featured?.nativeName}</strong>
        </div>
        {featured && (
          <div className="stat">
            <span className="muted">Sanskrit progress</span>
            <ProgressRing value={featuredProgress} label="Sanskrit course progress" />
          </div>
        )}
      </div>

      <div className="card-grid">
        {courses.map((course) => {
          const value = courseProgress(
            flattenLessons(course).map((lesson) => lesson.id),
            completed,
          );
          return (
            <article key={course.id} className="card course-card">
              <div className="motif" aria-hidden="true">
                {course.motif}
              </div>
              <h2>{course.name}</h2>
              <p className="muted">{course.description}</p>
              <ProgressRing value={value} label={`${course.name} progress`} />
              <Link className="btn" to={`/courses/${course.id}`}>
                {value > 0 ? 'Continue' : 'Start'}
              </Link>
            </article>
          );
        })}
      </div>
    </>
  );
}
