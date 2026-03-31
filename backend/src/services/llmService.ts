export type LlmProvider = "mock" | "openai" | "anthropic" | "local";

class LlmService {
  async generateText(provider: LlmProvider, prompt: string): Promise<string> {
    // TODO: Replace with real provider adapters and prompt orchestration.
    return `Stubbed ${provider} completion for prompt: ${prompt.slice(0, 60)}...`;
  }
}

export const llmService = new LlmService();

