import { z } from "zod";

export const uuid = z
  .string()
  .uuid({ message: "Value must be a valid UUID" });

export const isoDate = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "Value must be a valid ISO date",
  });
