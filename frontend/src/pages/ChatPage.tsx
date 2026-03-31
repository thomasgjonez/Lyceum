import { useState } from "react";

import { ChatWindow } from "@/components/ChatWindow";
import { sendChatMessage } from "@/services/api";
import type { ApiChatResponse, UiMessage } from "@/types/api";

const initialMessages: UiMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    content: "Welcome. Ask a question and the orchestrator will choose a tutor agent."
  }
];

export function ChatPage(): JSX.Element {
  const [messages, setMessages] = useState<UiMessage[]>(initialMessages);
  const [status, setStatus] = useState("Idle");

  async function handleSend(content: string): Promise<void> {
    const nextStudentMessage: UiMessage = {
      id: crypto.randomUUID(),
      role: "student",
      content
    };

    setMessages((current) => [...current, nextStudentMessage]);
    setStatus("Sending message to the backend...");

    try {
      const response: ApiChatResponse = await sendChatMessage({
        studentId: "student-demo",
        sessionId: "session-demo",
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
      setStatus(error instanceof Error ? error.message : "Unable to reach the chat endpoint.");
    }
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
      </div>

      <ChatWindow messages={messages} onSend={handleSend} />
      <p className="status-text">{status}</p>
    </section>
  );
}

