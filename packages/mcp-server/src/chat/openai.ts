// packages/mcp-server/src/chat/openai.ts
import OpenAI from 'openai';
import type { LLMAdapter, ChatMessage, ToolDefinition, LLMResponse, ToolCall } from './adapter.js';

export class OpenAIAdapter implements LLMAdapter {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async complete({ system, messages, tools }: {
    system: string;
    messages: ChatMessage[];
    tools: ToolDefinition[];
  }): Promise<LLMResponse> {
    const response = await this.client.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: system },
        ...messages.map(m => ({ role: m.role, content: m.content })),
      ],
      tools: tools.map(t => ({
        type: 'function' as const,
        function: {
          name: t.name,
          description: t.description,
          parameters: t.parameters,
        },
      })),
      tool_choice: 'auto',
    });

    const choice = response.choices[0];
    const text = choice.message.content ?? '';
    const tool_calls: ToolCall[] = (choice.message.tool_calls ?? [])
      .filter(tc => tc.type === 'function')
      .map(tc => {
        const ftc = tc as { id: string; type: 'function'; function: { name: string; arguments: string } };
        return { id: ftc.id, name: ftc.function.name, args: JSON.parse(ftc.function.arguments) };
      });

    const stop_reason = choice.finish_reason === 'tool_calls' ? 'tool_use'
      : choice.finish_reason === 'length' ? 'max_tokens'
      : 'end_turn';

    return { text, tool_calls, stop_reason };
  }
}
