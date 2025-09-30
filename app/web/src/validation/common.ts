import { z } from "zod";

export const uuidSchema = z.string().uuid({ message: "Identifiant invalide" });

export const isoDateSchema = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "Date invalide",
  });
