import { useEffect, useState } from "react";

import { ProgressPanel } from "@/components/ProgressPanel";
import { StateNotice } from "@/components/StateNotice";
import { TutorCard } from "@/components/TutorCard";
import { getStudentProfile } from "@/services/api";
import { APP_STATE_EVENT, getActiveSessionId, getActiveStudentId } from "@/services/localState";
import type { StudentProfile } from "@/types/api";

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
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboard(): Promise<void> {
      setIsLoading(true);
      setErrorMessage(null);

      const activeStudentId = getActiveStudentId();
      if (!activeStudentId) {
        setProfile(null);
        setIsLoading(false);
        return;
      }

      try {
        setProfile(await getStudentProfile(activeStudentId));
      } catch (error) {
        setProfile(null);
        setErrorMessage(error instanceof Error ? error.message : "Unable to load dashboard data.");
      } finally {
        setIsLoading(false);
      }
    }

    function handleStateChange(): void {
      void loadDashboard();
    }

    void loadDashboard();
    window.addEventListener(APP_STATE_EVENT, handleStateChange);
    return () => window.removeEventListener(APP_STATE_EVENT, handleStateChange);
  }, []);

  if (isLoading) {
    return <StateNotice title="Loading dashboard" description="Fetching the active student snapshot." />;
  }

  if (errorMessage) {
    return <StateNotice title="Dashboard error" description={errorMessage} tone="error" />;
  }

  if (!profile) {
    return (
      <StateNotice
        title="No dashboard data yet"
        description="Create a student profile in the Profile tab to unlock progress and session details."
      />
    );
  }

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

      <ProgressPanel profile={profile} sessionId={getActiveSessionId()} />

      <div className="card-grid">
        {tutors.map((tutor) => (
          <TutorCard key={tutor.title} title={tutor.title} description={tutor.description} />
        ))}
      </div>
    </section>
  );
}
