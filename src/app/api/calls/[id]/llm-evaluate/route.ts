/**
 * API route for LLM evaluation of a specific call
 */

import { NextRequest, NextResponse } from 'next/server'
import { Container } from '@/server/config/container'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // TODO/IMPROVEMENTS: Add zod schema validation for request body
    // TODO/IMPROVEMENTS: Add server-to-server OAuth and authZ
    // TODO/IMPROVEMENTS: Add rate limiting for LLM evaluation
    // TODO/IMPROVEMENTS: Add proper error logging and monitoring

    const callId = params.id
    if (!callId) {
      return NextResponse.json(
        { error: 'Call ID is required' },
        { status: 400 }
      )
    }

    // Get the call from repository
    const callRepository = Container.getCallRepository()
    // Find call by callId (the parameter is actually callId, not internal id)
    const allCalls = await callRepository.list()
    const call = allCalls.calls.find(c => c.callId === callId)
    
    if (!call) {
      return NextResponse.json(
        { error: 'Call not found' },
        { status: 404 }
      )
    }

    // Run LLM evaluation
    const llmJudgeService = Container.getLlmJudgeService()
    const llmResult = await llmJudgeService.judge({
      transcript: call.summaryText || call.metadata?.transcript,
      notes: call.qaNotesHuman,
      callType: call.type,
      agent: call.agent,
    })

    // Update the call with LLM results
    const updatedCall = {
      ...call,
      qaScoreLlm: llmResult.score,
      qaNotesLlm: llmResult.notes,
    }

    await callRepository.upsertMany([updatedCall])

    return NextResponse.json({
      success: true,
      data: {
        qaScoreLlm: llmResult.score,
        qaNotesLlm: llmResult.notes,
      },
    })
  } catch (error) {
    console.error('LLM evaluation error:', error)

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
