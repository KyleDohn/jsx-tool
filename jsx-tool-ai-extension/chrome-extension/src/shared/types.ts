// Shared types for the extension

export interface ComponentInfo {
  name: string;
  filePath: string;
  code: string;
  lineStart?: number;
  lineEnd?: number;
  props?: Record<string, any>;
  fiber?: any; // React Fiber node
}

export interface DependencyInfo {
  name: string;
  filePath: string;
  code?: string;
}

export interface StylesInfo {
  current?: string;
  computed?: Record<string, string>;
}

export interface PromptContext {
  component: ComponentInfo;
  dependencies?: DependencyInfo[];
  styles?: StylesInfo;
}

export interface PromptRequest {
  mode: 'edit' | 'preview';
  prompt: string;
  context: PromptContext;
  model?: string;
  speed?: 'fast' | 'thinking';
  projectRules?: string;
}

export interface CodeChange {
  type: 'code';
  filePath: string;
  diff: string;
  originalCode: string;
  modifiedCode: string;
  explanation?: string;
}

export interface CSSChange {
  type: 'css';
  diff: string;
  originalCSS: string;
  modifiedCSS: string;
  selector: string;
  explanation?: string;
}

export interface PromptResponse {
  success: boolean;
  mode: 'edit' | 'preview';
  changes: CodeChange | CSSChange;
  model: string;
  tokensUsed?: number;
  error?: string;
}

export interface ConnectionStatus {
  devServer: 'connected' | 'disconnected' | 'connecting';
  aiBackend: 'connected' | 'disconnected' | 'connecting';
}

export interface ExtensionSettings {
  aiBackendUrl: string;
  devServerUrl: string;
  defaultModel?: string;
  defaultSpeed: 'fast' | 'thinking';
  useThinkingForPreview: boolean;
  defaultSavePrompt: string;
  autoConnect: boolean;
}

// Messages between content script and background
export type ContentMessage =
  | { type: 'ELEMENT_SELECTED'; component: ComponentInfo }
  | { type: 'INSPECTOR_TOGGLED'; enabled: boolean }
  | { type: 'COMPONENT_HOVERED'; component: ComponentInfo | null }
  | { type: 'GET_COMPONENT_CODE'; filePath: string }
  | { type: 'CSS_APPLIED'; selector: string; css: string };

export type BackgroundMessage =
  | { type: 'TOGGLE_INSPECTOR' }
  | { type: 'ENABLE_INSPECTOR' }
  | { type: 'DISABLE_INSPECTOR' }
  | { type: 'APPLY_CSS_PREVIEW'; selector: string; css: string }
  | { type: 'CLEAR_CSS_PREVIEW' }
  | { type: 'STATUS_UPDATE'; status: ConnectionStatus };
