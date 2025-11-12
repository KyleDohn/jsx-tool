import type { ExtensionSettings } from './types';

const DEFAULT_SETTINGS: ExtensionSettings = {
  aiBackendUrl: 'ws://localhost:3001/ws',
  devServerUrl: 'ws://localhost:12021',
  defaultSpeed: 'fast',
  useThinkingForPreview: false,
  defaultSavePrompt: 'Save temp styles/prop changes back to jsx element',
  autoConnect: true,
};

export async function getSettings(): Promise<ExtensionSettings> {
  const result = await chrome.storage.sync.get('settings');
  return { ...DEFAULT_SETTINGS, ...result.settings };
}

export async function updateSettings(
  updates: Partial<ExtensionSettings>
): Promise<void> {
  const currentSettings = await getSettings();
  const newSettings = { ...currentSettings, ...updates };
  await chrome.storage.sync.set({ settings: newSettings });
}

export async function resetSettings(): Promise<void> {
  await chrome.storage.sync.set({ settings: DEFAULT_SETTINGS });
}
