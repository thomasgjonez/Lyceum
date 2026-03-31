import { useState } from "react";

import { submitOnboarding } from "@/services/api";

export function ProfilePage(): JSX.Element {
  const [status, setStatus] = useState("Not submitted");

  async function handleSubmit(): Promise<void> {
    try {
      await submitOnboarding({
        name: "Demo Student",
        email: "demo@example.com",
        goals: ["Understand algebra concepts", "Practice with guided feedback"],
        skillLevel: "beginner",
        learningStyle: "mixed"
      });

      setStatus("Profile submitted to the onboarding endpoint.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to submit onboarding.");
    }
  }

  return (
    <section className="panel stack">
      <div>
        <p className="eyebrow">Profile</p>
        <h2>Student profile and onboarding</h2>
        <p className="muted">
          This tab owns the onboarding flow and will expand into editable profile settings, learning
          preferences, and saved student context.
        </p>
      </div>

      <div className="card-grid">
        <article className="card">
          <h3>Onboarding section</h3>
          <ul>
            <li>Goals and academic focus</li>
            <li>Current skill level</li>
            <li>Preferred learning style</li>
            <li>Confidence and pacing preferences</li>
          </ul>
        </article>

        <article className="card">
          <h3>Profile setup action</h3>
          <p className="muted">Posts to `POST /api/profile/onboarding` using the shared API client.</p>
          <button className="button" onClick={() => void handleSubmit()}>
            Submit placeholder onboarding
          </button>
          <p className="status-text">{status}</p>
        </article>
      </div>
    </section>
  );
}
