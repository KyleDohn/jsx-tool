import React, { useEffect } from 'react';
import { useAppStore } from './store';
import { Header } from './components/Header';
import { ConnectionStatus } from './components/ConnectionStatus';
import { ComponentSelector } from './components/ComponentSelector';
import { ModeSelector } from './components/ModeSelector';
import { PromptInput } from './components/PromptInput';
import { ResponseViewer } from './components/ResponseViewer';
import { ModelSelector } from './components/ModelSelector';

export function App() {
  const { loadSettings, connectToServers, connectionStatus } = useAppStore();

  useEffect(() => {
    // Load settings and connect on mount
    const init = async () => {
      await loadSettings();
      await connectToServers();
    };

    init();

    // Listen for messages from background script
    chrome.runtime.onMessage.addListener((message) => {
      if (message.type === 'ELEMENT_SELECTED') {
        useAppStore.getState().setSelectedComponent(message.component);
      } else if (message.type === 'COMPONENT_HOVERED') {
        useAppStore.getState().setHoveredComponent(message.component);
      } else if (message.type === 'STATUS_UPDATE') {
        useAppStore.getState().setConnectionStatus(message.status);
      }
    });
  }, []);

  const isConnected =
    connectionStatus.aiBackend === 'connected' &&
    connectionStatus.devServer === 'connected';

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <Header />
      <ConnectionStatus />

      {!isConnected ? (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <div className="text-gray-400 mb-4">
              <svg
                className="w-16 h-16 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Waiting for Connection
            </h3>
            <p className="text-sm text-gray-500 max-w-sm">
              Make sure the AI Backend Service and JSX Tool Dev Server are running.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-4 py-3 space-y-3 border-b border-gray-200 bg-white">
            <ComponentSelector />
            <div className="flex gap-2">
              <ModeSelector />
              <ModelSelector />
            </div>
          </div>

          <div className="flex-1 flex flex-col overflow-hidden">
            <PromptInput />
            <ResponseViewer />
          </div>
        </div>
      )}
    </div>
  );
}
