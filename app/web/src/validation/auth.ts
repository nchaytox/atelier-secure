import { z } from "zod";

export const authFormSchema = z.object({
  email: z.string().email("Email invalide").min(1, "Email requis"),
  password: z
    .string()
    .min(6, "Le mot de passe doit contenir au moins 6 caractères"),
});

export type AuthFormValues = z.infer<typeof authFormSchema>;
