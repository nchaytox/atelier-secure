import type { FastifyReply } from "fastify";
import { ZodError, type ZodSchema } from "zod";
import { sendValidationError } from "@utils/http-error";

export function validateBody<T>(reply: FastifyReply, schema: ZodSchema<T>, payload: unknown) {
  try {
    return schema.parse(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      sendValidationError(reply, error.flatten());
      return null;
    }
    throw error;
  }
}

export function validateQuery<T>(reply: FastifyReply, schema: ZodSchema<T>, payload: unknown) {
  try {
    return schema.parse(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      sendValidationError(reply, error.flatten());
      return null;
    }
    throw error;
  }
}

export function validateParams<T>(reply: FastifyReply, schema: ZodSchema<T>, payload: unknown) {
  try {
    return schema.parse(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      sendValidationError(reply, error.flatten());
      return null;
    }
    throw error;
  }
}
