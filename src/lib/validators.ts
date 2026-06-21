import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const activitySchema = z.object({
  category: z.enum(["TRANSPORT", "ENERGY", "FOOD", "WASTE", "OTHER"]),
  subCategory: z.string().min(1, "Sub-category is required"),
  value: z.number().positive("Value must be positive"),
  unit: z.string().min(1, "Unit is required"),
  date: z.string().or(z.date()),
  notes: z.string().optional(),
});

export const calculatorInputSchema = z.object({
  title: z.string().min(1, "Title is required"),
  entries: z.array(
    z.object({
      category: z.enum(["TRANSPORT", "ENERGY", "FOOD", "WASTE", "OTHER"]),
      subCategory: z.string(),
      value: z.number().positive(),
      unit: z.string(),
    })
  ),
});

export const goalSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  targetEmission: z.number().positive("Target must be positive"),
  category: z.enum(["TRANSPORT", "ENERGY", "FOOD", "WASTE", "OTHER"]).optional(),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()),
});

export const updateGoalSchema = z.object({
  status: z.enum(["ACTIVE", "COMPLETED", "EXPIRED", "CANCELLED"]).optional(),
  currentEmission: z.number().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ActivityInput = z.infer<typeof activitySchema>;
export type CalculatorInput = z.infer<typeof calculatorInputSchema>;
export type GoalInput = z.infer<typeof goalSchema>;
