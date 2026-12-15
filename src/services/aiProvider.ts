/**
 * Modular AI Provider Adapter layer.
 * Keeps external AI integrations decoupled from UI components so server-side
 * endpoints (e.g. /api/* backed by Gemini or external APIs) can be plugged in
 * later without exposing API keys in frontend code or modifying UI code.
 */

export interface AIExecutionRequest {
  utilityId: string;
  input: Record<string, unknown>;
}

export interface AIExecutionResponse {
  mode: 'client-utility' | 'remote-api';
  output: string;
  metrics?: Record<string, string | number>;
}

export interface AIProviderAdapter {
  readonly id: string;
  readonly label: string;
  readonly requiresBackend: boolean;
  isConfigured(): boolean;
  execute(request: AIExecutionRequest): Promise<AIExecutionResponse>;
}

class ClientUtilityAdapter implements AIProviderAdapter {
  readonly id = 'client-deterministic';
  readonly label = 'Local Client Utility';
  readonly requiresBackend = false;

  isConfigured(): boolean {
    return true;
  }

  async execute(request: AIExecutionRequest): Promise<AIExecutionResponse> {
    return {
      mode: 'client-utility',
      output: JSON.stringify(request.input),
    };
  }
}

class RemoteBackendAdapter implements AIProviderAdapter {
  readonly id = 'remote-api-proxy';
  readonly label = 'Server Proxy AI Provider';
  readonly requiresBackend = true;

  constructor(private readonly endpoint: string = '/api/ai/execute') {}

  isConfigured(): boolean {
    return false;
  }

  async execute(request: AIExecutionRequest): Promise<AIExecutionResponse> {
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    if (!response.ok) {
      throw new Error(`Provider endpoint unavailable (${response.status})`);
    }
    return (await response.json()) as AIExecutionResponse;
  }
}

export const aiProviderRegistry = {
  local: new ClientUtilityAdapter(),
  remote: new RemoteBackendAdapter(),
};
