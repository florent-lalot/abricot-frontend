export type AIErrorCode = "unavailable" | "quota" | "invalid";

export class AIError extends Error {
  code: AIErrorCode;

  constructor(code: AIErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}
