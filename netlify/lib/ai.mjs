import OpenAI from 'openai';

export const MODEL = 'gpt-5.4';

let client;
export function ai() {
  // Netlify AI Gateway 在运行时注入凭据；密钥只存在于服务器端
  client ??= new OpenAI();
  return client;
}

export async function jsonChat({ messages, schema, name, maxTokens = 1500 }) {
  const res = await ai().chat.completions.create({
    model: MODEL,
    messages,
    reasoning_effort: 'low',
    max_completion_tokens: maxTokens,
    response_format: { type: 'json_schema', json_schema: { name, strict: true, schema } },
  });
  const text = res.choices?.[0]?.message?.content;
  if (!text) throw new Error('empty response');
  return JSON.parse(text);
}

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

export async function readBody(req) {
  if (req.method !== 'POST') return null;
  try {
    return await req.json();
  } catch {
    return null;
  }
}
