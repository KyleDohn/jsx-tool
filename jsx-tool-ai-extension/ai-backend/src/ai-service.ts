import { generateText, LanguageModel } from 'ai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createOpenAI } from '@ai-sdk/openai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { claudeCode } from 'ai-sdk-provider-claude-code';
import { config, getDefaultModel } from './config';
import type {
  AIServiceInterface,
  PromptRequest,
  PromptResponse,
  CodeChange,
  CSSChange,
} from './types';

export class AIService implements AIServiceInterface {
  private provider: string;
  private models: Map<string, LanguageModel>;

  constructor() {
    this.provider = config.provider;
    this.models = new Map();
    this.initializeProvider();
  }

  private initializeProvider(): void {
    try {
      switch (this.provider) {
        case 'claude-code':
          // Initialize Claude Code provider
          this.models.set('sonnet', claudeCode('sonnet'));
          this.models.set('opus', claudeCode('opus'));
          break;

        case 'anthropic':
          if (!config.anthropicApiKey) {
            throw new Error('ANTHROPIC_API_KEY is required for anthropic provider');
          }
          const anthropic = createAnthropic({ apiKey: config.anthropicApiKey });
          this.models.set('claude-3-5-sonnet-20241022', anthropic('claude-3-5-sonnet-20241022'));
          this.models.set('claude-opus-4-20250514', anthropic('claude-opus-4-20250514'));
          this.models.set('claude-3-5-haiku-20241022', anthropic('claude-3-5-haiku-20241022'));
          break;

        case 'openai':
          if (!config.openaiApiKey) {
            throw new Error('OPENAI_API_KEY is required for openai provider');
          }
          const openai = createOpenAI({ apiKey: config.openaiApiKey });
          this.models.set('gpt-4-turbo', openai('gpt-4-turbo'));
          this.models.set('gpt-4o', openai('gpt-4o'));
          this.models.set('gpt-3.5-turbo', openai('gpt-3.5-turbo'));
          break;

        case 'google':
          if (!config.googleApiKey) {
            throw new Error('GOOGLE_API_KEY is required for google provider');
          }
          const google = createGoogleGenerativeAI({ apiKey: config.googleApiKey });
          this.models.set('gemini-1.5-pro', google('gemini-1.5-pro'));
          this.models.set('gemini-1.5-flash', google('gemini-1.5-flash'));
          break;

        default:
          throw new Error(`Unsupported provider: ${this.provider}`);
      }

      console.log(`AI Service initialized with provider: ${this.provider}`);
      console.log(`Available models: ${Array.from(this.models.keys()).join(', ')}`);
    } catch (error) {
      console.error('Failed to initialize AI provider:', error);
      throw error;
    }
  }

  private getModel(modelName?: string, speed?: 'fast' | 'thinking'): LanguageModel {
    // Use explicit model name if provided
    if (modelName && this.models.has(modelName)) {
      return this.models.get(modelName)!;
    }

    // Otherwise, use default model for the provider based on speed
    const defaultModel = getDefaultModel(this.provider, speed);
    const model = this.models.get(defaultModel);

    if (!model) {
      throw new Error(`Model not found: ${defaultModel}`);
    }

    return model;
  }

