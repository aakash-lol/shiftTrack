export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export function errorMessage(
  e: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  return e instanceof ApiError ? e.message : fallback;
}
