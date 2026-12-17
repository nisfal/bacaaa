import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createId } from "./utils";

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "ENTITLEMENT_REQUIRED"
  | "INSUFFICIENT_CREDITS"
  | "NOT_FOUND"
  | "ATTEMPT_ALREADY_SUBMITTED"
  | "INVALID_WEBHOOK_SIGNATURE"
  | "ATTEMPT_EXPIRED"
  | "RATE_LIMITED"
  | "PAYMENT_NOT_CONFIGURED"
  | "CONFLICT"
  | "INTERNAL_ERROR";

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details?: unknown;

  constructor(
    status: number,
    code: ApiErrorCode,
    message: string,
    details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function apiOk<T>(
  data: T,
  status = 200,
  extraHeaders?: Record<string, string>
) {
  return NextResponse.json(
    {
      success: true,
      data,
      meta: {
        requestId: createId("req"),
        serverNow: new Date().toISOString(),
      },
    },
    { status, headers: extraHeaders }
  );
}

export function apiError(err: unknown) {
  const requestId = createId("req");

  if (err instanceof ApiError) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: err.code,
          message: err.message,
          details: err.details ?? [],
        },
        meta: { requestId },
      },
      { status: err.status }
    );
  }

  if (err instanceof ZodError) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Payload permintaan tidak sesuai skema yang diharapkan.",
          details: err.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        meta: { requestId },
      },
      { status: 400 }
    );
  }

  const message =
    err instanceof Error ? err.message : "Terjadi kesalahan pada server.";
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message,
        details: [],
      },
      meta: { requestId },
    },
    { status: 500 }
  );
}
