/// <reference types="chrome"/>

import type { BackgroundMessage, ComponentInfo } from '../shared/types';

class ContentScript {
  private inspectorEnabled = false;
  private currentlyHovered: ComponentInfo | null = null;

  constructor() {
    this.init();
  }

  private init() {
    // Listen for messages from background script
    chrome.runtime.onMessage.addListener((message: BackgroundMessage) => {
      this.handleMessage(message);
    });

    // Inject the inspector script into the page
    this.injectInspectorScript();

    // Listen for messages from the injected inspector script
    window.addEventListener('message', (event) => {
      if (event.source !== window) return;
      if (!event.data.type || !event.data.type.startsWith('JSX_TOOL_')) return;

      this.handlePageMessage(event.data);
    });

    console.log('JSX Tool AI Extension content script initialized');
  }

  private handleMessage(message: BackgroundMessage) {
    switch (message.type) {
      case 'TOGGLE_INSPECTOR':
        this.toggleInspector();
        break;
      case 'ENABLE_INSPECTOR':
        this.enableInspector();
        break;
      case 'DISABLE_INSPECTOR':
        this.disableInspector();
        break;
      case 'APPLY_CSS_PREVIEW':
        this.applyCSSPreview(message.selector, message.css);
        break;
      case 'CLEAR_CSS_PREVIEW':
        this.clearCSSPreview();
        break;
    }
  }

  private handlePageMessage(data: any) {
    switch (data.type) {
      case 'JSX_TOOL_ELEMENT_SELECTED':
        this.handleElementSelected(data.component);
        break;
      case 'JSX_TOOL_ELEMENT_HOVERED':
        this.handleElementHovered(data.component);
        break;
      case 'JSX_TOOL_INSPECTOR_STATE':
        this.inspectorEnabled = data.enabled;
        chrome.runtime.sendMessage({
          type: 'INSPECTOR_TOGGLED',
          enabled: data.enabled,
        });
        break;
    }
  }

  private handleElementSelected(component: ComponentInfo) {
    // Send to side panel via background script
    chrome.runtime.sendMessage({
      type: 'ELEMENT_SELECTED',
      component,
    });
  }

  private handleElementHovered(component: ComponentInfo | null) {
    this.currentlyHovered = component;
    chrome.runtime.sendMessage({
      type: 'COMPONENT_HOVERED',
      component,
    });
  }

  private toggleInspector() {
    this.postToPage({ type: 'JSX_TOOL_TOGGLE_INSPECTOR' });
  }

  private enableInspector() {
    this.postToPage({ type: 'JSX_TOOL_ENABLE_INSPECTOR' });
  }

  private disableInspector() {
    this.postToPage({ type: 'JSX_TOOL_DISABLE_INSPECTOR' });
  }

  private applyCSSPreview(selector: string, css: string) {
    this.postToPage({
      type: 'JSX_TOOL_APPLY_CSS_PREVIEW',
      selector,
      css,
    });
  }

  private clearCSSPreview() {
    this.postToPage({ type: 'JSX_TOOL_CLEAR_CSS_PREVIEW' });
  }

  private injectInspectorScript() {
    const script = document.createElement('script');
    script.src = chrome.runtime.getURL('injected/inspector.js');
    script.onload = () => {
      script.remove();
    };
    (document.head || document.documentElement).appendChild(script);

    // Inject highlighter CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = chrome.runtime.getURL('injected/highlighter.css');
    (document.head || document.documentElement).appendChild(link);
  }

  private postToPage(message: any) {
    window.postMessage(message, '*');
  }
}

// Initialize content script
new ContentScript();
