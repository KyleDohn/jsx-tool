import React from 'react';
import { useAppStore } from '../store';

export function ComponentSelector() {
  const { selectedComponent, hoveredComponent } = useAppStore();

  const handleEnableInspector = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab.id) {
      chrome.runtime.sendMessage({
        type: 'FORWARD_TO_CONTENT',
        tabId: tab.id,
        data: { type: 'ENABLE_INSPECTOR' },
      });
    }
  };

  if (!selectedComponent) {
    return (
      <div className="border border-dashed border-gray-300 rounded-lg p-4">
        <div className="text-center">
          <p className="text-sm text-gray-500 mb-3">
            No component selected
          </p>
          <button
            onClick={handleEnableInspector}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
            Select Component (Cmd+I)
          </button>
          <p className="text-xs text-gray-400 mt-2">
            Click to enable inspector, then click any element on your page
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-mono font-medium text-gray-900">
              {selectedComponent.name}
            </span>
            <span className="text-xs text-gray-500 font-mono">
              {selectedComponent.filePath}
            </span>
          </div>
          {hoveredComponent && hoveredComponent !== selectedComponent && (
            <div className="text-xs text-gray-400">
              Hovering: {hoveredComponent.name}
            </div>
          )}
        </div>
        <button
          onClick={handleEnableInspector}
          className="p-1 hover:bg-gray-100 rounded"
          title="Select different component"
        >
          <svg
            className="w-4 h-4 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
