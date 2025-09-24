/**
 * Mock implementation of LlmJudgeService for MVP
 * TODO/IMPROVEMENTS: Replace with real OpenAI/Anthropic implementation
 */

import { LlmJudgeService, LlmJudgeInput, LlmJudgeResult } from '../../domain/services/LlmJudgeService'
import { LlmServiceError } from '../../domain/errors/DomainError'

export class MockLlmJudgeService implements LlmJudgeService {
  async judge(input: LlmJudgeInput): Promise<LlmJudgeResult> {
    // TODO/IMPROVEMENTS: Replace with real LLM API calls
    // TODO/IMPROVEMENTS: Add proper error handling and retries
    // TODO/IMPROVEMENTS: Add rate limiting and cost tracking
    // TODO/IMPROVEMENTS: Add prompt engineering and fine-tuning

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200))

      // Mock scoring based on transcript length and content
      const transcript = input.transcript || ''
      const hasNotes = !!input.notes
      const transcriptLength = transcript.length
      
      // Simple scoring algorithm (0-1 scale)
      let score = 0.5 // Base score
      
      if (transcriptLength > 100) score += 0.1
      if (transcriptLength > 500) score += 0.1
      if (transcriptLength > 1000) score += 0.1
      if (hasNotes) score += 0.1
      if (transcript.includes('thank you') || transcript.includes('thanks')) score += 0.1
      if (transcript.includes('problem') || transcript.includes('issue')) score -= 0.1
      
      // Add some randomness to simulate real LLM variability
      score += (Math.random() - 0.5) * 0.2
      score = Math.max(0, Math.min(1, score)) // Clamp to 0-1

      const confidence = 0.7 + Math.random() * 0.3 // 0.7-1.0

      return {
        score,
        notes: this.generateMockNotes(score, input),
        confidence,
        reasoning: `Mock evaluation based on transcript length (${transcriptLength} chars) and content analysis`,
      }
    } catch (error) {
      throw new LlmServiceError(
        `Mock LLM service failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      )
    }
  }

  async judgeBatch(inputs: LlmJudgeInput[]): Promise<LlmJudgeResult[]> {
    // TODO/IMPROVEMENTS: Implement batch processing for efficiency
    // TODO/IMPROVEMENTS: Add parallel processing with concurrency limits
    // TODO/IMPROVEMENTS: Add batch error handling

    const results: LlmJudgeResult[] = []
    
    for (const input of inputs) {
      try {
        const result = await this.judge(input)
        results.push(result)
      } catch (error) {
        // For batch operations, we might want to continue with other items
        // and return partial results with error information
        results.push({
          score: 0,
          notes: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
          confidence: 0,
        })
      }
    }

    return results
  }

  private generateMockNotes(score: number, input: LlmJudgeInput): string {
    const notes: string[] = []
    
    if (score > 0.8) {
      notes.push('Excellent call quality')
      notes.push('Customer seemed satisfied')
    } else if (score > 0.6) {
      notes.push('Good call quality')
      notes.push('Minor areas for improvement')
    } else if (score > 0.4) {
      notes.push('Average call quality')
      notes.push('Several areas need improvement')
    } else {
      notes.push('Poor call quality')
      notes.push('Significant improvement needed')
    }

    if (input.transcript && input.transcript.length < 50) {
      notes.push('Very short conversation')
    }

    if (input.callType === 'inbound') {
      notes.push('Inbound call analysis')
    } else if (input.callType === 'outbound') {
      notes.push('Outbound call analysis')
    }

    return notes.join('. ') + '.'
  }
}
