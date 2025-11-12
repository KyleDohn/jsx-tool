import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import { config } from './config';
import { AIService } from './ai-service';
import { WebSocketHandler } from './websocket';

async function startServer() {
  const fastify = Fastify({
    logger: config.debug ? {
      level: 'debug',
      transport: {
        target: 'pino-pretty',
      },
    } : false,
  });

  // Register plugins
  await fastify.register(cors, {
    origin: true, // Allow all origins in development
    credentials: true,
  });

  await fastify.register(websocket);

  // Initialize services
  const aiService = new AIService();
  const wsHandler = new WebSocketHandler(aiService);

  // Health check endpoint
  fastify.get('/health', async () => {
    return {
      status: 'ok',
      provider: aiService.getProviderName(),
      models: aiService.getAvailableModels(),
      clients: wsHandler.getClientCount(),
    };
  });

  // Models endpoint
  fastify.get('/api/models', async () => {
    return {
      provider: aiService.getProviderName(),
      models: aiService.getAvailableModels(),
    };
  });

  // WebSocket endpoint
  fastify.register(async function (fastify) {
    fastify.get('/ws', { websocket: true }, (connection) => {
      wsHandler.handleConnection(connection);
    });
  });

  // Start server
  try {
    await fastify.listen({
      port: config.port,
      host: config.host,
    });

    console.log('\n🚀 JSX Tool AI Backend Started!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`📡 HTTP Server: http://${config.host}:${config.port}`);
    console.log(`🔌 WebSocket: ws://${config.host}:${config.port}/ws`);
    console.log(`🤖 Provider: ${aiService.getProviderName()}`);
    console.log(`🎯 Models: ${aiService.getAvailableModels().join(', ')}`);
    console.log(`🌍 Environment: ${config.nodeEnv}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('Ready to accept connections from JSX Tool extension!\n');
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nShutting down gracefully...');
  process.exit(0);
});

// Start the server
startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
