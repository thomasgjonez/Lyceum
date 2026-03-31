import { ProgressPanel } from "@/components/ProgressPanel";
import { TutorCard } from "@/components/TutorCard";

const tutors = [
  {
    title: "ConceptTutorAgent",
    description: "Explains foundational ideas with structured examples and clear walkthroughs."
  },
  {
    title: "SocraticTutorAgent",
    description: "Uses guided questions to help the student reason toward the answer."
  },
  {
    title: "PracticeCoachAgent",
    description: "Focuses on drills, feedback loops, and confidence-building repetition."
  }
];

export function DashboardPage(): JSX.Element {
  return (
    <section className="panel stack">
      <div>
        <p className="eyebrow">Dashboard</p>
        <h2>Student and tutor overview</h2>
        <p className="muted">
          This page is the landing view for progress summaries, active sessions, and orchestrator
          insights.
        </p>
      </div>

      <ProgressPanel />

      <div className="card-grid">
        {tutors.map((tutor) => (
          <TutorCard key={tutor.title} title={tutor.title} description={tutor.description} />
        ))}
      </div>
    </section>
  );
}

