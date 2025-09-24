/**
 * Service interface for LLM-based call evaluation
 * Abstracts external behaviors that aren't persistence (e.g., LLM judge, email, storage)
 */

export interface LlmJudgeInput {
  transcript?: string
  notes?: string
  callType?: string
  agent?: string
}

export interface LlmJudgeResult {
  score: number // 0-1 scale
  notes: string
  confidence?: number // 0-1 scale
  reasoning?: string
}

export interface LlmJudgeService {
  /**
   * Judge a call using LLM
   * @param input Call data to evaluate
   * @returns LLM evaluation result
   */
  judge(input: LlmJudgeInput): Promise<LlmJudgeResult>

  /**
   * Batch judge multiple calls
   * @param inputs Array of call data to evaluate
   * @returns Array of LLM evaluation results
   */
  judgeBatch(inputs: LlmJudgeInput[]): Promise<LlmJudgeResult[]>
}
