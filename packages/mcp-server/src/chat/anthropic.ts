// packages/mcp-server/src/chat/anthropic.ts
import Anthropic from '@anthropic-ai/sdk';
import type { LLMAdapter, ChatMessage, ToolDefinition, LLMResponse } from './adapter.js';

export class AnthropicAdapter implements LLMAdapter {
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async complete({ system, messages, tools }: {
    system: string;
    messages: ChatMessage[];
    tools: ToolDefinition[];
  }): Promise<LLMResponse> {
    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      system,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      tools: tools.map(t => ({
        name: t.name,
        description: t.description,
        input_schema: t.parameters,
      })),
    });

    const textBlocks = response.content
      .filter(b => b.type === 'text')
      .map(b => (b as { type: 'text'; text: string }).text)
      .join('');

    const tool_calls = response.content
      .filter(b => b.type === 'tool_use')
      .map(b => {
        const block = b as { type: 'tool_use'; id: string; name: string; input: unknown };
        return { id: block.id, name: block.name, args: block.input };
      });

    const stop_reason = response.stop_reason === 'tool_use' ? 'tool_use'
      : response.stop_reason === 'max_tokens' ? 'max_tokens'
      : 'end_turn';

    return { text: textBlocks, tool_calls, stop_reason };
  }
}
