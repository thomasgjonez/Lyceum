import { useState, type FormEvent } from "react";

import type { UiMessage } from "@/types/api";

interface ChatWindowProps {
  messages: UiMessage[];
  onSend: (content: string) => Promise<void>;
}

export function ChatWindow({ messages, onSend }: ChatWindowProps): JSX.Element {
  const [draft, setDraft] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!draft.trim()) {
      return;
    }

    const nextDraft = draft;
    setDraft("");
    await onSend(nextDraft);
  }

  return (
    <div className="chat-window">
      <div className="message-list">
        {messages.map((message) => (
          <article key={message.id} className={`message message-${message.role}`}>
            <p className="message-role">{message.role}</p>
            <p>{message.content}</p>
          </article>
        ))}
      </div>

      <form className="chat-form" onSubmit={(event) => void handleSubmit(event)}>
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask the tutor a question..."
          rows={4}
        />
        <button className="button" type="submit">
          Send message
        </button>
      </form>
    </div>
  );
}
