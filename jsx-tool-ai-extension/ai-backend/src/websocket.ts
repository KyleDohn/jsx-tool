import { FastifyInstance } from 'fastify';
import { SocketStream } from '@fastify/websocket';
import { AIService } from './ai-service';
import type { WSMessage, WSResponse, PromptRequest } from './types';
import { PromptRequestSchema } from './types';

export class WebSocketHandler {
  private aiService: AIService;
  private clients: Set<SocketStream> = new Set();

  constructor(aiService: AIService) {
    this.aiService = aiService;
  }

  async handleConnection(connection: SocketStream): Promise<void> {
    const { socket } = connection;
    this.clients.add(connection);

    console.log('WebSocket client connected. Total clients:', this.clients.size);

    // Send initial config
    this.sendConfig(socket);

    socket.on('message', async (data: Buffer) => {
      try {
        const message: WSMessage = JSON.parse(data.toString());
        await this.handleMessage(message, socket);
      } catch (error) {
        console.error('Error handling WebSocket message:', error);
        this.sendError(socket, 'Invalid message format');
      }
    });

    socket.on('close', () => {
      this.clients.delete(connection);
      console.log('WebSocket client disconnected. Total clients:', this.clients.size);
    });

    socket.on('error', (error) => {
      console.error('WebSocket error:', error);
      this.clients.delete(connection);
    });
  }

  private async handleMessage(message: WSMessage, socket: any): Promise<void> {
    switch (message.type) {
      case 'ping':
        this.sendResponse(socket, { type: 'pong' });
        break;

      case 'config':
        this.sendConfig(socket);
        break;

      case 'prompt':
        await this.handlePromptRequest(message, socket);
        break;

      default:
        this.sendError(socket, 'Unknown message type');
    }
  }

  private async handlePromptRequest(
    message: { type: 'prompt', data: PromptRequest, messageId: string },
    socket: any
  ): Promise<void> {
    try {
      // Validate request
      const validatedRequest = PromptRequestSchema.parse(message.data);

      // Generate response based on mode
      let response;
      if (validatedRequest.mode === 'edit') {
        response = await this.aiService.generateEdit(validatedRequest);
      } else {
        response = await this.aiService.generatePreview(validatedRequest);
      }

      // Send response
      this.sendResponse(socket, {
        type: 'response',
        data: response,
        messageId: message.messageId,
      });
    } catch (error) {
      console.error('Error processing prompt request:', error);
      this.sendError(
        socket,
        error instanceof Error ? error.message : 'Failed to process request',
        message.messageId
      );
    }
  }

  private sendConfig(socket: any): void {
    this.sendResponse(socket, {
      type: 'config',
      data: {
        models: this.aiService.getAvailableModels(),
        provider: this.aiService.getProviderName(),
      },
    });
  }

  private sendResponse(socket: any, response: WSResponse): void {
    socket.send(JSON.stringify(response));
  }

  private sendError(socket: any, error: string, messageId?: string): void {
    this.sendResponse(socket, {
      type: 'error',
      error,
      messageId,
    });
  }

  broadcast(message: WSResponse): void {
    const data = JSON.stringify(message);
    this.clients.forEach(client => {
      if (client.socket.readyState === 1) { // OPEN
        client.socket.send(data);
      }
    });
  }

  getClientCount(): number {
    return this.clients.size;
  }
}
