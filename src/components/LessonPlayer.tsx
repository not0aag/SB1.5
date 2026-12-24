import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Course, Exercise, Lesson } from '../content/types';
import { correctAnswerLabel, gradeExercise, type GradeInput } from '../lib/grade';
import { listenOnce, playPronunciation, recognitionSupported } from '../lib/speech';
import { playCompleteSound, playCorrectSound, playIncorrectSound } from '../lib/sounds';
import { useProgress } from '../store/progress';

const IAST = ['ā', 'ī', 'ū', 'ṛ', 'ṣ', 'ś', 'ṅ', 'ñ', 'ṭ', 'ḍ', 'ṇ', 'ḥ', 'ṃ'];

interface LessonPlayerProps {
  course: Course;
  lesson: Lesson;
  mode?: 'lesson' | 'review';
  onReviewGrade?: (itemId: string, correct: boolean) => void;
}

export function LessonPlayer({
  course,
  lesson,
  mode = 'lesson',
  onReviewGrade,
}: LessonPlayerProps) {
  const hearts = useProgress((state) => state.hearts);
  const muted = useProgress((state) => state.muted);
  const loseHeart = useProgress((state) => state.loseHeart);
  const completeLesson = useProgress((state) => state.completeLesson);
  const refillHearts = useProgress((state) => state.refillHearts);

  const [index, setIndex] = useState(0);
  const [input, setInput] = useState<GradeInput>({});
  const [checked, setChecked] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [startedAt] = useState(() => Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState(1);
  const [finished, setFinished] = useState(false);
  const [failed, setFailed] = useState(false);
  const [listenError, setListenError] = useState<string | null>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const exercise = lesson.exercises[index];
  const progress = Math.round((index / lesson.exercises.length) * 100);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [index]);

  useEffect(() => {
    if (checked !== null) liveRef.current?.focus({ preventScroll: true });
  }, [checked]);

  const canCheck = useMemo(() => {
    if (!exercise || checked !== null) return false;
    if (exercise.type === 'multiple-choice' || exercise.type === 'listen-choose') {
      return Boolean(input.choiceId);
    }
    if (exercise.type === 'translate') return (input.tokens ?? []).length > 0;
    if (exercise.type === 'match') {
      return (input.matchedIds ?? []).length === exercise.pairs.length;
    }
    if (exercise.type === 'fill-blank') return Boolean(input.choiceId);
    return Boolean(input.text?.trim());
  }, [checked, exercise, input]);

  async function playAudio(rate = 1) {
    if (!exercise) return;
    if (
      exercise.type === 'multiple-choice' ||
      exercise.type === 'listen-choose' ||
      exercise.type === 'type-answer' ||
      exercise.type === 'listen-type' ||
      exercise.type === 'speak'
    ) {
      await playPronunciation({
        clip: exercise.clip,
        speakText: exercise.speakText ?? exercise.display ?? exercise.question,
        langs: course.speechLangs,
        rate,
      });
    }
  }

  function check() {
    if (!exercise) return;
    const ok = gradeExercise(exercise, input);
    setChecked(ok);
    if (ok) {
      setCorrectCount((value) => value + 1);
      if (!muted) playCorrectSound();
    } else {
      setMistakes((value) => [...value, ...exercise.itemIds]);
      if (mode === 'lesson') loseHeart();
      if (!muted) playIncorrectSound();
      if (mode === 'lesson' && hearts - 1 <= 0) setFailed(true);
    }
    onReviewGrade?.(exercise.id, ok);
  }

  function continueNext() {
    if (failed) return;
    if (index + 1 >= lesson.exercises.length) {
      const accuracy = Math.round((correctCount / lesson.exercises.length) * 100);
      if (mode === 'lesson') {
        completeLesson({
          lessonId: lesson.id,
          courseId: course.id,
          xpEarned: lesson.xp + (accuracy === 100 ? 5 : 0),
          accuracy,
          mistakes,
          practicedItemIds: [
            ...new Set(lesson.exercises.flatMap((entry) => entry.itemIds)),
          ],
          perfect: accuracy === 100,
        });
      }
      if (!muted) playCompleteSound();
      setElapsedSeconds(Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
      setFinished(true);
      return;
    }
    setInput({});
    setChecked(null);
    setListenError(null);
    setIndex((value) => value + 1);
  }

  if (failed) {
    return (
      <section className="complete">
        <h1>Out of hearts</h1>
        <p className="lede">
          Take a breath, restore your hearts, and try the lesson again.
        </p>
        <button
          type="button"
          className="btn"
          onClick={() => {
            refillHearts();
            setFailed(false);
            setIndex(0);
            setCorrectCount(0);
            setMistakes([]);
            setChecked(null);
            setInput({});
            setListenError(null);
          }}
        >
          Retry lesson
        </button>
      </section>
    );
  }

  if (finished) {
    const accuracy = Math.round((correctCount / lesson.exercises.length) * 100);
    const seconds = elapsedSeconds;
    return (
      <section className="complete">
        {!muted && <Confetti />}
        <h1>{mode === 'review' ? 'Review complete' : 'Lesson complete'}</h1>
        <p className="lede">
          {accuracy}% accuracy · {seconds}s · {lesson.xp} XP
        </p>
        {mistakes.length > 0 && (
          <p>Missed items were added to Review so you can meet them again soon.</p>
        )}
        <div className="hero-actions" style={{ justifyContent: 'center' }}>
          <Link
            className="btn"
            to={mode === 'review' ? '/review' : `/courses/${course.id}`}
          >
            Continue
          </Link>
        </div>
      </section>
    );
  }

  if (!exercise) return null;

  return (
    <section className="player">
      <div className="player-top">
        <Link
          to={mode === 'review' ? '/review' : `/courses/${course.id}`}
          className="ghost"
        >
          Close
        </Link>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label="Lesson progress"
        >
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        {mode === 'lesson' && (
          <span className="hearts" aria-label={`${hearts} hearts remaining`}>
            ♥ {hearts}
          </span>
        )}
      </div>

      <article className="exercise">
        <p className="muted">{exercise.prompt}</p>
        <h2 ref={headingRef} tabIndex={-1}>
          {exerciseTitle(exercise)}
        </h2>
        {'display' in exercise && exercise.display && (
          <p className="deva">{exercise.display}</p>
        )}
        {'transliteration' in exercise && exercise.transliteration && (
          <p className="muted">{exercise.transliteration}</p>
        )}
        {(exercise.type === 'listen-choose' ||
          exercise.type === 'listen-type' ||
          exercise.type === 'speak' ||
          ('speakText' in exercise && exercise.speakText) ||
          ('clip' in exercise && exercise.clip)) && (
          <div className="hero-actions">
            <button
              type="button"
              className="btn secondary"
              onClick={() => void playAudio(1)}
            >
              Play audio
            </button>
            <button
              type="button"
              className="btn secondary"
              onClick={() => void playAudio(0.6)}
            >
              Slow
            </button>
          </div>
        )}
        <ExerciseFields
          exercise={exercise}
          input={input}
          setInput={setInput}
          locked={checked !== null}
          listenError={listenError}
          onSpeak={async () => {
            try {
              const transcript = await listenOnce(course.speechLangs[0] ?? 'en-US');
              setInput({ text: transcript });
              setListenError(null);
            } catch (error) {
              setListenError(
                error instanceof Error ? error.message : 'Could not listen.',
              );
            }
          }}
        />
      </article>

      {checked === null ? (
        <div className="hero-actions">
          <button type="button" className="btn" onClick={check} disabled={!canCheck}>
            Check
          </button>
        </div>
      ) : (
        <div
          className={`feedback ${checked ? 'good' : 'bad'}`}
          role="status"
          aria-live="polite"
          tabIndex={-1}
          ref={liveRef}
        >
          <div>
            <strong>{checked ? 'Correct' : 'Not quite'}</strong>
            <p>
              {checked
                ? exercise.explanation
                : `${exercise.explanation} Answer: ${correctAnswerLabel(exercise)}`}
            </p>
          </div>
          <button type="button" className="btn" onClick={continueNext}>
            Continue
          </button>
        </div>
      )}
    </section>
  );
}

function exerciseTitle(exercise: Exercise): string {
  if (exercise.type === 'translate') return exercise.source;
  if (exercise.type === 'match') return 'Match each word with its meaning';
  if (exercise.type === 'fill-blank') return exercise.sentence.replace('___', '______');
  if ('question' in exercise) return exercise.question;
  return 'Continue the exercise';
}

function ExerciseFields({
  exercise,
  input,
  setInput,
  locked,
  listenError,
  onSpeak,
}: {
  exercise: Exercise;
  input: GradeInput;
  setInput: (value: GradeInput) => void;
  locked: boolean;
  listenError: string | null;
  onSpeak: () => Promise<void>;
}) {
  if (exercise.type === 'multiple-choice' || exercise.type === 'listen-choose') {
    return (
      <div className="choice-grid" role="listbox" aria-label="Answer choices">
        {exercise.choices.map((choice, choiceIndex) => (
          <button
            key={choice.id}
            type="button"
            className={`choice ${input.choiceId === choice.id ? 'selected' : ''} ${
              locked && choice.id === exercise.correctId ? 'correct' : ''
            } ${locked && input.choiceId === choice.id && choice.id !== exercise.correctId ? 'wrong' : ''}`}
            onClick={() => setInput({ choiceId: choice.id })}
            disabled={locked}
          >
            <span className="muted">{choiceIndex + 1}</span> {choice.label}
            {choice.sublabel && <div className="deva">{choice.sublabel}</div>}
          </button>
        ))}
      </div>
    );
  }

  if (exercise.type === 'translate') {
    const tokens = input.tokens ?? [];
    return (
      <div>
        <div className="answer-line" aria-label="Your sentence">
          {tokens.map((token, tokenIndex) => (
            <button
              key={`${token}-${tokenIndex}`}
              type="button"
              className="token selected"
              onClick={() =>
                setInput({ tokens: tokens.filter((_, index) => index !== tokenIndex) })
              }
              disabled={locked}
            >
              {token}
            </button>
          ))}
        </div>
        <div className="token-row">
          {exercise.wordBank.map((token) => {
            const used = tokens.filter((entry) => entry === token).length;
            const available = exercise.wordBank.filter((entry) => entry === token).length;
            return (
              <button
                key={token}
                type="button"
                className="token"
                disabled={locked || used >= available}
                onClick={() => setInput({ tokens: [...tokens, token] })}
              >
                {token}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (exercise.type === 'match') {
    return (
      <MatchBoard exercise={exercise} input={input} setInput={setInput} locked={locked} />
    );
  }

  if (exercise.type === 'fill-blank') {
    return (
      <div className="choice-grid">
        {exercise.choices.map((choice) => (
          <button
            key={choice}
            type="button"
            className={`choice ${input.choiceId === choice ? 'selected' : ''}`}
            onClick={() => setInput({ choiceId: choice })}
            disabled={locked}
          >
            {choice}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div>
      <label className="sr-only" htmlFor="answer-input">
        Your answer
      </label>
      <input
        id="answer-input"
        className="text-input"
        value={input.text ?? ''}
        onChange={(event) => setInput({ text: event.target.value })}
        disabled={locked}
        autoComplete="off"
      />
      {'hint' in exercise && exercise.hint && (
        <p className="muted">Hint: {exercise.hint}</p>
      )}
      <div className="diacritics" aria-label="IAST helpers">
        {IAST.map((mark) => (
          <button
            key={mark}
            type="button"
            className="ghost"
            onClick={() => setInput({ text: `${input.text ?? ''}${mark}` })}
            disabled={locked}
          >
            {mark}
          </button>
        ))}
      </div>
      {exercise.type === 'speak' && (
        <div className="hero-actions">
          <button
            type="button"
            className="btn secondary"
            onClick={() => void onSpeak()}
            disabled={locked || !recognitionSupported()}
          >
            {recognitionSupported() ? 'Speak answer' : 'Speech recognition unavailable'}
          </button>
          {listenError && <p className="muted">{listenError}</p>}
        </div>
      )}
    </div>
  );
}

function MatchBoard({
  exercise,
  input,
  setInput,
  locked,
}: {
  exercise: Extract<Exercise, { type: 'match' }>;
  input: GradeInput;
  setInput: (value: GradeInput) => void;
  locked: boolean;
}) {
  const [left, setLeft] = useState<string | null>(null);
  const matched = new Set(input.matchedIds ?? []);
  const rights = useMemo(
    () => [...exercise.pairs].sort((a, b) => a.right.localeCompare(b.right)),
    [exercise.pairs],
  );

  function pickRight(id: string) {
    if (!left || locked) return;
    if (left === id) {
      setInput({ matchedIds: [...matched, id] });
    }
    setLeft(null);
  }

  return (
    <div className="match-grid">
      <div>
        {exercise.pairs.map((pair) => (
          <button
            key={pair.id}
            type="button"
            className={`match-cell ${left === pair.id ? 'selected' : ''} ${matched.has(pair.id) ? 'correct' : ''}`}
            onClick={() => setLeft(pair.id)}
            disabled={locked || matched.has(pair.id)}
          >
            {pair.left}
          </button>
        ))}
      </div>
      <div>
        {rights.map((pair) => (
          <button
            key={pair.id}
            type="button"
            className={`match-cell ${matched.has(pair.id) ? 'correct' : ''}`}
            onClick={() => pickRight(pair.id)}
            disabled={locked || matched.has(pair.id)}
          >
            {pair.right}
          </button>
        ))}
      </div>
    </div>
  );
}

function Confetti() {
  const bits = Array.from({ length: 24 }, (_, index) => index);
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((bit) => (
        <i
          key={bit}
          style={{
            left: `${(bit * 17) % 100}%`,
            background: bit % 2 ? '#c9922a' : '#8a4b22',
            animationDelay: `${bit * 40}ms`,
          }}
        />
      ))}
    </div>
  );
}
