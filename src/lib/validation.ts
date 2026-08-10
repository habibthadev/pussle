import { z } from 'zod';

export const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const;
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const MIN_DIMENSION = 150;

export const difficultySchema = z.enum(['easy', 'medium', 'hard']);

export const fileUploadSchema = z.object({
  name: z.string().min(1),
  size: z
    .number()
    .max(MAX_FILE_SIZE, 'FILE_TOO_LARGE'),
  type: z
    .string()
    .refine((t) => ALLOWED_TYPES.includes(t as (typeof ALLOWED_TYPES)[number]), 'INVALID_TYPE'),
});

export const gameConfigSchema = z.object({
  difficulty: difficultySchema,
  imageUrl: z.string().min(1),
  gridSize: z.number().int().min(2).max(6),
  imageName: z.string().min(1),
});

export const validateFile = (
  file: File,
): { success: true } | { success: false; error: string } => {
  const result = fileUploadSchema.safeParse({
    name: file.name,
    size: file.size,
    type: file.type,
  });

  if (!result.success) {
    const issue = result.error.issues[0];
    return { success: false, error: issue?.message ?? 'INVALID_TYPE' };
  }

  return { success: true };
};
