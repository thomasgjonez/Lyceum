import { useEffect, useRef, useState, type FormEvent } from "react";

import type { UiMessage } from "@/types/api";

interface ChatWindowProps {
  messages: UiMessage[];
  onSend: (content: string) => Promise<void>;
  onNewSession?: () => Promise<void>;
  onRetry?: () => Promise<void>;
  isSending?: boolean;
  isStartingNewSession?: boolean;
  activeSpeakerLabel?: string;
  disabled?: boolean;
}

export function ChatWindow({
  messages,
  onSend,
  onNewSession,
  onRetry,
  isSending = false,
  isStartingNewSession = false,
  activeSpeakerLabel = "Assistant",
  disabled = false
}: ChatWindowProps): JSX.Element {
  const [draft, setDraft] = useState("");
  const messageListRef = useRef<HTMLDivElement | null>(null);
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const list = messageListRef.current;
    const end = messageEndRef.current;

    if (!list || !end) {
      return;
    }

    end.scrollIntoView({
      block: "end"
    });
  }, [messages, isSending]);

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
          <p className="eyebrow">Chat</p>
          <h3>Shared conversation</h3>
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

      <div className="message-list" ref={messageListRef}>
        {messages.length === 0 ? <p className="muted">No messages yet. Start the session with a topic or question.</p> : null}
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
        {isSending ? (
          <div className="message-row message-row-assistant message-row-typing">
            <div className="message-avatar message-avatar-assistant">AI</div>
            <article className="message message-assistant message-typing">
              <div className="message-meta">
                <p className="message-role">{activeSpeakerLabel}</p>
              </div>
              <div className="typing-indicator" aria-label={`${activeSpeakerLabel} is typing`} role="status">
                <span />
                <span />
                <span />
              </div>
            </article>
          </div>
        ) : null}
        <div className="message-end-anchor" ref={messageEndRef} />
      </div>

      <form className="chat-form" onSubmit={(event) => void handleSubmit(event)}>
        <label className="chat-composer">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write a message..."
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
