# AI Backend Service

The AI Backend Service provides LLM capabilities for the JSX Tool AI SDK Extension using the AI SDK.

## Features

- **Multiple AI Providers** - Support for Claude Code, Anthropic, OpenAI, Google, and more
- **Model Flexibility** - Switch between fast and thinking models
- **WebSocket Communication** - Real-time bidirectional communication with the extension
- **RESTful API** - HTTP endpoints for configuration and health checks
- **Type Safety** - Full TypeScript implementation with Zod validation

## Installation

```bash
npm install
```

## Configuration

Create a `.env` file in the `ai-backend` directory:

```bash
cp .env.example .env
```

Edit `.env` to configure your AI provider:

### Claude Code (Recommended - Uses Your Subscription)

```bash
PROVIDER=claude-code
```

Then authenticate with Claude Code CLI:

```bash
claude login
```

### Anthropic API

```bash
PROVIDER=anthropic
ANTHROPIC_API_KEY=your_api_key_here
```

### OpenAI API

```bash
PROVIDER=openai
OPENAI_API_KEY=your_api_key_here
```

### Google AI

```bash
PROVIDER=google
GOOGLE_API_KEY=your_api_key_here
```

## Usage

### Development Mode (with hot reload)

```bash
npm run dev
```

### Production Mode

```bash
npm run build
npm start
```

## API Endpoints

### Health Check

```
GET /health
```

Returns server status, provider info, available models, and connected clients.

**Response:**
```json
{
  "status": "ok",
  "provider": "claude-code",
  "models": ["sonnet", "opus"],
  "clients": 1
}
```

### Get Models

```
GET /api/models
```

Returns available AI models for the configured provider.

**Response:**
```json
{
  "provider": "claude-code",
  "models": ["sonnet", "opus"]
}
```

### WebSocket

```
WS /ws
```

WebSocket endpoint for real-time communication with the Chrome extension.

## WebSocket Protocol

### Client → Server Messages

#### Prompt Request (Edit Mode)

```json
{
  "type": "prompt",
  "messageId": "unique-id",
  "data": {
    "mode": "edit",
    "prompt": "Add a loading spinner when data is fetching",
    "context": {
      "component": {
        "name": "UserProfile",
        "filePath": "/src/components/UserProfile.tsx",
        "code": "export function UserProfile() { ... }"
      },
      "dependencies": [],
      "styles": {}
    },
    "model": "sonnet",
    "speed": "fast",
    "projectRules": "Use TypeScript and Tailwind CSS"
  }
}
```

#### Prompt Request (Preview Mode)

```json
{
  "type": "prompt",
  "messageId": "unique-id",
  "data": {
    "mode": "preview",
    "prompt": "Make the button larger with rounded corners",
    "context": {
      "component": {
        "name": "Button",
        "filePath": "/src/components/Button.tsx",
        "code": "export function Button() { ... }"
      },
      "styles": {
        "current": ".button { padding: 8px; }",
        "computed": {
          "padding": "8px",
          "background": "#3b82f6"
        }
      }
    },
    "model": "sonnet",
    "speed": "fast"
  }
}
```

#### Ping

```json
{
  "type": "ping"
}
```

#### Get Config

```json
{
  "type": "config"
}
```

### Server → Client Messages

#### Response (Edit Mode)

```json
{
  "type": "response",
  "messageId": "unique-id",
  "data": {
    "success": true,
    "mode": "edit",
    "changes": {
      "type": "code",
      "filePath": "/src/components/UserProfile.tsx",
      "diff": "- export function UserProfile() {\n+ export function UserProfile() {\n+   const [loading, setLoading] = useState(false);",
      "originalCode": "export function UserProfile() { ... }",
      "modifiedCode": "export function UserProfile() { const [loading, setLoading] = useState(false); ... }",
      "explanation": "Added loading state and spinner component"
    },
    "model": "sonnet",
    "tokensUsed": 1234
  }
}
```

#### Response (Preview Mode)

