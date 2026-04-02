import { useEffect, useState } from "react";

import { ChatWindow } from "@/components/ChatWindow";
import { StateNotice } from "@/components/StateNotice";
import { getStudentProfile, sendChatMessage } from "@/services/api";
import { APP_STATE_EVENT, ensureActiveSessionId, getActiveStudentId } from "@/services/localState";
import type { StudentProfile, UiMessage } from "@/types/api";

const initialMessages: UiMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    content: "Welcome. Ask a question and the orchestrator will choose a tutor agent."
  }
];

export function ChatPage(): JSX.Element {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [messages, setMessages] = useState<UiMessage[]>(initialMessages);
  const [status, setStatus] = useState("Idle");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadActiveProfile(): Promise<void> {
      setIsLoading(true);
      setErrorMessage(null);

      const activeStudentId = getActiveStudentId();
      if (!activeStudentId) {
        setProfile(null);
        setIsLoading(false);
        return;
      }

      try {
        const nextProfile = await getStudentProfile(activeStudentId);
        setProfile(nextProfile);
        setStatus("Ready");
      } catch (error) {
        setProfile(null);
        setErrorMessage(error instanceof Error ? error.message : "Unable to load the active profile.");
      } finally {
        setIsLoading(false);
      }
    }

    function handleStateChange(): void {
      void loadActiveProfile();
    }

    void loadActiveProfile();
    window.addEventListener(APP_STATE_EVENT, handleStateChange);
    return () => window.removeEventListener(APP_STATE_EVENT, handleStateChange);
  }, []);

  async function handleSend(content: string): Promise<void> {
    if (!profile) {
      return;
    }

    const nextStudentMessage: UiMessage = {
      id: crypto.randomUUID(),
      role: "student",
      content
    };

    setMessages((current) => [...current, nextStudentMessage]);
    setErrorMessage(null);
    setIsSending(true);
    setStatus("Sending message to the backend...");

    try {
      const response = await sendChatMessage({
        studentId: profile.id,
        sessionId: ensureActiveSessionId(),
        message: content
      });

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: response.response.message
        }
      ]);
      setStatus(`Tutor selected: ${response.decision.tutorType}`);
    } catch (error) {
      setStatus("Error");
      setErrorMessage(error instanceof Error ? error.message : "Unable to reach the chat endpoint.");
    } finally {
      setIsSending(false);
    }
  }

  if (isLoading) {
    return <StateNotice title="Loading chat" description="Checking whether an active student profile is available." />;
  }

  if (!profile) {
    return (
      <StateNotice
        title="No student profile yet"
        description="Create a student profile in the Profile tab before starting a tutoring session."
      />
    );
  }

  return (
    <section className="panel stack">
      <div>
        <p className="eyebrow">Chat</p>
        <h2>Orchestrated tutoring conversation</h2>
        <p className="muted">
          The chat UI is intentionally simple. The backend decides whether the concept tutor,
          Socratic tutor, or practice coach should answer.
        </p>
        <p className="status-text">Active student: {profile.name}</p>
      </div>

      {errorMessage ? <StateNotice title="Chat error" description={errorMessage} tone="error" /> : null}

      <ChatWindow messages={messages} onSend={handleSend} isSending={isSending} />
      <p className="status-text">{status}</p>
    </section>
  );
}
