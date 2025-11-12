# JSX Tool AI SDK Extension - Complete Setup Guide

This guide will walk you through setting up the complete JSX Tool AI SDK Extension system.

## Prerequisites

Before you begin, make sure you have:

- **Node.js 18+** installed
- **npm** or **pnpm** package manager
- **Chrome** browser (version 116+)
- **A React project** with JSX Tool dev server running
- **Claude Code CLI** (for Claude Code provider) OR API keys for your preferred LLM provider

## System Overview

The complete system consists of three components:

```
┌─────────────────────┐
│  Chrome Extension   │  ← User Interface
│   (Browser)         │
└──────────┬──────────┘
           │
     ┌─────┴─────┐
     │           │
┌────▼────┐  ┌──▼───────────┐
│AI Backend│  │ JSX Tool Dev │
│ Service  │  │   Server     │
└──────────┘  └──────────────┘
     │              │
     │              │
┌────▼──────┐  ┌───▼──────┐
│ AI SDK    │  │ Your     │
│ Providers │  │ Project  │
└───────────┘  └──────────┘
```

## Quick Start (Recommended: Claude Code Provider)

The fastest way to get started is using the Claude Code provider with your existing Claude Pro/Max subscription.

### Step 1: Install Claude Code CLI

```bash
npm install -g claude-code
```

### Step 2: Authenticate with Claude

```bash
claude login
```

This will open a browser window for authentication. Follow the prompts to log in with your Anthropic account.

### Step 3: Install and Start AI Backend

```bash
cd jsx-tool-ai-extension/ai-backend
npm install

# Create .env file
cat > .env << EOF
PROVIDER=claude-code
PORT=3001
HOST=localhost
NODE_ENV=development
EOF

# Start the backend
npm run dev
```

You should see:
```
🚀 JSX Tool AI Backend Started!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📡 HTTP Server: http://localhost:3001
🔌 WebSocket: ws://localhost:3001/ws
🤖 Provider: claude-code
🎯 Models: sonnet, opus
🌍 Environment: development
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Ready to accept connections from JSX Tool extension!
```

### Step 4: Install Chrome Extension

```bash
cd ../chrome-extension
npm install
npm run build
```

Then:
1. Open Chrome and go to `chrome://extensions`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `chrome-extension/dist` folder
5. You should see "JSX Tool AI SDK Extension" installed

### Step 5: Start Your React Project with JSX Tool Dev Server

In your React project directory:

```bash
# If using Vite
npm run dev

# If using the standalone dev server
npx @jsx-tool/jsx-tool start
```

### Step 6: Test the Extension

1. Open your React app in Chrome (e.g., `http://localhost:5173`)
2. Click the JSX Tool AI extension icon in the toolbar
3. The side panel should open and show "Connected" status for both services
4. Click "Select Component (Cmd+I)"
5. Click any React component on your page
6. Type a prompt like "Add a loading spinner"
7. Click "Generate"
8. Review the diff and click "Apply Changes"

**Congratulations!** You've successfully set up the JSX Tool AI SDK Extension! 🎉

## Alternative Providers

### Using Anthropic API Directly

If you prefer to use Anthropic's API directly instead of Claude Code:

1. Get an API key from https://console.anthropic.com
2. Configure the AI Backend:

```bash
cd jsx-tool-ai-extension/ai-backend

# Create .env file
cat > .env << EOF
PROVIDER=anthropic
ANTHROPIC_API_KEY=your_api_key_here
PORT=3001
HOST=localhost
EOF

npm run dev
```

### Using OpenAI API

1. Get an API key from https://platform.openai.com
2. Configure the AI Backend:

```bash
cat > .env << EOF
PROVIDER=openai
OPENAI_API_KEY=your_api_key_here
PORT=3001
HOST=localhost
EOF

npm run dev
```

### Using Google AI

1. Get an API key from https://makersuite.google.com/app/apikey
2. Configure the AI Backend:

