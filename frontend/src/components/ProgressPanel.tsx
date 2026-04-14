import type { DashboardSummary, LearningSession, StudentProfile } from "@/types/api";

interface ProgressPanelProps {
  profile: StudentProfile;
  summary: DashboardSummary;
  sessions: LearningSession[];
}

export function ProgressPanel({ profile, summary, sessions }: ProgressPanelProps): JSX.Element {
  return (
    <section className="card stack">
      <div>
        <p className="eyebrow">Progress Snapshot</p>
        <h3>{profile.name}</h3>
      </div>

      <div className="progress-grid">
        <div>
          <span className="label">Primary goal</span>
          <p>{profile.goals[0]}</p>
        </div>
        <div>
          <span className="label">Current topic</span>
          <p>{summary.currentTopic}</p>
        </div>
        <div>
          <span className="label">Sessions</span>
          <p>{summary.totalSessions}</p>
        </div>
        <div>
          <span className="label">Messages</span>
          <p>{summary.totalMessages}</p>
        </div>
      </div>

      <div className="card-grid">
        <article className="subcard">
          <span className="label">Recent summary</span>
          <p>{summary.recentSummary}</p>
        </article>
        <article className="subcard">
          <span className="label">Progress signal</span>
          <p>{summary.progressSignal}</p>
        </article>
      </div>

      <div>
        <span className="label">Recent sessions</span>
        <ul>
          {sessions.map((session) => (
            <li key={session.id}>
              {session.currentTopic} ({session.messages.length} messages)
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
