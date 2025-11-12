import { z } from 'zod';

// Request/Response Types
export const PromptRequestSchema = z.object({
  mode: z.enum(['edit', 'preview']),
  prompt: z.string(),
  context: z.object({
    component: z.object({
      name: z.string(),
      filePath: z.string(),
      code: z.string(),
      lineStart: z.number().optional(),
      lineEnd: z.number().optional(),
    }),
    dependencies: z.array(z.object({
      name: z.string(),
      filePath: z.string(),
      code: z.string().optional(),
    })).optional(),
    styles: z.object({
      current: z.string().optional(),
      computed: z.record(z.string()).optional(),
    }).optional(),
  }),
  model: z.string().optional(),
  speed: z.enum(['fast', 'thinking']).optional(),
  projectRules: z.string().optional(),
});

export type PromptRequest = z.infer<typeof PromptRequestSchema>;

export const PromptResponseSchema = z.object({
  success: z.boolean(),
  mode: z.enum(['edit', 'preview']),
  changes: z.union([
    // Edit mode: code changes
    z.object({
      type: z.literal('code'),
      filePath: z.string(),
      diff: z.string(),
      originalCode: z.string(),
      modifiedCode: z.string(),
      explanation: z.string().optional(),
    }),
    // Preview mode: CSS changes
    z.object({
      type: z.literal('css'),
      diff: z.string(),
      originalCSS: z.string(),
      modifiedCSS: z.string(),
      selector: z.string(),
      explanation: z.string().optional(),
    }),
  ]),
  model: z.string(),
  tokensUsed: z.number().optional(),
  error: z.string().optional(),
});

export type PromptResponse = z.infer<typeof PromptResponseSchema>;

// WebSocket Message Types
export type WSMessage =
  | { type: 'prompt', data: PromptRequest, messageId: string }
  | { type: 'ping' }
  | { type: 'config', data: { models: string[] } };

export type WSResponse =
  | { type: 'response', data: PromptResponse, messageId: string }
  | { type: 'error', error: string, messageId?: string }
  | { type: 'pong' }
  | { type: 'config', data: { models: string[], provider: string } };

// AI Service Types
export interface AIServiceInterface {
  generateEdit(request: PromptRequest): Promise<PromptResponse>;
  generatePreview(request: PromptRequest): Promise<PromptResponse>;
  getAvailableModels(): string[];
  getProviderName(): string;
}

export interface CodeChange {
  filePath: string;
  diff: string;
  originalCode: string;
  modifiedCode: string;
  explanation?: string;
}

export interface CSSChange {
  diff: string;
  originalCSS: string;
  modifiedCSS: string;
  selector: string;
  explanation?: string;
}
