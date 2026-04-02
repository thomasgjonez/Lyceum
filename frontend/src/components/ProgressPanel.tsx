import type { StudentProfile } from "@/types/api";

interface ProgressPanelProps {
  profile: StudentProfile;
  sessionId: string | null;
}

export function ProgressPanel({ profile, sessionId }: ProgressPanelProps): JSX.Element {
  return (
    <section className="card">
      <p className="eyebrow">Progress Snapshot</p>
      <h3>{profile.name}</h3>
      <div className="progress-grid">
        <div>
          <span className="label">Primary goal</span>
          <p>{profile.goals[0]}</p>
        </div>
        <div>
          <span className="label">Level</span>
          <p>{profile.skillLevel}</p>
        </div>
        <div>
          <span className="label">Preferred style</span>
          <p>{profile.learningStyle}</p>
        </div>
        <div>
          <span className="label">Active session</span>
          <p>{sessionId ?? "Not started"}</p>
        </div>
      </div>
    </section>
  );
}
