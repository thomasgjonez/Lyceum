import { useEffect, useState } from "react";

import { ProgressPanel } from "@/components/ProgressPanel";
import { StateNotice } from "@/components/StateNotice";
import { TutorCard } from "@/components/TutorCard";
import { getDashboard, getMyProfile } from "@/services/api";
import { APP_STATE_EVENT, getActiveStudentId, setActiveStudentId } from "@/services/localState";
import type { DashboardResponseData } from "@/types/api";

const tutors = [
  {
    title: "Minerva",
    description: "Handles direct explanation, concept repair, and visual-style clarification."
  },
  {
    title: "Socrates",
    description: "Shifts the conversation toward guided discovery when the student should reason aloud."
  },
  {
    title: "Coach",
    description: "Creates short drills, applied prompts, and next-step practice loops."
  }
];

export function DashboardPage(): JSX.Element {
  const [dashboard, setDashboard] = useState<DashboardResponseData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboard(): Promise<void> {
      setIsLoading(true);
      setErrorMessage(null);

      const activeStudentId = getActiveStudentId();

      try {
        const studentId: string =
          activeStudentId ??
          (await getMyProfile().then((profile) => {
            setActiveStudentId(profile.id);
            return profile.id;
          }));

        setDashboard(await getDashboard(studentId));
      } catch (error) {
        setDashboard(null);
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

  if (!dashboard) {
    return (
      <StateNotice
        title="No dashboard data yet"
        description="Start chatting to generate sessions and progress details."
      />
    );
  }

  return (
    <section className="panel stack dashboard-page">
      <div>
        <p className="eyebrow">Dashboard</p>
        <h2>Student overview</h2>
        <p className="muted">
          Review the current topic, recent session summaries, learning memory, and tutor capabilities in one place.
        </p>
      </div>

      <ProgressPanel summary={dashboard.summary} profile={dashboard.profile} sessions={dashboard.recentSessions} />

      <div className="card-grid">
        {tutors.map((tutor) => (
          <TutorCard key={tutor.title} title={tutor.title} description={tutor.description} />
        ))}
      </div>
    </section>
  );
}
