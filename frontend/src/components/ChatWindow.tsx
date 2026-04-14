import { useState, type FormEvent } from "react";

import type { UiMessage } from "@/types/api";

interface ChatWindowProps {
  messages: UiMessage[];
  onSend: (content: string) => Promise<void>;
  onNewSession?: () => Promise<void>;
  onRetry?: () => Promise<void>;
  isSending?: boolean;
  isStartingNewSession?: boolean;
  disabled?: boolean;
}

export function ChatWindow({
  messages,
  onSend,
  onNewSession,
  onRetry,
  isSending = false,
  isStartingNewSession = false,
  disabled = false
}: ChatWindowProps): JSX.Element {
  const [draft, setDraft] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!draft.trim() || isSending || disabled) {
      return;
    }

    const nextDraft = draft.trim();
    setDraft("");
    await onSend(nextDraft);
  }

  return (
    <div className="chat-window">
      <div className="chat-window-header">
        <div>
          <p className="eyebrow">Shared Thread</p>
          <h3>Conversation</h3>
        </div>
        <div className="chat-header-actions">
          {onNewSession ? (
            <button
              className="button button-secondary"
              type="button"
              onClick={() => void onNewSession()}
              disabled={isSending || isStartingNewSession}
            >
              {isStartingNewSession ? "Starting..." : "New chat"}
            </button>
          ) : null}
          <span className="chat-live-indicator">{isSending ? "Assistant is responding" : "Live session"}</span>
        </div>
      </div>

      <div className="message-list">
        {messages.length === 0 ? <p className="muted">No messages yet. Start the session with a question.</p> : null}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`message-row message-row-${message.role}`}
          >
            <div className={`message-avatar message-avatar-${message.role}`}>
              {message.role === "student" ? "You" : "AI"}
            </div>
            <article key={message.id} className={`message message-${message.role}`}>
              <div className="message-meta">
                <p className="message-role">
                  {formatAgentLabel(message)}
                </p>
                {message.status && message.status !== "sent" ? (
                  <span className={`message-status message-status-${message.status}`}>{message.status}</span>
                ) : null}
              </div>
              <p className="message-content">{message.content}</p>
            </article>
          </div>
        ))}
      </div>

      <form className="chat-form" onSubmit={(event) => void handleSubmit(event)}>
        <label className="chat-composer">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Message the tutor..."
            rows={3}
            disabled={disabled || isSending}
          />
        </label>
        <div className="chat-actions">
          <button className="button" type="submit" disabled={disabled || isSending}>
            {isSending ? "Sending..." : "Send message"}
          </button>
          {onRetry ? (
            <button className="button button-secondary" type="button" onClick={() => void onRetry()}>
              Retry failed turn
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
}

function formatTutorLabel(tutorType: UiMessage["tutorType"]): string {
  switch (tutorType) {
    case "concept-tutor":
      return "Minerva";
    case "socratic-tutor":
      return "Socrates";
    case "practice-coach":
      return "Coach";
    default:
      return "Tutor";
  }
}

function formatAgentLabel(message: UiMessage): string {
  if (message.role === "student") {
    return "You";
  }

  if (message.agentId === "orchestrator") {
    return "Orchestrator";
  }

  if (message.tutorType) {
    return formatTutorLabel(message.tutorType);
  }

  return "Tutor";
}
