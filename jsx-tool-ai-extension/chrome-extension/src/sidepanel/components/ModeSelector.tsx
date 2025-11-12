import React from 'react';
import { useAppStore } from '../store';

export function ModeSelector() {
  const { mode, setMode } = useAppStore();

  return (
    <div className="flex-1 bg-gray-100 rounded-lg p-1 flex gap-1">
      <button
        onClick={() => setMode('edit')}
        className={`flex-1 px-3 py-2 rounded text-sm font-medium transition-colors ${
          mode === 'edit'
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        Edit Mode
      </button>
      <button
        onClick={() => setMode('preview')}
        className={`flex-1 px-3 py-2 rounded text-sm font-medium transition-colors ${
          mode === 'preview'
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        Preview Mode
      </button>
    </div>
  );
}
