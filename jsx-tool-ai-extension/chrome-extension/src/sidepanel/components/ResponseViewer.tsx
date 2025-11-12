import React from 'react';
import { useAppStore } from '../store';

export function ResponseViewer() {
  const { lastResponse, error, applyChanges, revertChanges, mode } =
    useAppStore();

  if (error) {
    return (
      <div className="flex-1 p-4 overflow-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <svg
              className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <h3 className="text-sm font-medium text-red-900 mb-1">Error</h3>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!lastResponse) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-center text-gray-400">
          <svg
            className="w-12 h-12 mx-auto mb-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <p className="text-sm">
            {mode === 'edit'
              ? 'Generated code changes will appear here'
              : 'Generated CSS changes will appear here'}
          </p>
        </div>
      </div>
    );
  }

  const { changes, success } = lastResponse;

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-auto p-4">
        {changes.explanation && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <p className="text-sm text-blue-900">{changes.explanation}</p>
          </div>
        )}

        <div className="bg-gray-900 rounded-lg p-4 overflow-auto">
          <pre className="text-sm text-gray-100 font-mono whitespace-pre-wrap">
            {changes.diff}
          </pre>
        </div>
      </div>

      {success && (
        <div className="border-t border-gray-200 p-4 bg-white flex gap-2">
          <button
            onClick={applyChanges}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
          >
            {mode === 'edit' ? 'Apply Changes' : 'Preview Changes'}
          </button>
          <button
            onClick={revertChanges}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium"
          >
            {mode === 'preview' ? 'Clear' : 'Discard'}
          </button>
        </div>
      )}
    </div>
  );
}
