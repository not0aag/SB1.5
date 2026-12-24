import { TEAM } from '../content';

export function TeamPage() {
  return (
    <>
      <h1>Meet our team</h1>
      <p className="lede">The original academy team, now presented as studio cards.</p>
      <div className="team-grid">
        {TEAM.map((member) => (
          <article key={member.name} className="team-card">
            <div className="motif" aria-hidden="true">
              {member.name
                .split(' ')
                .map((part) => part[0])
                .join('')}
            </div>
            <h2>{member.name}</h2>
            <p className="muted">{member.role}</p>
            <p>{member.bio}</p>
          </article>
        ))}
      </div>
    </>
  );
}
