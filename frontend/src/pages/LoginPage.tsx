import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { StateNotice } from "@/components/StateNotice";
import { getMyProfile, login, signup } from "@/services/api";
import { setActiveStudentId, setAuthSession } from "@/services/localState";
import type { AuthFormValues } from "@/types/api";

const initialValues: AuthFormValues = {
  name: "",
  email: "",
  password: ""
};

export function LoginPage(): JSX.Element {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [formValues, setFormValues] = useState<AuthFormValues>(initialValues);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(): Promise<void> {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response =
        mode === "login"
          ? await login({
              email: formValues.email,
              password: formValues.password
            })
          : await signup({
              name: formValues.name,
              email: formValues.email,
              password: formValues.password
            });

      setAuthSession(response.token, response.user);
      const profile = await getMyProfile();
      setActiveStudentId(profile.id);
      navigate("/", { replace: true });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to authenticate.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function updateField<TKey extends keyof AuthFormValues>(key: TKey, value: AuthFormValues[TKey]): void {
    setFormValues((current) => ({
      ...current,
      [key]: value
    }));
  }

  return (
    <section className="auth-shell">
      <div className="auth-panel">
        <p className="eyebrow">AI Tutoring App</p>
        <h1>Student access</h1>
        <p className="muted">
          Sign in to continue your tutoring sessions, saved profile, and recent progress.
        </p>

        <div className="auth-toggle">
          <button
            className={`button button-secondary ${mode === "login" ? "button-active" : ""}`}
            onClick={() => setMode("login")}
            type="button"
          >
            Login
          </button>
          <button
            className={`button button-secondary ${mode === "signup" ? "button-active" : ""}`}
            onClick={() => setMode("signup")}
            type="button"
          >
            Sign up
          </button>
        </div>

        {errorMessage ? <StateNotice title="Authentication error" description={errorMessage} tone="error" /> : null}

        <div className="form-grid">
          {mode === "signup" ? (
            <label className="form-span-2">
              <span className="label">Name</span>
              <input value={formValues.name} onChange={(event) => updateField("name", event.target.value)} />
            </label>
          ) : null}

          <label className="form-span-2">
            <span className="label">Email</span>
            <input
              value={formValues.email}
              onChange={(event) => updateField("email", event.target.value)}
              type="email"
            />
          </label>

          <label className="form-span-2">
            <span className="label">Password</span>
            <input
              value={formValues.password}
              onChange={(event) => updateField("password", event.target.value)}
              type="password"
            />
          </label>
        </div>

        <button className="button" disabled={isSubmitting} onClick={() => void handleSubmit()} type="button">
          {isSubmitting ? "Working..." : mode === "login" ? "Login" : "Create account"}
        </button>

        <p className="status-text">Use `demo@example.com` only if you seed the matching password yourself.</p>
      </div>
    </section>
  );
}
