import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { LessonPlayer } from '../components/LessonPlayer';
import { allReviewItems, getCourse } from '../content';
import type { Lesson } from '../content/types';
import { qualityFromResult } from '../lib/srs';
import { useProgress } from '../store/progress';

export function ReviewPage() {
  const dueItemIds = useProgress((state) => state.dueItemIds);
  const gradeReview = useProgress((state) => state.gradeReview);
  const srs = useProgress((state) => state.srs);
  const due = dueItemIds();

  const session = useMemo(() => {
    const items = allReviewItems().filter(
      (item) => due.includes(item.id) || srs[item.id],
    );
    const selected = (
      due.length > 0 ? items.filter((item) => due.includes(item.id)) : items
    ).slice(0, 8);
    if (selected.length === 0) return null;
    const course = getCourse(selected[0]?.courseId) ?? getCourse('sa');
    if (!course) return null;
    const lesson: Lesson = {
      id: 'review-session',
      title: 'Review',
      summary: 'Spaced repetition session',
      xp: 0,
      exercises: selected.map((item) => ({
        id: item.id,
        type: 'type-answer' as const,
        prompt: 'Recall the answer',
        question: item.prompt,
        display: item.display,
        speakText: item.speakText,
        accepted: item.accepted,
        explanation: `The answer is ${item.answer}.`,
        itemIds: [item.id],
      })),
    };
    return { course, lesson };
  }, [due, srs]);

  if (!session) {
    return (
      <section className="empty">
        <h1>Review</h1>
        <p className="lede">
          Complete a lesson to seed your spaced-repetition deck. Due and missed items will
          appear here.
        </p>
        <Link className="btn" to="/courses">
          Go to courses
        </Link>
      </section>
    );
  }

  return (
    <>
      <h1>Review</h1>
      <p className="lede">
        {due.length > 0
          ? `${due.length} item${due.length === 1 ? '' : 's'} due today.`
          : 'Nothing is overdue, so this session refreshes recent items.'}
      </p>
      <LessonPlayer
        course={session.course}
        lesson={session.lesson}
        mode="review"
        onReviewGrade={(itemId, correct) =>
          gradeReview(itemId, qualityFromResult(correct))
        }
      />
    </>
  );
}
