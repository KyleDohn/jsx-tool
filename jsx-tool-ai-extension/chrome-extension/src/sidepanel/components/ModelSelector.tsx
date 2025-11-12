import React from 'react';
import { useAppStore } from '../store';

export function ModelSelector() {
  const { availableModels, selectedModel, setSelectedModel, settings } =
    useAppStore();

  if (!availableModels || availableModels.length === 0) {
    return null;
  }

  return (
    <select
      value={selectedModel || ''}
      onChange={(e) => setSelectedModel(e.target.value || null!)}
      className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
    >
      <option value="">Default Model</option>
      {availableModels.map((model) => (
        <option key={model} value={model}>
          {model}
        </option>
      ))}
    </select>
  );
}
