import { z } from "zod";

export const sbuEmailSchema = z
  .email()
  .transform((value) => value.toLowerCase())
  .refine(
    (value) => value.endsWith("@stonybrook.edu"),
    "Only @stonybrook.edu email addresses are allowed",
  );

export const onboardingSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: sbuEmailSchema,
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;

export const signInSchema = z.object({
  email: sbuEmailSchema,
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const signUpSchema = signInSchema
  .extend({
    fullName: z.string().trim().min(2).max(80),
    confirmPassword: z.string().min(8),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
