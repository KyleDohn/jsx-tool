import React from 'react';
import { useAppStore } from '../store';

export function ConnectionStatus() {
  const { connectionStatus } = useAppStore();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'bg-green-500';
      case 'connecting':
        return 'bg-yellow-500';
      default:
        return 'bg-red-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'connected':
        return 'Connected';
      case 'connecting':
        return 'Connecting...';
      default:
        return 'Disconnected';
    }
  };

  return (
    <div className="bg-gray-100 px-4 py-2 text-xs border-b border-gray-200">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${getStatusColor(
              connectionStatus.devServer
            )}`}
          />
          <span className="text-gray-600">
            Dev Server: {getStatusText(connectionStatus.devServer)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${getStatusColor(
              connectionStatus.aiBackend
            )}`}
          />
          <span className="text-gray-600">
            AI Backend: {getStatusText(connectionStatus.aiBackend)}
          </span>
        </div>
      </div>
    </div>
  );
}
