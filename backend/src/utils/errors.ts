export class AppError extends Error {
  statusCode: number;
  code: string;
  details?: string[];

  constructor(statusCode: number, code: string, message: string, details?: string[]) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function badRequest(message: string, details?: string[]): AppError {
  return new AppError(400, "BAD_REQUEST", message, details);
}

export function unauthorized(message = "Authentication required."): AppError {
  return new AppError(401, "UNAUTHORIZED", message);
}

export function forbidden(message = "You do not have access to this resource."): AppError {
  return new AppError(403, "FORBIDDEN", message);
}

export function notFound(message: string): AppError {
  return new AppError(404, "NOT_FOUND", message);
}

export function conflict(message: string, details?: string[]): AppError {
  return new AppError(409, "CONFLICT", message, details);
}

export function notImplemented(message: string): AppError {
  return new AppError(501, "NOT_IMPLEMENTED", message);
}

export function serviceUnavailable(message: string): AppError {
  return new AppError(503, "SERVICE_UNAVAILABLE", message);
}
