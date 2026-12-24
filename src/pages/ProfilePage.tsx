import { ACHIEVEMENTS } from '../content';
import { monthMatrix, todayKey } from '../lib/dates';
import { useProgress } from '../store/progress';

const LOCAL_BOARD = [
  { name: 'Meera', xp: 240 },
  { name: 'Luis', xp: 180 },
  { name: 'Camille', xp: 150 },
];

export function ProfilePage() {
  const xp = useProgress((state) => state.xp);
  const streak = useProgress((state) => state.streak);
  const freeze = useProgress((state) => state.streakFreeze);
  const dailyGoal = useProgress((state) => state.dailyGoal);
  const dailyXp = useProgress((state) => state.dailyXp);
  const studyDays = useProgress((state) => state.studyDays);
  const achievements = useProgress((state) => state.achievements);
  const displayName = useProgress((state) => state.displayName);
  const setDisplayName = useProgress((state) => state.setDisplayName);
  const setDailyGoal = useProgress((state) => state.setDailyGoal);
  const resetProgress = useProgress((state) => state.resetProgress);
  const now = new Date();
  const cells = monthMatrix(now.getFullYear(), now.getMonth());
  const level = Math.floor(xp / 50) + 1;
  const board = [...LOCAL_BOARD, { name: displayName, xp }].sort((a, b) => b.xp - a.xp);

  return (
    <>
      <h1>Profile</h1>
      <p className="lede">
        Level {level} · {xp} XP · {streak}-day streak · {freeze} freeze left
      </p>

      <div className="profile-grid">
        <section className="panel">
          <h2>Daily goal</h2>
          <p>
            {dailyXp}/{dailyGoal} XP today
          </p>
          <label htmlFor="goal">XP target</label>
          <input
            id="goal"
            className="text-input"
            type="number"
            min={10}
            max={100}
            value={dailyGoal}
            onChange={(event) => setDailyGoal(Number(event.target.value) || 20)}
          />
          <label htmlFor="name">Display name</label>
          <input
            id="name"
            className="text-input"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
          />
        </section>

        <section className="panel">
          <h2>Streak calendar</h2>
          <div className="calendar" aria-label="Study calendar">
            {cells.map((cell, index) => (
              <span
                key={`${cell ?? 'empty'}-${index}`}
                className={[
                  cell && studyDays.includes(cell) ? 'studied' : '',
                  cell === todayKey() ? 'today' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {cell ? Number(cell.slice(-2)) : ''}
              </span>
            ))}
          </div>
          <p className="muted">Today is {todayKey()}.</p>
        </section>

        <section className="panel">
          <h2>Local leaderboard</h2>
          <ol>
            {board.map((entry) => (
              <li key={entry.name}>
                {entry.name} · {entry.xp} XP
              </li>
            ))}
          </ol>
        </section>
      </div>

      <h2>Achievements</h2>
      <div className="badge-grid">
        {ACHIEVEMENTS.map((badge) => {
          const unlocked = achievements.includes(badge.id);
          return (
            <article key={badge.id} className="badge">
              <h3>{badge.title}</h3>
              <p className="muted">{badge.description}</p>
              <strong>{unlocked ? 'Unlocked' : 'Locked'}</strong>
            </article>
          );
        })}
      </div>

      <p>
        <button type="button" className="btn secondary" onClick={resetProgress}>
          Reset progress
        </button>
      </p>
    </>
  );
}
