export const env = {
  port: Number(process.env.PORT ?? 4000),
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  defaultLlmProvider: process.env.DEFAULT_LLM_PROVIDER ?? "mock",
  authTokenSecret: process.env.AUTH_TOKEN_SECRET ?? "dev-only-secret",
  openAiApiKey: process.env.OPENAI_API_KEY ?? "",
  openAiModel: process.env.OPENAI_MODEL ?? "gpt-5-nano",
  requestTimeoutMs: Number(process.env.REQUEST_TIMEOUT_MS ?? 30000)
};