```bash
cat > .env << EOF
PROVIDER=google
GOOGLE_API_KEY=your_api_key_here
PORT=3001
HOST=localhost
EOF

npm run dev
```

## Detailed Component Setup

### AI Backend Service

#### Installation

```bash
cd jsx-tool-ai-extension/ai-backend
npm install
```

#### Configuration

Create a `.env` file (copy from `.env.example`):

```bash
cp .env.example .env
```

Edit `.env` to configure your provider and settings:

```bash
# Required
PROVIDER=claude-code  # or: anthropic, openai, google

# Optional (provider-specific)
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
GOOGLE_API_KEY=...

# Server settings (optional)
PORT=3001
HOST=localhost
NODE_ENV=development
DEBUG=false
```

#### Running

**Development (with hot reload):**
```bash
npm run dev
```

**Production:**
```bash
npm run build
npm start
```

#### Testing

```bash
# Health check
curl http://localhost:3001/health

# Get available models
curl http://localhost:3001/api/models
```

### Chrome Extension

#### Installation

```bash
cd jsx-tool-ai-extension/chrome-extension
npm install
```

#### Building

**Development (with watch mode):**
```bash
npm run dev
```

**Production:**
```bash
npm run build
```

#### Loading in Chrome

1. Navigate to `chrome://extensions`
2. Enable "Developer mode" (top right toggle)
3. Click "Load unpacked"
4. Select the `dist` directory inside `chrome-extension`
5. The extension should appear in your toolbar

#### Reload After Changes

