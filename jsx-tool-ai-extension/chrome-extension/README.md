# JSX Tool AI SDK Extension - Chrome Extension

The Chrome extension component of the JSX Tool AI SDK Extension.

## Overview

This Chrome extension provides the user interface and browser integration for AI-powered React component editing. It works in conjunction with the AI Backend Service and JSX Tool Dev Server.

## Features

### Element Inspector
- Visual component selection with overlay highlighting
- Keyboard shortcut support (Cmd/Ctrl + I)
- Hover preview with component info
- React Fiber integration for component detection

### Editing Mode
- AI-powered code generation for React components
- Real-time diff viewer for code changes
- Direct file modification via dev server
- Explanation of changes

### Preview Mode
- AI-powered CSS generation
- Live CSS preview without modifying source code
- CSS editor for fine-tuning
- Save changes back to source when ready

### Connection Management
- WebSocket connections to both AI Backend and Dev Server
- Auto-reconnect functionality
- Connection status indicators
- Error handling and reporting

## Installation

### Development Installation

1. Install dependencies:
```bash
npm install
```

2. Build the extension:
```bash
npm run build
```

3. Load in Chrome:
   - Open Chrome and go to `chrome://extensions`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `dist` folder

### Development Mode (with hot reload)

```bash
npm run dev
```

This will watch for file changes and rebuild automatically. You'll need to manually reload the extension in Chrome after each rebuild.

## Project Structure

```
chrome-extension/
├── manifest.json              # Extension manifest (Manifest V3)
├── src/
│   ├── background/           # Background service worker
│   │   └── service-worker.ts
│   ├── content/              # Content scripts
│   │   └── content-script.ts
│   ├── injected/             # Page-injected scripts
│   │   ├── inspector.ts
│   │   └── highlighter.css
│   ├── sidepanel/            # Side panel UI (React)
│   │   ├── index.tsx
│   │   ├── App.tsx
│   │   ├── store.ts
│   │   ├── styles.css
│   │   └── components/
│   └── shared/               # Shared utilities
│       ├── types.ts
│       └── storage.ts
├── icons/                    # Extension icons
├── webpack.config.js
├── tsconfig.json
└── package.json
```

## Architecture

### Background Service Worker
- Manages extension lifecycle
- Handles keyboard shortcuts
- Routes messages between content script and side panel
- Maintains connection status

### Content Script
- Injected into web pages
- Bridges between page context and extension
- Relays messages from inspector to side panel

### Injected Inspector
- Runs in page context (has access to React internals)
- Detects React Fiber nodes
- Handles element selection and highlighting
- Applies CSS previews

### Side Panel
- Main UI built with React
- Component selection interface
- Prompt input and response display
- Settings and configuration

## Message Flow

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Side Panel    │────▶│   Background    │────▶│ Content Script  │
│   (React UI)    │◀────│ Service Worker  │◀────│                 │
└─────────────────┘     └─────────────────┘     └────────┬────────┘
                                                          │
                                                          ▼
                                                  ┌─────────────────┐
                                                  │    Injected     │
                                                  │    Inspector    │
                                                  │  (Page Context) │
                                                  └─────────────────┘
```

## WebSocket Connections

The extension maintains two WebSocket connections:

1. **AI Backend WebSocket**
   - URL: Configured in settings (default: `ws://localhost:3001/ws`)
   - Purpose: Send prompts and receive AI-generated responses
   - Protocol: See AI Backend documentation

2. **Dev Server WebSocket** (via existing JSX Tool)
   - URL: Automatically detected from page
   - Purpose: Read/write files in the project
   - Protocol: See JSX Tool dev server documentation

## Keyboard Shortcuts

- `Cmd/Ctrl + I` - Toggle element inspector
- `Shift + Shift` - Open side panel and focus search (coming soon)
- `Escape` - Disable inspector when active

## Storage

The extension uses Chrome's sync storage for settings:

```typescript
{
  settings: {
    aiBackendUrl: string;          // AI Backend WebSocket URL
    devServerUrl: string;          // Dev Server WebSocket URL
    defaultModel?: string;         // Default AI model
    defaultSpeed: 'fast' | 'thinking';
    useThinkingForPreview: boolean;
    defaultSavePrompt: string;
    autoConnect: boolean;
  }
}
```

## Development

### Building

```bash
# Development build (with source maps)
npm run dev

# Production build (minified)
npm run build
```

### Linting

```bash
npm run lint
npm run lint:fix
```

### Testing

```bash
npm test
```

## Extension Icons

The extension requires icons in the following sizes:
- 16x16 - Toolbar icon
- 32x32 - Toolbar icon @2x
- 48x48 - Extension management
- 128x128 - Chrome Web Store

Place PNG files in the `icons/` directory with names:
- `icon16.png`
- `icon32.png`
- `icon48.png`
- `icon128.png`

## Permissions

The extension requires the following permissions:

- `activeTab` - Access to currently active tab
- `storage` - Store settings and preferences
- `scripting` - Inject content scripts
- `sidePanel` - Display side panel UI

Host permissions:
- `http://localhost/*` - For development
- `http://127.0.0.1/*` - For development

## Troubleshooting

### Extension Not Loading

1. Make sure you've run `npm run build`
2. Check Chrome console for errors
3. Verify all required files are in the `dist` folder

### Inspector Not Working

1. Ensure the page has React installed
2. Check that React DevTools can detect React
3. Verify content script is injected (check browser console)

### WebSocket Connection Fails

1. Verify AI Backend is running (`http://localhost:3001`)
2. Check JSX Tool dev server is running
3. Look for CORS or WebSocket errors in console
4. Ensure firewall isn't blocking connections

### Side Panel Not Opening

1. Check that the extension is enabled
2. Try reloading the extension
3. Check background service worker console for errors

## Browser Compatibility

- Chrome 116+ (Manifest V3 with Side Panel API)
- Edge 116+ (Chromium-based)

## Security Considerations

- Extension only works with `localhost` and `127.0.0.1` by default
- All WebSocket connections are unencrypted (development only)
- For production use, implement HTTPS/WSS connections
- API keys are never stored in the extension (handled by AI Backend)

## Contributing

When contributing:

1. Follow TypeScript best practices
2. Use React hooks and functional components
3. Keep components small and focused
4. Add comments for complex logic
5. Update documentation when adding features

## License

MIT
