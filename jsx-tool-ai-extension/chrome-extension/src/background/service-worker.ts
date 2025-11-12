/// <reference types="chrome"/>

import type { BackgroundMessage, ConnectionStatus } from '../shared/types';

// Global state
let connectionStatus: ConnectionStatus = {
  devServer: 'disconnected',
  aiBackend: 'disconnected',
};

// Listen for extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('JSX Tool AI Extension installed');
});

// Listen for action button click to open side panel
chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.sidePanel.open({ tabId: tab.id });
  }
});

// Listen for keyboard shortcuts
chrome.commands.onCommand.addListener((command, tab) => {
  if (!tab.id) return;

  switch (command) {
    case 'toggle-inspector':
      sendMessageToContent(tab.id, { type: 'TOGGLE_INSPECTOR' });
      break;
    case 'search-components':
      // Open side panel and focus search
      chrome.sidePanel.open({ tabId: tab.id });
      break;
  }
});

// Listen for messages from content script and side panel
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_CONNECTION_STATUS') {
    sendResponse({ status: connectionStatus });
    return true;
  }

  if (message.type === 'UPDATE_CONNECTION_STATUS') {
    connectionStatus = { ...connectionStatus, ...message.status };
    broadcastConnectionStatus();
    return true;
  }

  if (message.type === 'FORWARD_TO_CONTENT') {
    forwardToContentScript(message.tabId, message.data);
    return true;
  }

  return false;
});

// Helper functions
function sendMessageToContent(tabId: number, message: BackgroundMessage) {
  chrome.tabs.sendMessage(tabId, message).catch(() => {
    console.warn('Failed to send message to content script');
  });
}

function forwardToContentScript(tabId: number, data: any) {
  chrome.tabs.sendMessage(tabId, data).catch((error) => {
    console.error('Failed to forward message to content script:', error);
  });
}

function broadcastConnectionStatus() {
  // Broadcast to all tabs
  chrome.tabs.query({}, (tabs) => {
    tabs.forEach((tab) => {
      if (tab.id) {
        sendMessageToContent(tab.id, {
          type: 'STATUS_UPDATE',
          status: connectionStatus,
        });
      }
    });
  });

  // Also broadcast to side panel if open
  chrome.runtime.sendMessage({
    type: 'STATUS_UPDATE',
    status: connectionStatus,
  }).catch(() => {
    // Side panel may not be open
  });
}

console.log('JSX Tool AI Extension service worker initialized');
