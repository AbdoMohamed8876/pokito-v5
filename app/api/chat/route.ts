// ============================================================
// POKITO AI — Backend Chat API Route
// app/api/chat/route.ts
//
// MODELS (June 2026 — confirmed active):
//   • gemini-2.5-flash-lite  — Google (free tier, 1500 RPD)
//   • llama-3.3-70b-versatile — Meta via Groq (free, 1000 RPD)
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import Groq from 'groq-sdk'
import type { ModelResponse, ChatApiResponse } from '@/types'

const googleClient = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY ?? '')
const groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY ?? '' })

interface ChatRequestBody {
  prompt: string
  systemPrompt?: string
  temperature?: number
  maxTokens?: number
}

function validateRequest(body: unknown): ChatRequestBody {
  if (!body || typeof body !== 'object') throw new Error('Request body must be a valid JSON object.')
  const b = body as Record<string, unknown>
  if (!b.prompt || typeof b.prompt !== 'string') throw new Error('"prompt" is required.')
  if ((b.prompt as string).trim().length === 0) throw new Error('Prompt cannot be empty.')
  if ((b.prompt as string).length > 10000) throw new Error('Prompt too long (max 10,000 chars).')
  return {
    prompt: (b.prompt as string).trim(),
    systemPrompt: typeof b.systemPrompt === 'string' ? b.systemPrompt : 'You are a helpful, creative, and precise AI assistant. Use markdown for formatting when appropriate.',
    temperature: typeof b.temperature === 'number' ? Math.min(Math.max(b.temperature, 0), 2) : 0.7,
    maxTokens: typeof b.maxTokens === 'number' ? Math.min(Math.max(b.maxTokens, 100), 4096) : 2048,
  }
}

// ── Gemini 2.5 Flash Lite ────────────────────────────────────
// Model: gemini-2.5-flash-lite  (stable, free tier, active June 2026)
async function callGemini(
  prompt: string, systemPrompt: string, temperature: number, maxTokens: number
): Promise<ModelResponse> {
  const startTime = Date.now()
  try {
    if (!process.env.GOOGLE_GEMINI_API_KEY) throw new Error('GOOGLE_GEMINI_API_KEY is not set in Vercel Environment Variables.')

    const model = googleClient.getGenerativeModel({
      model: 'gemini-2.5-flash-lite',
      systemInstruction: systemPrompt,
      generationConfig: { temperature, maxOutputTokens: maxTokens, topP: 0.95 },
    })

    const result = await model.generateContent(prompt)
    const text = result.response.text()
    if (!text || text.trim().length === 0) throw new Error('Gemini returned an empty response.')

    return {
      modelId: 'gemini',
      modelName: 'Gemini 2.5 Flash Lite',
      status: 'success',
      text: text.trim(),
      errorMessage: null,
      latencyMs: Date.now() - startTime,
      tokensUsed: result.response.usageMetadata?.totalTokenCount ?? null,
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown Gemini error.'
    console.error('[Pokito] Gemini error:', message)
    return { modelId: 'gemini', modelName: 'Gemini 2.5 Flash Lite', status: 'error', text: null, errorMessage: message, latencyMs: Date.now() - startTime, tokensUsed: null }
  }
}

// ── Llama 3.3 70B via Groq ───────────────────────────────────
// Model: llama-3.3-70b-versatile  (active, free tier)
async function callLlama(
  prompt: string, systemPrompt: string, temperature: number, maxTokens: number
): Promise<ModelResponse> {
  const startTime = Date.now()
  try {
    if (!process.env.GROQ_API_KEY) throw new Error('GROQ_API_KEY is not set in Vercel Environment Variables.')

    const completion = await groqClient.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }],
      temperature,
      max_tokens: maxTokens,
      top_p: 0.95,
      stream: false,
    })

    const text = completion.choices[0]?.message?.content
    if (!text || text.trim().length === 0) throw new Error('Llama returned an empty response.')

    return {
      modelId: 'llama',
      modelName: 'Llama 3.3 70B',
      status: 'success',
      text: text.trim(),
      errorMessage: null,
      latencyMs: Date.now() - startTime,
      tokensUsed: completion.usage?.total_tokens ?? null,
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown Llama/Groq error.'
    console.error('[Pokito] Llama error:', message)
    return { modelId: 'llama', modelName: 'Llama 3.3 70B', status: 'error', text: null, errorMessage: message, latencyMs: Date.now() - startTime, tokensUsed: null }
  }
}

// ── POST /api/chat ────────────────────────────────────────────
export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: ChatRequestBody
  try {
    body = validateRequest(await req.json())
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request.', details: error instanceof Error ? error.message : 'Parse error.' }, { status: 400 })
  }

  const { prompt, systemPrompt, temperature, maxTokens } = body
  console.log(`[Pokito] Prompt: "${prompt.substring(0, 60)}" → gemini-2.5-flash-lite + llama-3.3-70b-versatile`)

  const globalStart = Date.now()
  const [geminiResult, llamaResult] = await Promise.allSettled([
    callGemini(prompt, systemPrompt!, temperature!, maxTokens!),
    callLlama(prompt, systemPrompt!, temperature!, maxTokens!),
  ])
  const totalMs = Date.now() - globalStart

  function extract(s: PromiseSettledResult<ModelResponse>, id: 'gemini' | 'llama', name: string): ModelResponse {
    if (s.status === 'fulfilled') return s.value
    return { modelId: id, modelName: name, status: 'error', text: null, errorMessage: s.reason instanceof Error ? s.reason.message : 'Unexpected error.', latencyMs: null, tokensUsed: null }
  }

  const geminiResponse = extract(geminiResult, 'gemini', 'Gemini 2.5 Flash Lite')
  const llamaResponse  = extract(llamaResult,  'llama',  'Llama 3.3 70B')
  const successCount   = [geminiResponse, llamaResponse].filter(r => r.status === 'success').length

  console.log(`[Pokito] ${successCount}/2 succeeded in ${totalMs}ms`)

  return NextResponse.json({
    requestId: `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    prompt,
    timestamp: new Date().toISOString(),
    responses: { gemini: geminiResponse, llama: llamaResponse },
  } as ChatApiResponse, {
    status: 200,
    headers: { 'X-Pokito-Total-Ms': totalMs.toString(), 'X-Pokito-Success-Count': successCount.toString(), 'Cache-Control': 'no-store' },
  })
}

// ── GET /api/chat — Health Check ─────────────────────────────
export async function GET(): Promise<NextResponse> {
  const hasGemini = Boolean(process.env.GOOGLE_GEMINI_API_KEY)
  const hasGroq   = Boolean(process.env.GROQ_API_KEY)
  return NextResponse.json({
    status: hasGemini && hasGroq ? 'ready' : 'degraded',
    app: 'Pokito AI', version: '1.0.0',
    models: {
      'gemini-2.5-flash-lite':   { configured: hasGemini, provider: 'Google — Free Tier' },
      'llama-3.3-70b-versatile': { configured: hasGroq,   provider: 'Meta × Groq — Free Tier' },
    },
    timestamp: new Date().toISOString(),
  })
}
