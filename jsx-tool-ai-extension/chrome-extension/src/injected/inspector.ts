// This script is injected into the page context to access React internals

import type { ComponentInfo } from '../shared/types';

class ReactInspector {
  private enabled = false;
  private hoveredElement: HTMLElement | null = null;
  private selectedElement: HTMLElement | null = null;
  private overlay: HTMLDivElement | null = null;

  constructor() {
    this.init();
  }

  private init() {
    // Create overlay element
    this.createOverlay();

    // Listen for messages from content script
    window.addEventListener('message', (event) => {
      if (event.source !== window) return;
      if (!event.data.type || !event.data.type.startsWith('JSX_TOOL_')) return;

      this.handleMessage(event.data);
    });

    // Listen for keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      // Cmd/Ctrl + I
      if ((e.metaKey || e.ctrlKey) && e.key === 'i') {
        e.preventDefault();
        this.toggle();
      }

      // Escape to disable
      if (e.key === 'Escape' && this.enabled) {
        this.disable();
      }
    });

    console.log('JSX Tool Inspector initialized');
  }

  private handleMessage(data: any) {
    switch (data.type) {
      case 'JSX_TOOL_TOGGLE_INSPECTOR':
        this.toggle();
        break;
      case 'JSX_TOOL_ENABLE_INSPECTOR':
        this.enable();
        break;
      case 'JSX_TOOL_DISABLE_INSPECTOR':
        this.disable();
        break;
      case 'JSX_TOOL_APPLY_CSS_PREVIEW':
        this.applyCSSPreview(data.selector, data.css);
        break;
      case 'JSX_TOOL_CLEAR_CSS_PREVIEW':
        this.clearCSSPreview();
        break;
    }
  }

  private createOverlay() {
    this.overlay = document.createElement('div');
    this.overlay.id = 'jsx-tool-inspector-overlay';
    this.overlay.style.cssText = `
      position: fixed;
      pointer-events: none;
      z-index: 999999;
      border: 2px solid #3b82f6;
      background: rgba(59, 130, 246, 0.1);
      transition: all 0.1s ease;
      display: none;
    `;
    document.body.appendChild(this.overlay);
  }

  private toggle() {
    if (this.enabled) {
      this.disable();
    } else {
      this.enable();
    }
  }

  private enable() {
    this.enabled = true;
    document.body.style.cursor = 'crosshair';

    // Add event listeners
    document.addEventListener('mousemove', this.handleMouseMove);
    document.addEventListener('click', this.handleClick, true);

    this.postMessage({
      type: 'JSX_TOOL_INSPECTOR_STATE',
      enabled: true,
    });

    console.log('Inspector enabled');
  }

  private disable() {
    this.enabled = false;
    document.body.style.cursor = '';

    // Remove event listeners
    document.removeEventListener('mousemove', this.handleMouseMove);
    document.removeEventListener('click', this.handleClick, true);

    // Hide overlay
    if (this.overlay) {
      this.overlay.style.display = 'none';
    }

    this.hoveredElement = null;

    this.postMessage({
      type: 'JSX_TOOL_INSPECTOR_STATE',
      enabled: false,
    });

    console.log('Inspector disabled');
  }

  private handleMouseMove = (e: MouseEvent) => {
    if (!this.enabled) return;

    const element = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement;
    if (!element || element === this.hoveredElement) return;

    this.hoveredElement = element;
    this.updateOverlay(element);

    const component = this.getComponentInfo(element);
    this.postMessage({
      type: 'JSX_TOOL_ELEMENT_HOVERED',
      component,
    });
  };

  private handleClick = (e: MouseEvent) => {
    if (!this.enabled) return;

    e.preventDefault();
    e.stopPropagation();

    const element = e.target as HTMLElement;
    this.selectedElement = element;

    const component = this.getComponentInfo(element);
    this.postMessage({
      type: 'JSX_TOOL_ELEMENT_SELECTED',
      component,
    });

    this.disable();
  };

  private updateOverlay(element: HTMLElement) {
    if (!this.overlay) return;

    const rect = element.getBoundingClientRect();
    this.overlay.style.display = 'block';
    this.overlay.style.left = `${rect.left}px`;
    this.overlay.style.top = `${rect.top}px`;
    this.overlay.style.width = `${rect.width}px`;
    this.overlay.style.height = `${rect.height}px`;
  }

  private getComponentInfo(element: HTMLElement): ComponentInfo | null {
    // Try to find React Fiber node
    const fiber = this.getReactFiber(element);
    if (!fiber) {
      console.warn('No React Fiber found for element');
      return null;
    }

    // Extract component info from fiber
    const componentName = this.getComponentName(fiber);
    const filePath = this.getComponentFilePath(fiber);

    return {
      name: componentName,
      filePath: filePath || 'unknown',
      code: '', // Will be fetched from dev server
      fiber: this.serializeFiber(fiber),
    };
  }

  private getReactFiber(element: HTMLElement): any {
    // React Fiber is stored in one of these properties
    const key = Object.keys(element).find(
      (key) =>
        key.startsWith('__reactFiber') ||
        key.startsWith('__reactInternalInstance')
    );

    return key ? (element as any)[key] : null;
  }

  private getComponentName(fiber: any): string {
    let current = fiber;

    // Walk up the fiber tree to find a named component
    while (current) {
      if (current.type && typeof current.type !== 'string') {
        const name =
          current.type.displayName ||
          current.type.name ||
          current.type._componentName;
        if (name) return name;
      }

      current = current.return;
    }

    return 'Unknown';
  }

  private getComponentFilePath(fiber: any): string | null {
    // Try to extract file path from fiber (this is tricky and may not always work)
    let current = fiber;

    while (current) {
      if (current._debugSource) {
        return current._debugSource.fileName;
      }

      if (current.type && current.type.__source) {
        return current.type.__source.fileName;
      }

      current = current.return;
    }

    return null;
  }

  private serializeFiber(fiber: any): any {
    // Create a serializable version of the fiber (remove circular refs)
    return {
      elementType: typeof fiber.elementType,
      type: typeof fiber.type,
      key: fiber.key,
      props: fiber.memoizedProps,
    };
  }

  private applyCSSPreview(selector: string, css: string) {
    // Remove existing preview styles
    this.clearCSSPreview();

    // Create new style element
    const style = document.createElement('style');
    style.id = 'jsx-tool-css-preview';
    style.textContent = `${selector} { ${css} }`;
    document.head.appendChild(style);
  }

  private clearCSSPreview() {
    const existing = document.getElementById('jsx-tool-css-preview');
    if (existing) {
      existing.remove();
    }
  }

  private postMessage(message: any) {
    window.postMessage(message, '*');
  }
}

// Initialize inspector
new ReactInspector();
