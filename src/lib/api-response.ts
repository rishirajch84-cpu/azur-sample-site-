import { NextResponse } from "next/server";

export type ErrorCode =
  | "VALIDATION_ERROR"
  | "RATE_LIMITED"
  | "PAYLOAD_TOO_LARGE"
  | "UNSUPPORTED_MEDIA_TYPE"
  | "INVALID_JSON"
  | "NOT_FOUND"
  | "FORBIDDEN"
  | "DATABASE_UNAVAILABLE"
  | "INTERNAL_ERROR";

export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    public status: number,
    message: string,
    public details: unknown[] = [],
  ) {
    super(message);
    this.name = "AppError";
  }
}

export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
  error: null;
}
export interface ApiFailure {
  success: false;
  message: string;
  data: null;
  error: { code: ErrorCode; details: unknown[] };
}

export function ok<T>(data: T, message = "Your request has been received.", status = 200, headers?: HeadersInit) {
  const body: ApiSuccess<T> = { success: true, message, data, error: null };
  return NextResponse.json(body, { status, headers });
}

export function fail(code: ErrorCode, message: string, status: number, details: unknown[] = [], headers?: HeadersInit) {
  const body: ApiFailure = { success: false, message, data: null, error: { code, details } };
  return NextResponse.json(body, { status, headers });
}