During development, after making changes:
1. Run `npm run build` (or it will auto-build if you're running `npm run dev`)
2. Go to `chrome://extensions`
3. Click the refresh icon on the JSX Tool AI extension card

### JSX Tool Dev Server

The dev server should already be set up in your React project. If not:

**For Vite projects:**

```bash
npm install @jsx-tool/jsx-tool

# Add to vite.config.ts:
import { jsxToolDevServer } from "@jsx-tool/jsx-tool/vite";

export default defineConfig({
  plugins: [
    react(),
    jsxToolDevServer(),
  ],
});
```

**For non-Vite projects:**

```bash
npx @jsx-tool/jsx-tool init
npx @jsx-tool/jsx-tool start
```

## Usage Examples

### Example 1: Adding a Feature

1. Select a component (Cmd+I, then click)
2. Switch to "Edit Mode"
3. Enter prompt: "Add a loading state with a spinner when the button is clicked"
4. Click "Generate"
5. Review the generated code diff
6. Click "Apply Changes"
7. The code is written to your source file

### Example 2: Styling Changes

1. Select a component
2. Switch to "Preview Mode"
3. Enter prompt: "Make the button larger with a blue gradient background"
4. Click "Generate"
5. Review the CSS diff
6. Click "Preview Changes" to see it live
7. Fine-tune in the CSS editor if needed
8. Click "Save" to write changes to source

### Example 3: Using Different Models

1. Select a component and mode
2. Choose a model from the dropdown:
   - Fast models (sonnet, gpt-4-turbo) - Quick iterations
   - Thinking models (opus, gpt-4o) - Complex changes
3. Enter your prompt
4. Generate and apply

## Configuration

### Extension Settings

Click the settings icon in the extension header to configure:

- **AI Backend URL** - WebSocket URL for AI backend (default: `ws://localhost:3001/ws`)
- **Default Model** - Your preferred AI model
- **Default Speed** - Fast or thinking models
- **Use Thinking for Preview** - Use slower model for CSS generation
- **Auto Connect** - Automatically connect on startup

### Project-Specific Rules

Create `.jsxtool/rules.md` in your project to add custom prompting rules:

```markdown
# Project Rules

- Always use TypeScript
- Follow Tailwind CSS for styling
- Prefer functional components with hooks
- Add prop types for all components
```

These rules are automatically included in every prompt sent to the AI.

## Troubleshooting

### AI Backend Won't Start

**Error: "Failed to initialize AI provider"**
- Check your `.env` file is configured correctly
- Verify your API key is valid
- For Claude Code, ensure you've run `claude login`

**Error: "Port already in use"**
- Another service is using port 3001
- Change the `PORT` in your `.env` file
- Update the extension settings to match the new port

### Extension Won't Load

**Error: "Manifest file is missing or unreadable"**
- Make sure you've run `npm run build`
- Check that `dist/manifest.json` exists
- Try deleting `dist` and rebuilding

**Extension loads but side panel is blank**
- Check browser console for errors (F12)
- Verify all files in `dist` directory exist
- Try clearing browser cache and reloading

### Inspector Not Working

**Can't select components**
- Ensure React is installed and running
- Check that React DevTools detects React
- Try refreshing the page
- Check browser console for JavaScript errors

**Selected wrong component**
- The inspector selects the innermost component
- Try clicking at the edge of the component
- Use Cmd+↑/↓ (coming soon) to navigate the component tree

### WebSocket Connection Fails

**AI Backend shows "Disconnected"**
- Check AI backend is running: `curl http://localhost:3001/health`
- Verify no firewall is blocking port 3001
- Check WebSocket URL in extension settings
- Look for CORS errors in browser console

**Dev Server shows "Disconnected"**
- Verify JSX Tool dev server is running
- Check the WebSocket port (default: 12021)
- Ensure your React app includes the JSX Tool client script

### AI Requests Failing

**Error: "Invalid API key"**
- Verify your API key in `.env`
- Check you have credits/quota remaining
- For Claude Code, try re-authenticating: `claude logout && claude login`

**Error: "Rate limit exceeded"**
- You've hit your provider's rate limit
- Wait a few minutes and try again
- Consider upgrading your plan or switching providers

**Generated code is incorrect**
- Try using a thinking model instead of fast model
- Provide more context in your prompt
- Add project-specific rules in `.jsxtool/rules.md`
- Select related components to provide more context

### Changes Not Applying

**Apply button does nothing**
- Check browser console for errors
- Verify dev server connection
- Ensure file permissions allow writing
- Check the file path is correct

**Changes apply but don't appear**
- Your dev server might not have hot reload
- Try manually refreshing the page
- Check if the file was actually modified
- Verify your bundler is watching for file changes

## Advanced Usage

### Custom Provider

You can add custom AI providers by modifying `ai-backend/src/ai-service.ts`:

```typescript
case 'custom':
  const custom = createCustomProvider({
    apiKey: config.customApiKey
  });
  this.models.set('custom-model', custom('model-name'));
  break;
```

### Monorepo Setup

For monorepos:

1. Install `@jsx-tool/jsx-tool` in your app package (not root)
2. Configure additional directories in the dev server
3. Use project-specific rules to ensure consistency

### Multiple Projects

You can run multiple AI backends on different ports for different projects:

```bash
# Project 1
PORT=3001 npm start

# Project 2
PORT=3002 npm start
```

Then configure the extension to connect to the appropriate port for each project.

## Performance Tips

1. **Use fast models for iterations** - Switch to thinking models only for complex changes
2. **Provide specific prompts** - More specific prompts = better results
3. **Select minimal components** - Don't include unnecessary context
4. **Use preview mode first** - Test styling changes before editing source
5. **Keep the dev server running** - Avoid reconnection overhead

## Security Considerations

⚠️ **This extension is designed for LOCAL DEVELOPMENT ONLY**

- Never expose the AI backend to the internet
- Don't commit API keys to version control
- Use environment variables for sensitive data
- Only use on `localhost` or `127.0.0.1`
- Review all AI-generated code before applying

## Getting Help

- **Documentation**: See individual component READMEs
- **Issues**: Report bugs on GitHub
- **Questions**: Check existing GitHub discussions
- **Community**: Join our Discord (coming soon)

## Next Steps

Now that you have the extension set up:

1. Try the [Usage Examples](#usage-examples) above
2. Explore different AI models and providers
3. Create project-specific rules for better results
4. Customize the extension settings to your workflow
5. Share feedback and contribute improvements!

Happy coding! 🚀
