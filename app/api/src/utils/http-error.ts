import type { FastifyReply } from "fastify";

interface ErrorPayload {
  code: string;
  message: string;
  details?: unknown;
}

export function sendError(
  reply: FastifyReply,
  statusCode: number,
  payload: ErrorPayload,
) {
  return reply.status(statusCode).send({ error: payload });
}

export function sendValidationError(reply: FastifyReply, details: unknown) {
  return sendError(reply, 422, {
    code: "validation_error",
    message: "Invalid request payload",
    details,
  });
}

export function sendUnauthorized(reply: FastifyReply) {
  return sendError(reply, 401, {
    code: "unauthorized",
    message: "Authentication required",
  });
}

export function sendForbidden(reply: FastifyReply) {
  return sendError(reply, 403, {
    code: "forbidden",
    message: "You are not allowed to perform this action",
  });
}

export function sendNotFound(reply: FastifyReply, message = "Resource not found") {
  return sendError(reply, 404, {
    code: "not_found",
    message,
  });
}

export function sendConflict(reply: FastifyReply, message: string, details?: unknown) {
  return sendError(reply, 409, {
    code: "conflict",
    message,
    details,
  });
}

export function sendTooManyRequests(reply: FastifyReply) {
  return sendError(reply, 429, {
    code: "rate_limited",
    message: "Rate limit exceeded",
  });
}

export function sendInternalError(reply: FastifyReply) {
  return sendError(reply, 500, {
    code: "internal_error",
    message: "An unexpected error occurred",
  });
}
