import { useEffect, useState } from "react";

import { ChatWindow } from "@/components/ChatWindow";
import { StateNotice } from "@/components/StateNotice";
import { createSession, getMyProfile, getSession, getStudentProfile, listSessions, sendChatMessage } from "@/services/api";
import {
  APP_STATE_EVENT,
  getActiveSessionId,
  getActiveStudentId,
  setActiveSessionId,
  setActiveStudentId
} from "@/services/localState";
import type { AgentId, LearningSession, StudentProfile, UiMessage } from "@/types/api";

function toUiMessages(session: LearningSession): UiMessage[] {
  return session.messages.map((message) => ({
    id: message.id,
    role: message.role === "student" ? "student" : "assistant",
    content: message.content,
    agentId: message.agentId,
    tutorType: message.tutorType,
    status: "sent"
  }));
}

export function ChatPage(): JSX.Element {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [session, setSession] = useState<LearningSession | null>(null);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [status, setStatus] = useState("Idle");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingRetryContent, setPendingRetryContent] = useState<string | null>(null);
  const [isStartingNewSession, setIsStartingNewSession] = useState(false);
  const [activeSpeaker, setActiveSpeaker] = useState<AgentId>("orchestrator");
  const [activeSpeakerLabel, setActiveSpeakerLabel] = useState("Orchestrator");

  useEffect(() => {
    async function loadChatState(): Promise<void> {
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

        const nextProfile = await getStudentProfile(studentId);
        setProfile(nextProfile);

        const existingSessionId = getActiveSessionId();
        if (existingSessionId) {
          const existingSession = await getSession(existingSessionId);
          setSession(existingSession);
          setMessages(toUiMessages(existingSession));
          const nextSpeaker = existingSession.activeSpeaker ?? "orchestrator";
          setActiveSpeaker(nextSpeaker);
          setActiveSpeakerLabel(formatSpeakerLabel(nextSpeaker));
        } else {
          const sessions = await listSessions(studentId);
          const nextSession =
            sessions[0] ??
            (await createSession({
              studentId: studentId,
              topic: nextProfile.subjectFocus[0]
            }));

          setActiveSessionId(nextSession.id);
          setSession(nextSession);
          setMessages(toUiMessages(nextSession));
          const nextSpeaker = nextSession.activeSpeaker ?? "orchestrator";
          setActiveSpeaker(nextSpeaker);
          setActiveSpeakerLabel(formatSpeakerLabel(nextSpeaker));
        }

        setStatus("Ready");
      } catch (error) {
        setProfile(null);
        setSession(null);
        setMessages([]);
        setErrorMessage(error instanceof Error ? error.message : "Unable to load the active chat.");
      } finally {
        setIsLoading(false);
      }
    }

    function handleStateChange(): void {
      void loadChatState();
    }

    void loadChatState();
    window.addEventListener(APP_STATE_EVENT, handleStateChange);
    return () => window.removeEventListener(APP_STATE_EVENT, handleStateChange);
  }, []);

  async function handleSend(content: string): Promise<void> {
    if (!profile || !session) {
      return;
    }

    const pendingId = crypto.randomUUID();
    const optimisticMessage: UiMessage = {
      id: pendingId,
      role: "student",
      content,
      agentId: "orchestrator",
      status: "pending"
    };

    setMessages((current) => [...current, optimisticMessage]);
    setErrorMessage(null);
    setPendingRetryContent(null);
    setIsSending(true);
    setStatus("Sending message to the backend...");

    try {
      const response = await sendChatMessage({
        studentId: profile.id,
        sessionId: session.id,
        message: content
      });

      setSession(response.session);
      setMessages(toUiMessages(response.session));
      setActiveSpeaker(response.activeSpeaker);
      setActiveSpeakerLabel(response.activeSpeakerLabel);
      setStatus(
        response.batonReturned
          ? `${response.activeSpeakerLabel} has control.`
          : response.orchestratorPlan.action === "respond_directly"
            ? `Talking to ${response.activeSpeakerLabel} | ${response.orchestratorPlan.currentSubtask}`
            : `Talking to ${response.activeSpeakerLabel} | Subtask: ${response.orchestratorPlan.currentSubtask}`
      );
    } catch (error) {
      setStatus("Error");
      setPendingRetryContent(content);
      setMessages((current) =>
        current.map((message) =>
          message.id === pendingId
            ? {
                ...message,
                status: "failed"
              }
            : message
        )
      );
      setErrorMessage(error instanceof Error ? error.message : "Unable to reach the chat endpoint.");
    } finally {
      setIsSending(false);
    }
  }

  async function handleStartNewSession(): Promise<void> {
    if (!profile) {
      return;
    }

    setIsStartingNewSession(true);
    setErrorMessage(null);
    setPendingRetryContent(null);

    try {
      const nextSession = await createSession({
        studentId: profile.id,
        topic: "New conversation"
      });

      setActiveSessionId(nextSession.id);
      setSession(nextSession);
      setMessages([]);
      setActiveSpeaker("orchestrator");
      setActiveSpeakerLabel("Orchestrator");
      setStatus("Started a new chat session.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to start a new chat session.");
    } finally {
      setIsStartingNewSession(false);
    }
  }

  if (isLoading) {
    return <StateNotice title="Loading chat" description="Checking whether an active student profile is available." />;
  }

  if (!profile) {
    return (
      <StateNotice
        title="Unable to open chat"
        description="We could not prepare your chat identity for this account."
      />
    );
  }

  return (
    <section className="chat-page stack">
      <div className="chat-hero">
        <div>
          <p className="eyebrow">Chat</p>
          <h2>Study conversation</h2>
          <p className="muted">
            One shared thread, one input box, and a cleaner conversational view over the current tutoring session.
          </p>
        </div>

        <div className="chat-meta-card">
          <span className="label">Active speaker</span>
          <strong>{activeSpeakerLabel}</strong>
          <span className="status-text">
            {session?.goalStatus === "in_progress" && session?.currentGoal
              ? session.currentGoal
              : session
                ? session.currentTopic
                : "No active topic"}
          </span>
        </div>
      </div>

      {errorMessage ? <StateNotice title="Chat error" description={errorMessage} tone="error" /> : null}

      <p className="status-text chat-status">{status}</p>

      <ChatWindow
        isSending={isSending}
        isStartingNewSession={isStartingNewSession}
        messages={messages}
        onNewSession={handleStartNewSession}
        onRetry={pendingRetryContent ? () => handleSend(pendingRetryContent) : undefined}
        onSend={handleSend}
      />
    </section>
  );
}

function formatSpeakerLabel(agentId: AgentId): string {
  switch (agentId) {
    case "concept-tutor":
      return "Minerva";
    case "socratic-tutor":
      return "Socrates";
    case "practice-coach":
      return "Coach";
    default:
      return "Orchestrator";
  }
}
