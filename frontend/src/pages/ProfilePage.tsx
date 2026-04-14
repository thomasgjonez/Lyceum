import { useEffect, useMemo, useState } from "react";

import { StateNotice } from "@/components/StateNotice";
import { getStudentProfile, submitOnboarding } from "@/services/api";
import { getActiveStudentId, setActiveStudentId } from "@/services/localState";
import type { ProfileFormValues, StudentProfile } from "@/types/api";

const initialFormValues: ProfileFormValues = {
  name: "",
  email: "",
  goalsText: "",
  skillLevel: "beginner",
  learningStyle: "mixed",
  subjectFocusText: "",
  pacingPreference: "guided"
};

export function ProfilePage(): JSX.Element {
  const [formValues, setFormValues] = useState<ProfileFormValues>(initialFormValues);
  const [savedProfile, setSavedProfile] = useState<StudentProfile | null>(null);
  const [step, setStep] = useState(1);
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
          learningStyle: profile.learningStyle,
          subjectFocusText: profile.subjectFocus.join("\n"),
          pacingPreference: profile.pacingPreference
        });
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Unable to load profile.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadProfile();
  }, []);

  const reviewItems = useMemo(
    () => ({
      goals: formValues.goalsText.split("\n").map((item) => item.trim()).filter(Boolean),
      subjects: formValues.subjectFocusText.split("\n").map((item) => item.trim()).filter(Boolean)
    }),
    [formValues.goalsText, formValues.subjectFocusText]
  );

  async function handleSubmit(): Promise<void> {
    setIsSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await submitOnboarding({
        name: formValues.name,
        email: formValues.email || undefined,
        goals: reviewItems.goals,
        skillLevel: formValues.skillLevel,
        learningStyle: formValues.learningStyle,
        subjectFocus: reviewItems.subjects,
        pacingPreference: formValues.pacingPreference
      });

      setSavedProfile(response.profile);
      setActiveStudentId(response.profile.id);
      setSuccessMessage("Profile saved. Dashboard and chat are now hydrated from this student record.");
      setStep(3);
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
        <h2>Multi-step onboarding</h2>
        <p className="muted">
          Build a reusable student profile for tutor routing, saved memory, and dashboard hydration.
        </p>
      </div>

      {errorMessage ? <StateNotice title="Profile error" description={errorMessage} tone="error" /> : null}
      {successMessage ? <StateNotice title="Profile updated" description={successMessage} /> : null}

      <div className="stepper">
        <div className={step >= 1 ? "stepper-item stepper-item-active" : "stepper-item"}>Basics</div>
        <div className={step >= 2 ? "stepper-item stepper-item-active" : "stepper-item"}>Preferences</div>
        <div className={step >= 3 ? "stepper-item stepper-item-active" : "stepper-item"}>Review</div>
      </div>

      <div className="card-grid">
        <article className="card">
          {step === 1 ? (
            <div className="form-grid">
              <label>
                <span className="label">Name</span>
                <input value={formValues.name} onChange={(event) => updateField("name", event.target.value)} />
              </label>

              <label>
                <span className="label">Email</span>
                <input
                  value={formValues.email}
                  onChange={(event) => updateField("email", event.target.value)}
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
          ) : null}

          {step === 2 ? (
            <div className="form-grid">
              <label className="form-span-2">
                <span className="label">Subject focus</span>
                <textarea
                  value={formValues.subjectFocusText}
                  onChange={(event) => updateField("subjectFocusText", event.target.value)}
                  placeholder="One subject area per line"
                  rows={5}
                />
              </label>

              <label className="form-span-2">
                <span className="label">Pacing preference</span>
                <select
                  value={formValues.pacingPreference}
                  onChange={(event) =>
                    updateField("pacingPreference", event.target.value as ProfileFormValues["pacingPreference"])
                  }
                >
                  <option value="guided">Guided</option>
                  <option value="balanced">Balanced</option>
                  <option value="accelerated">Accelerated</option>
                </select>
              </label>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="stack">
              <div>
                <span className="label">Student</span>
                <p>{formValues.name || "Unnamed student"}</p>
              </div>
              <div>
                <span className="label">Goals</span>
                <ul>
                  {reviewItems.goals.map((goal) => (
                    <li key={goal}>{goal}</li>
                  ))}
                </ul>
              </div>
              <div>
                <span className="label">Subjects</span>
                <ul>
                  {reviewItems.subjects.map((subject) => (
                    <li key={subject}>{subject}</li>
                  ))}
                </ul>
              </div>
              <p className="muted">
                Review the profile before saving. This data drives routing, session summaries, and memory signals.
              </p>
            </div>
          ) : null}
        </article>

        <article className="card stack">
          <h3>Profile actions</h3>
          <p className="muted">
            Use the steps to shape a routing-aware profile, then save it to the backend and set it as the active student.
          </p>
          <div className="button-row">
            {step > 1 ? (
              <button className="button button-secondary" onClick={() => setStep((current) => current - 1)} type="button">
                Back
              </button>
            ) : null}
            {step < 3 ? (
              <button className="button" onClick={() => setStep((current) => current + 1)} type="button">
                Continue
              </button>
            ) : (
              <button className="button" disabled={isSaving} onClick={() => void handleSubmit()} type="button">
                {isSaving ? "Saving..." : savedProfile ? "Update profile" : "Create profile"}
              </button>
            )}
          </div>
          <p className="status-text">
            {savedProfile ? `Active student ID: ${savedProfile.id}` : "No active profile selected yet."}
          </p>
        </article>
      </div>
    </section>
  );
}