```json
{
  "type": "response",
  "messageId": "unique-id",
  "data": {
    "success": true,
    "mode": "preview",
    "changes": {
      "type": "css",
      "diff": "- padding: 8px;\n+ padding: 12px 24px;\n+ border-radius: 8px;",
      "originalCSS": ".button { padding: 8px; }",
      "modifiedCSS": ".button { padding: 12px 24px; border-radius: 8px; }",
      "selector": ".button",
      "explanation": "Increased padding and added border radius"
    },
    "model": "sonnet",
    "tokensUsed": 456
  }
}
```

#### Config

```json
{
  "type": "config",
  "data": {
    "models": ["sonnet", "opus"],
    "provider": "claude-code"
  }
}
```

#### Error

```json
{
  "type": "error",
  "error": "Invalid request format",
  "messageId": "unique-id"
}
```

#### Pong

```json
{
  "type": "pong"
}
```

## Architecture

```
┌─────────────────────────────────────────────────┐
│              AI Backend Service                 │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌──────────────┐      ┌──────────────────┐   │
│  │  HTTP Server │      │  WebSocket Server│   │
│  │  (Fastify)   │      │   (ws)           │   │
│  └──────┬───────┘      └────────┬─────────┘   │
│         │                       │              │
│         │                       │              │
│         └───────────┬───────────┘              │
│                     │                          │
│              ┌──────▼──────┐                   │
│              │  AI Service │                   │
│              └──────┬──────┘                   │
│                     │                          │
│         ┌───────────┼───────────┐              │
│         │           │           │              │
│    ┌────▼────┐ ┌───▼────┐ ┌───▼────┐          │
│    │Claude   │ │Anthropic│ │OpenAI  │          │
│    │Code SDK │ │AI SDK   │ │AI SDK  │          │
│    └─────────┘ └────────┘ └────────┘          │
│                                                 │
└─────────────────────────────────────────────────┘
```

## Project Structure

```
ai-backend/
├── src/
│   ├── server.ts          # Main server entry point
│   ├── ai-service.ts      # AI SDK integration & prompt handling
│   ├── websocket.ts       # WebSocket connection handler
│   ├── config.ts          # Configuration management
│   └── types.ts           # TypeScript types & Zod schemas
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PROVIDER` | Yes | `claude-code` | AI provider to use |
| `PORT` | No | `3001` | HTTP server port |
| `WS_PORT` | No | `3002` | WebSocket server port (unused if using /ws endpoint) |
| `HOST` | No | `localhost` | Server host |
| `NODE_ENV` | No | `development` | Environment |
| `DEBUG` | No | `false` | Enable debug logging |
| `ANTHROPIC_API_KEY` | Conditional | - | Required for Anthropic provider |
| `OPENAI_API_KEY` | Conditional | - | Required for OpenAI provider |
| `GOOGLE_API_KEY` | Conditional | - | Required for Google provider |

## Supported Models

### Claude Code Provider
- `sonnet` - Claude 3.5 Sonnet (fast, balanced)
- `opus` - Claude 4 Opus (thinking, most capable)

### Anthropic Provider
- `claude-3-5-sonnet-20241022` - Fast model
- `claude-opus-4-20250514` - Thinking model
- `claude-3-5-haiku-20241022` - Ultra fast model

### OpenAI Provider
- `gpt-4-turbo` - Fast model
- `gpt-4o` - Thinking model
- `gpt-3.5-turbo` - Ultra fast model

### Google Provider
- `gemini-1.5-flash` - Fast model
- `gemini-1.5-pro` - Thinking model

## Troubleshooting

### "Failed to initialize AI provider"

- Ensure your `.env` file is configured correctly
- Check that your API key is valid
- For Claude Code, run `claude login` first

### "ANTHROPIC_API_KEY is required"

You're using the Anthropic provider but haven't set the API key. Either:
1. Add `ANTHROPIC_API_KEY` to your `.env` file, or
2. Switch to Claude Code provider: `PROVIDER=claude-code`

### WebSocket connection fails

- Check that no other service is using the configured port
- Verify firewall settings allow WebSocket connections
- Ensure the server is running before connecting the extension

## Development

### Running Tests

```bash
npm test
```

### Linting

```bash
npm run lint
npm run lint:fix
```

### Building

```bash
npm run build
```

## License

MIT
