# JSX Tool AI SDK Extension

An open-source alternative to the JSX Tool Chrome extension that integrates with the AI SDK, allowing you to use any LLM provider for React component editing.

## Overview

This project provides a Chrome extension and AI backend service that work together with the JSX Tool dev server to enable AI-powered React component editing in your browser.

### Architecture

```
┌─────────────────────┐     ┌──────────────────────┐     ┌─────────────────────┐
│  Chrome Extension   │────▶│   AI Backend Service │────▶│   AI SDK Providers  │
│   (User Interface)  │◀────│  (LLM Integration)   │◀────│ (Claude, OpenAI...)│
└─────────────────────┘     └──────────────────────┘     └─────────────────────┘
         │
         │ WebSocket
         ▼
┌─────────────────────┐
│ JSX Tool Dev Server │
│ (File System Ops)   │
└─────────────────────┘
```

## Features

### ✨ Core Capabilities

- **Element Inspector** - Visually select and inspect React components on any page
- **Editing Mode** - Use AI to generate code diffs that modify your React source code
- **Preview Mode** - Use AI to generate CSS changes and preview them before applying
- **CSS Editor** - Live CSS editing with autocomplete, validation, and visual feedback
- **Component Navigator** - Search and navigate through your component tree
- **Multi-Model Support** - Switch between different AI providers and models

### 🤖 AI SDK Integration

Unlike the proprietary JSX Tool extension, this version uses the [AI SDK](https://ai-sdk.dev) which provides:

- **Provider Flexibility** - Use any LLM provider (Claude, OpenAI, Google, xAI, etc.)
- **No Vendor Lock-in** - Switch providers without changing code
- **Cost Control** - Use your own API keys or subscriptions
- **Extensibility** - Add custom providers easily

### 🎯 Supported AI Providers

#### Primary Provider (Recommended)
- **Claude Code** - Uses your Claude Pro/Max subscription via Claude Code CLI

#### Additional Providers
- **Anthropic** - Direct API access to Claude models
- **OpenAI** - GPT-4, GPT-4 Turbo, GPT-3.5
- **Google** - Gemini Pro, Gemini Ultra
- **xAI** - Grok models
- **Mistral** - Mistral models
- **Custom** - Add your own provider implementations

## Quick Start

### Prerequisites

- Node.js 18+ installed
- Chrome browser
- JSX Tool dev server running in your React project

### 1. Install the AI Backend Service

```bash
cd jsx-tool-ai-extension/ai-backend
npm install
npm run build
```

### 2. Configure AI Provider

Create a `.env` file in the `ai-backend` directory:

```bash
# For Claude Code (uses your Claude Pro/Max subscription)
PROVIDER=claude-code

# For Anthropic API
# PROVIDER=anthropic
# ANTHROPIC_API_KEY=your_api_key_here

# For OpenAI API
# PROVIDER=openai
# OPENAI_API_KEY=your_api_key_here

# Backend configuration
PORT=3001
WS_PORT=3002
```

### 3. Start the AI Backend

```bash
npm start
```

### 4. Install the Chrome Extension

1. Open Chrome and navigate to `chrome://extensions`
2. Enable "Developer mode" in the top right
3. Click "Load unpacked"
4. Select the `jsx-tool-ai-extension/chrome-extension` directory
5. The extension icon should appear in your toolbar

### 5. Connect to Your React App

1. Start your JSX Tool dev server in your React project
2. Open your React app in Chrome
3. Click the extension icon to open the side panel
4. The extension will automatically connect to both servers

## Usage

### Editing Mode

1. Click the element inspector button or press `Cmd/Ctrl + I`
2. Click on any React component in your page
3. Type your prompt (e.g., "Add a loading spinner when data is fetching")
4. Select your preferred AI model
5. Review the generated code diff
6. Click "Apply" to write changes to your source code

### Preview Mode

1. Select a component with the inspector
2. Switch to "Preview" mode
3. Type your styling prompt (e.g., "Make the button larger with rounded corners")
4. Review the CSS changes in the diff viewer
5. Click "Apply" to see changes in the browser
6. Use the CSS editor to fine-tune
7. Click "Save" to commit changes to your codebase

### CSS Editor

- Edit CSS properties directly with autocomplete
- Use keyboard shortcuts for value adjustments:
  - Arrow keys: ±1
  - Alt + Arrow: ±0.1
  - Cmd/Ctrl + Arrow: ±100
- Visual color picker for color values
- Support for pseudo-classes, media queries, and theme variants

## Configuration

### AI Backend Settings

Edit `ai-backend/src/config.ts` to configure:

- Default AI provider
- Model preferences (fast vs. thinking models)
- Rate limiting
- Prompt templates
- Custom system prompts

### Extension Settings

Click the extension icon and go to Settings to configure:

- Default AI model
- Keyboard shortcuts
- Auto-save behavior
- Theme preferences
- Connection settings

## Development

### AI Backend Development

```bash
cd ai-backend
npm run dev        # Start with hot reload
npm run test       # Run tests
npm run lint       # Lint code
```

### Chrome Extension Development

```bash
cd chrome-extension
npm install
npm run dev        # Build with watch mode
npm run build      # Production build
```

## Project Structure

```
jsx-tool-ai-extension/
├── ai-backend/                 # AI Backend Service
│   ├── src/
│   │   ├── server.ts          # Main server
│   │   ├── ai-service.ts      # AI SDK integration
│   │   ├── websocket.ts       # WebSocket handler
│   │   ├── config.ts          # Configuration
│   │   └── providers/         # AI provider configs
│   ├── package.json
│   └── tsconfig.json
│
├── chrome-extension/           # Chrome Extension
│   ├── manifest.json          # Extension manifest
│   ├── src/
│   │   ├── background/        # Background service worker
│   │   ├── content/           # Content scripts
│   │   ├── sidepanel/         # Side panel UI
│   │   ├── popup/             # Popup UI
│   │   └── shared/            # Shared utilities
│   ├── public/                # Static assets
│   └── package.json
│
└── README.md                   # This file
```

## Differences from Official JSX Tool Extension

| Feature | Official Extension | This Extension |
|---------|-------------------|----------------|
| **LLM Backend** | Proprietary, paid | AI SDK, open-source |
| **AI Providers** | Fixed set of models | Any AI SDK provider |
| **Cost** | Subscription required | Use your own API keys |
| **Customization** | Limited | Fully customizable |
| **Source Code** | Closed source | Open source |
| **Model Selection** | Pre-configured | Add any provider/model |

## Troubleshooting

### Extension Can't Connect

1. Verify the AI backend is running (`http://localhost:3001`)
2. Check the JSX Tool dev server is running
3. Open browser console for error messages
4. Ensure WebSocket ports are not blocked by firewall

### AI Requests Failing

1. Check your API key is configured correctly in `.env`
2. Verify you have credits/quota for your AI provider
3. Check the AI backend logs for errors
4. Ensure the provider is properly installed

### File Changes Not Applying

1. Verify the JSX Tool dev server is connected
2. Check file permissions in your project
3. Ensure the dev server has access to the file system
4. Review WebSocket connection status in extension

## Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues.

## License

MIT License - see LICENSE file for details

## Credits

- Built on top of [JSX Tool](https://jsxtool.com) dev server
- Powered by [AI SDK](https://ai-sdk.dev) by Vercel
- Inspired by the official JSX Tool Chrome extension

## Support

- GitHub Issues: [Report bugs or request features](https://github.com/your-repo/issues)
- Documentation: See individual component READMEs
- Community: Join our Discord (coming soon)
