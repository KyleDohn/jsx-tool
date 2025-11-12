import React, { useState } from 'react';
import { useAppStore } from '../store';

export function PromptInput() {
  const {
    prompt,
    setPrompt,
    submitPrompt,
    isLoading,
    selectedComponent,
    mode,
  } = useAppStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !selectedComponent || isLoading) return;
    submitPrompt();
  };

  const placeholder =
    mode === 'edit'
      ? 'Describe the code changes you want to make...'
      : 'Describe the styling changes you want to preview...';

  return (
    <form onSubmit={handleSubmit} className="border-b border-gray-200 bg-white">
      <div className="p-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={placeholder}
          disabled={!selectedComponent || isLoading}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-50 disabled:text-gray-500 text-sm"
        />
        <div className="flex items-center justify-between mt-3">
          <div className="text-xs text-gray-500">
            {mode === 'edit' ? (
              <span>Generate code diff to modify your component</span>
            ) : (
              <span>Generate CSS to preview styling changes</span>
            )}
          </div>
          <button
            type="submit"
            disabled={!prompt.trim() || !selectedComponent || isLoading}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm font-medium flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <svg
                  className="animate-spin h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Generating...
              </>
            ) : (
              <>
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
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
                Generate
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