  async generateEdit(request: PromptRequest): Promise<PromptResponse> {
    const model = this.getModel(request.model, request.speed || 'fast');

    const systemPrompt = this.buildEditSystemPrompt(request);
    const userPrompt = this.buildEditUserPrompt(request);

    try {
      const result = await generateText({
        model,
        system: systemPrompt,
        prompt: userPrompt,
        temperature: 0.3,
      });

      // Parse the response to extract code changes
      const codeChange = this.parseEditResponse(result.text, request);

      return {
        success: true,
        mode: 'edit',
        changes: {
          type: 'code',
          ...codeChange,
        },
        model: request.model || getDefaultModel(this.provider, request.speed),
        tokensUsed: result.usage?.totalTokens,
      };
    } catch (error) {
      console.error('Error generating edit:', error);
      return {
        success: false,
        mode: 'edit',
        changes: {
          type: 'code',
          filePath: request.context.component.filePath,
          diff: '',
          originalCode: request.context.component.code,
          modifiedCode: request.context.component.code,
        },
        model: request.model || getDefaultModel(this.provider, request.speed),
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async generatePreview(request: PromptRequest): Promise<PromptResponse> {
    const model = this.getModel(request.model, request.speed || 'fast');

    const systemPrompt = this.buildPreviewSystemPrompt(request);
    const userPrompt = this.buildPreviewUserPrompt(request);

    try {
      const result = await generateText({
        model,
        system: systemPrompt,
        prompt: userPrompt,
        temperature: 0.3,
      });

      // Parse the response to extract CSS changes
      const cssChange = this.parsePreviewResponse(result.text, request);

      return {
        success: true,
        mode: 'preview',
        changes: {
          type: 'css',
          ...cssChange,
        },
        model: request.model || getDefaultModel(this.provider, request.speed),
        tokensUsed: result.usage?.totalTokens,
      };
    } catch (error) {
      console.error('Error generating preview:', error);
      return {
        success: false,
        mode: 'preview',
        changes: {
          type: 'css',
          diff: '',
          originalCSS: request.context.styles?.current || '',
          modifiedCSS: request.context.styles?.current || '',
          selector: `.${request.context.component.name}`,
        },
        model: request.model || getDefaultModel(this.provider, request.speed),
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private buildEditSystemPrompt(request: PromptRequest): string {
    let prompt = `You are an expert React developer assistant. Your task is to modify React component code based on user requests.

IMPORTANT INSTRUCTIONS:
1. You will receive a React component and a modification request
2. Generate ONLY the modified code, preserving the original structure and style
3. Maintain all existing imports, props, and functionality unless explicitly asked to change them
4. Follow React best practices and modern JavaScript/TypeScript conventions
5. Preserve the code formatting style (indentation, spacing, etc.)
6. If the request is unclear or would break the component, explain why and suggest an alternative

Your response must be in this exact format:

\`\`\`explanation
[Brief explanation of changes made]
\`\`\`

\`\`\`jsx
[The complete modified component code]
\`\`\`

Do not include any other text outside these code blocks.`;

    if (request.projectRules) {
      prompt += `\n\nPROJECT-SPECIFIC RULES:\n${request.projectRules}`;
    }

    return prompt;
  }

  private buildEditUserPrompt(request: PromptRequest): string {
    let prompt = `Component: ${request.context.component.name}\n`;
    prompt += `File: ${request.context.component.filePath}\n\n`;

    if (request.context.dependencies && request.context.dependencies.length > 0) {
      prompt += 'Related Components:\n';
      request.context.dependencies.forEach(dep => {
        prompt += `- ${dep.name} (${dep.filePath})\n`;
        if (dep.code) {
          prompt += `\`\`\`jsx\n${dep.code}\n\`\`\`\n\n`;
        }
      });
    }

    prompt += `Current Code:\n\`\`\`jsx\n${request.context.component.code}\n\`\`\`\n\n`;
    prompt += `Request: ${request.prompt}\n\n`;
    prompt += 'Please provide the modified code following the format specified in the system prompt.';

    return prompt;
  }

  private buildPreviewSystemPrompt(request: PromptRequest): string {
    let prompt = `You are an expert CSS developer assistant. Your task is to generate CSS changes for React components based on styling requests.

IMPORTANT INSTRUCTIONS:
1. Generate ONLY CSS changes, do not modify JSX/JavaScript code
2. Use modern CSS features (flexbox, grid, custom properties, etc.)
3. Ensure accessibility (proper contrast, focus states, etc.)
4. Support responsive design when relevant
5. Preserve existing styles unless explicitly asked to change them
6. Use appropriate selectors and specificity

Your response must be in this exact format:

\`\`\`explanation
[Brief explanation of CSS changes made]
\`\`\`

\`\`\`css
[The CSS changes to apply]
\`\`\`

Do not include any other text outside these code blocks.`;

    if (request.projectRules) {
      prompt += `\n\nPROJECT-SPECIFIC RULES:\n${request.projectRules}`;
    }

    return prompt;
  }

  private buildPreviewUserPrompt(request: PromptRequest): string {
    let prompt = `Component: ${request.context.component.name}\n`;
    prompt += `File: ${request.context.component.filePath}\n\n`;

    if (request.context.styles?.current) {
      prompt += `Current Styles:\n\`\`\`css\n${request.context.styles.current}\n\`\`\`\n\n`;
    }

    if (request.context.styles?.computed) {
      prompt += 'Computed Styles:\n';
      Object.entries(request.context.styles.computed).forEach(([prop, value]) => {
        prompt += `  ${prop}: ${value}\n`;
      });
      prompt += '\n';
    }

    prompt += `Component JSX (for reference):\n\`\`\`jsx\n${request.context.component.code}\n\`\`\`\n\n`;
    prompt += `Styling Request: ${request.prompt}\n\n`;
    prompt += 'Please provide the CSS changes following the format specified in the system prompt.';

    return prompt;
  }

  private parseEditResponse(responseText: string, request: PromptRequest): CodeChange {
    const explanationMatch = responseText.match(/```explanation\s*([\s\S]*?)\s*```/);
    const codeMatch = responseText.match(/```(?:jsx|tsx|javascript|typescript)\s*([\s\S]*?)\s*```/);

    const explanation = explanationMatch ? explanationMatch[1].trim() : undefined;
    const modifiedCode = codeMatch ? codeMatch[1].trim() : request.context.component.code;

    const diff = this.generateDiff(request.context.component.code, modifiedCode);

    return {
      filePath: request.context.component.filePath,
      diff,
      originalCode: request.context.component.code,
      modifiedCode,
      explanation,
    };
  }

  private parsePreviewResponse(responseText: string, request: PromptRequest): CSSChange {
    const explanationMatch = responseText.match(/```explanation\s*([\s\S]*?)\s*```/);
    const cssMatch = responseText.match(/```css\s*([\s\S]*?)\s*```/);

    const explanation = explanationMatch ? explanationMatch[1].trim() : undefined;
    const modifiedCSS = cssMatch ? cssMatch[1].trim() : '';
    const originalCSS = request.context.styles?.current || '';

    const diff = this.generateDiff(originalCSS, modifiedCSS);

    return {
      diff,
      originalCSS,
      modifiedCSS,
      selector: `.${request.context.component.name}`,
      explanation,
    };
  }

  private generateDiff(original: string, modified: string): string {
    // Simple line-by-line diff generation
    const originalLines = original.split('\n');
    const modifiedLines = modified.split('\n');
    const diff: string[] = [];

    const maxLen = Math.max(originalLines.length, modifiedLines.length);

    for (let i = 0; i < maxLen; i++) {
      const origLine = originalLines[i];
      const modLine = modifiedLines[i];

      if (origLine !== modLine) {
        if (origLine !== undefined) {
          diff.push(`- ${origLine}`);
        }
        if (modLine !== undefined) {
          diff.push(`+ ${modLine}`);
        }
      } else if (origLine !== undefined) {
        diff.push(`  ${origLine}`);
      }
    }

    return diff.join('\n');
  }

  getAvailableModels(): string[] {
    return Array.from(this.models.keys());
  }

  getProviderName(): string {
    return this.provider;
  }
}
