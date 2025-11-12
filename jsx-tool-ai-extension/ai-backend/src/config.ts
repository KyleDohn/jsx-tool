import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const configSchema = z.object({
  provider: z.enum(['claude-code', 'anthropic', 'openai', 'google', 'xai', 'custom']).default('claude-code'),
  port: z.coerce.number().default(3001),
  wsPort: z.coerce.number().default(3002),
  host: z.string().default('localhost'),
  nodeEnv: z.enum(['development', 'production', 'test']).default('development'),
  debug: z.coerce.boolean().default(false),

  // API Keys (optional, depending on provider)
  anthropicApiKey: z.string().optional(),
  openaiApiKey: z.string().optional(),
  googleApiKey: z.string().optional(),
});

export type Config = z.infer<typeof configSchema>;

export const config: Config = configSchema.parse({
  provider: process.env.PROVIDER,
  port: process.env.PORT,
  wsPort: process.env.WS_PORT,
  host: process.env.HOST,
  nodeEnv: process.env.NODE_ENV,
  debug: process.env.DEBUG,

  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  openaiApiKey: process.env.OPENAI_API_KEY,
  googleApiKey: process.env.GOOGLE_API_KEY,
});

// Model configurations
export const FAST_MODELS = {
  'claude-code': 'sonnet',
  'anthropic': 'claude-3-5-sonnet-20241022',
  'openai': 'gpt-4-turbo',
  'google': 'gemini-1.5-flash',
} as const;

export const THINKING_MODELS = {
  'claude-code': 'opus',
  'anthropic': 'claude-opus-4-20250514',
  'openai': 'gpt-4o',
  'google': 'gemini-1.5-pro',
} as const;

export function getDefaultModel(provider: string, speed: 'fast' | 'thinking' = 'fast'): string {
  const models = speed === 'fast' ? FAST_MODELS : THINKING_MODELS;
  return models[provider as keyof typeof models] || models['claude-code'];
}
