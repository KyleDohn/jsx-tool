import { create } from 'zustand';
import type {
  ComponentInfo,
  PromptRequest,
  PromptResponse,
  ConnectionStatus,
  ExtensionSettings,
} from '../shared/types';
import { getSettings } from '../shared/storage';

interface AppState {
  // Connection state
  connectionStatus: ConnectionStatus;
  devServerWS: WebSocket | null;
  aiBackendWS: WebSocket | null;

  // Component state
  selectedComponent: ComponentInfo | null;
  hoveredComponent: ComponentInfo | null;

  // UI state
  mode: 'edit' | 'preview';
  prompt: string;
  isLoading: boolean;
  lastResponse: PromptResponse | null;
  error: string | null;

  // Settings
  settings: ExtensionSettings | null;
  availableModels: string[] | null;
  selectedModel: string | null;

  // CSS Preview state
  previewCSS: string | null;

  // Actions
  setConnectionStatus: (status: Partial<ConnectionStatus>) => void;
  setSelectedComponent: (component: ComponentInfo | null) => void;
  setHoveredComponent: (component: ComponentInfo | null) => void;
  setMode: (mode: 'edit' | 'preview') => void;
  setPrompt: (prompt: string) => void;
  setLoading: (loading: boolean) => void;
  setLastResponse: (response: PromptResponse | null) => void;
  setError: (error: string | null) => void;
  setSettings: (settings: ExtensionSettings) => void;
  setAvailableModels: (models: string[]) => void;
  setSelectedModel: (model: string) => void;
  setPreviewCSS: (css: string | null) => void;

  // Async actions
  loadSettings: () => Promise<void>;
  connectToServers: () => Promise<void>;
  disconnectFromServers: () => void;
  submitPrompt: () => Promise<void>;
  applyChanges: () => Promise<void>;
  revertChanges: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  connectionStatus: {
    devServer: 'disconnected',
    aiBackend: 'disconnected',
  },
  devServerWS: null,
  aiBackendWS: null,
  selectedComponent: null,
  hoveredComponent: null,
  mode: 'edit',
  prompt: '',
  isLoading: false,
  lastResponse: null,
  error: null,
  settings: null,
  availableModels: null,
  selectedModel: null,
  previewCSS: null,

  // Simple setters
  setConnectionStatus: (status) =>
    set((state) => ({
      connectionStatus: { ...state.connectionStatus, ...status },
    })),

  setSelectedComponent: (component) => set({ selectedComponent: component }),
  setHoveredComponent: (component) => set({ hoveredComponent: component }),
  setMode: (mode) => set({ mode }),
  setPrompt: (prompt) => set({ prompt }),
  setLoading: (loading) => set({ isLoading: loading }),
  setLastResponse: (response) => set({ lastResponse: response }),
  setError: (error) => set({ error }),
  setSettings: (settings) => set({ settings }),
  setAvailableModels: (models) => set({ availableModels: models }),
  setSelectedModel: (model) => set({ selectedModel: model }),
  setPreviewCSS: (css) => set({ previewCSS: css }),

  // Async actions
  loadSettings: async () => {
    const settings = await getSettings();
    set({ settings });
  },

  connectToServers: async () => {
    const { settings } = get();
    if (!settings) return;

    // Connect to AI Backend
    try {
      const aiWS = new WebSocket(settings.aiBackendUrl);

      aiWS.onopen = () => {
        set({ aiBackendWS: aiWS });
        get().setConnectionStatus({ aiBackend: 'connected' });

        // Request available models
        aiWS.send(JSON.stringify({ type: 'config' }));
      };

      aiWS.onclose = () => {
        set({ aiBackendWS: null });
        get().setConnectionStatus({ aiBackend: 'disconnected' });
      };

      aiWS.onerror = (error) => {
        console.error('AI Backend WebSocket error:', error);
        get().setConnectionStatus({ aiBackend: 'disconnected' });
      };

      aiWS.onmessage = (event) => {
        const data = JSON.parse(event.data);

        if (data.type === 'config') {
          get().setAvailableModels(data.data.models);
        } else if (data.type === 'response') {
          get().setLastResponse(data.data);
          get().setLoading(false);
        } else if (data.type === 'error') {
          get().setError(data.error);
          get().setLoading(false);
        }
      };

      get().setConnectionStatus({ aiBackend: 'connecting' });
    } catch (error) {
      console.error('Failed to connect to AI Backend:', error);
      get().setConnectionStatus({ aiBackend: 'disconnected' });
    }

    // Dev server connection is handled by the existing dev server
    // We just need to check if it's available
    get().setConnectionStatus({ devServer: 'connected' });
  },

  disconnectFromServers: () => {
    const { aiBackendWS, devServerWS } = get();

    if (aiBackendWS) {
      aiBackendWS.close();
      set({ aiBackendWS: null });
    }

    if (devServerWS) {
      devServerWS.close();
      set({ devServerWS: null });
    }

    set({
      connectionStatus: {
        devServer: 'disconnected',
        aiBackend: 'disconnected',
      },
    });
  },

  submitPrompt: async () => {
    const {
      aiBackendWS,
      selectedComponent,
      prompt,
      mode,
      settings,
      selectedModel,
    } = get();

    if (!aiBackendWS || !selectedComponent || !prompt) {
      return;
    }

    set({ isLoading: true, error: null, lastResponse: null });

    const request: PromptRequest = {
      mode,
      prompt,
      context: {
        component: selectedComponent,
      },
      model: selectedModel || undefined,
      speed: settings?.defaultSpeed,
    };

    // Get project rules from dev server
    try {
      const rulesResponse = await chrome.runtime.sendMessage({
        type: 'GET_PROJECT_RULES',
      });
      if (rulesResponse?.rules) {
        request.projectRules = rulesResponse.rules;
      }
    } catch (error) {
      console.warn('Failed to get project rules:', error);
    }

    // Send to AI backend
    const messageId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    aiBackendWS.send(
      JSON.stringify({
        type: 'prompt',
        messageId,
        data: request,
      })
    );
  },

  applyChanges: async () => {
    const { lastResponse, mode } = get();
    if (!lastResponse || !lastResponse.success) return;

    const { changes } = lastResponse;

    if (mode === 'edit' && changes.type === 'code') {
      // Apply code changes via dev server
      try {
        await chrome.runtime.sendMessage({
          type: 'WRITE_FILE',
          filePath: changes.filePath,
          content: changes.modifiedCode,
        });
        set({ lastResponse: null, prompt: '' });
      } catch (error) {
        get().setError('Failed to apply changes to file');
        console.error('Failed to apply changes:', error);
      }
    } else if (mode === 'preview' && changes.type === 'css') {
      // Apply CSS preview
      get().setPreviewCSS(changes.modifiedCSS);

      // Send to content script
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab.id) {
        chrome.tabs.sendMessage(tab.id, {
          type: 'APPLY_CSS_PREVIEW',
          selector: changes.selector,
          css: changes.modifiedCSS,
        });
      }
    }
  },

  revertChanges: async () => {
    const { mode, previewCSS } = get();

    if (mode === 'preview' && previewCSS) {
      // Clear CSS preview
      get().setPreviewCSS(null);

      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab.id) {
        chrome.tabs.sendMessage(tab.id, {
          type: 'CLEAR_CSS_PREVIEW',
        });
      }
    }

    set({ lastResponse: null });
  },
}));
