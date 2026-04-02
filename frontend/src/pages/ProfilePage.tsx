import { useEffect, useState } from "react";

import { StateNotice } from "@/components/StateNotice";
import { getStudentProfile, submitOnboarding } from "@/services/api";
import { ensureActiveSessionId, getActiveStudentId, setActiveStudentId } from "@/services/localState";
import type { ProfileFormValues, StudentProfile } from "@/types/api";

const initialFormValues: ProfileFormValues = {
  name: "",
  email: "",
  goalsText: "",
  skillLevel: "beginner",
  learningStyle: "mixed"
};

export function ProfilePage(): JSX.Element {
  const [formValues, setFormValues] = useState<ProfileFormValues>(initialFormValues);
  const [savedProfile, setSavedProfile] = useState<StudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile(): Promise<void> {
      const activeStudentId = getActiveStudentId();

      if (!activeStudentId) {
        setIsLoading(false);
        return;
      }

      try {
        const profile = await getStudentProfile(activeStudentId);
        setSavedProfile(profile);
        setFormValues({
          name: profile.name,
          email: profile.email ?? "",
          goalsText: profile.goals.join("\n"),
          skillLevel: profile.skillLevel,
          learningStyle: profile.learningStyle
        });
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Unable to load profile.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadProfile();
  }, []);

  async function handleSubmit(): Promise<void> {
    setIsSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await submitOnboarding({
        name: formValues.name,
        email: formValues.email || undefined,
        goals: formValues.goalsText
          .split("\n")
          .map((goal) => goal.trim())
          .filter(Boolean),
        skillLevel: formValues.skillLevel,
        learningStyle: formValues.learningStyle
      });

      setSavedProfile(response.profile);
      setActiveStudentId(response.profile.id);
      ensureActiveSessionId();
      setSuccessMessage("Profile saved. Chat and dashboard are now linked to this student.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to submit onboarding.");
    } finally {
      setIsSaving(false);
    }
  }

  function updateField<TKey extends keyof ProfileFormValues>(
    key: TKey,
    value: ProfileFormValues[TKey]
  ): void {
    setFormValues((current) => ({
      ...current,
      [key]: value
    }));
  }

  if (isLoading) {
    return <StateNotice title="Loading profile" description="Checking for a saved student profile." />;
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

      {errorMessage ? (
        <StateNotice title="Profile error" description={errorMessage} tone="error" />
      ) : null}

      {successMessage ? (
        <StateNotice title="Profile updated" description={successMessage} />
      ) : null}

      <div className="card-grid">
        <article className="card">
          <h3>Onboarding section</h3>
          <div className="form-grid">
            <label>
              <span className="label">Name</span>
              <input
                value={formValues.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="Student name"
              />
            </label>

            <label>
              <span className="label">Email</span>
              <input
                value={formValues.email}
                onChange={(event) => updateField("email", event.target.value)}
                placeholder="student@example.com"
                type="email"
              />
            </label>

            <label>
              <span className="label">Skill level</span>
              <select
                value={formValues.skillLevel}
                onChange={(event) => updateField("skillLevel", event.target.value as ProfileFormValues["skillLevel"])}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </label>

            <label>
              <span className="label">Learning style</span>
              <select
                value={formValues.learningStyle}
                onChange={(event) =>
                  updateField("learningStyle", event.target.value as ProfileFormValues["learningStyle"])
                }
              >
                <option value="mixed">Mixed</option>
                <option value="visual">Visual</option>
                <option value="socratic">Socratic</option>
                <option value="practice">Practice</option>
              </select>
            </label>

            <label className="form-span-2">
              <span className="label">Goals</span>
              <textarea
                value={formValues.goalsText}
                onChange={(event) => updateField("goalsText", event.target.value)}
                placeholder="One goal per line"
                rows={6}
              />
            </label>
          </div>
        </article>

        <article className="card">
          <h3>Profile setup action</h3>
          <p className="muted">
            This writes the onboarding form to `POST /api/profile/onboarding`, saves the active
            student locally, and prepares a default chat session.
          </p>
          <button className="button" disabled={isSaving} onClick={() => void handleSubmit()}>
            {isSaving ? "Saving..." : savedProfile ? "Update profile" : "Create profile"}
          </button>
          <p className="status-text">
            {savedProfile ? `Active student ID: ${savedProfile.id}` : "No active profile selected yet."}
          </p>
        </article>
      </div>
    </section>
  );
}
