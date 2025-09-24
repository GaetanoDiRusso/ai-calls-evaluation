import { Call } from '@/server/domain/models/Call'
import fs from 'fs/promises'
import path from 'path'

const DATA_FILE = path.join(process.cwd(), 'data', 'calls.json')

export class JsonFileDb {
  private calls: Call[] = []
  private callsMap: Map<string, Call> = new Map()

  private initialized = false

  constructor() {
    this.initializeDataFile()
  }

  private async ensureInitialized() {
    if (!this.initialized) {
      await this.initializeDataFile()
      this.initialized = true
    }
  }

  private async initializeDataFile() {
    try {
      // Ensure data directory exists
      const dataDir = path.dirname(DATA_FILE)
      await fs.mkdir(dataDir, { recursive: true })
      
      // Try to read existing data
      const data = await fs.readFile(DATA_FILE, 'utf-8')
      this.calls = JSON.parse(data)
      
      // Rebuild the map
      this.callsMap.clear()
      this.calls.forEach(call => {
        this.callsMap.set(call.callId, call)
      })
    } catch (error) {
      // File doesn't exist or is invalid, start with empty array
      this.calls = []
      this.callsMap.clear()
      await this.saveToFile()
    }
  }

  private async saveToFile() {
    try {
      await fs.writeFile(DATA_FILE, JSON.stringify(this.calls, null, 2))
    } catch (error) {
      console.error('Failed to save data to file:', error)
      throw error
    }
  }

  async getAllCalls(): Promise<Call[]> {
    await this.ensureInitialized()
    return [...this.calls]
  }

  async getCallById(id: string): Promise<Call | undefined> {
    await this.ensureInitialized()
    return this.calls.find(call => call.id === id)
  }

  async getCallByCallId(callId: string): Promise<Call | undefined> {
    await this.ensureInitialized()
    return this.callsMap.get(callId)
  }

  async upsertCall(call: Call): Promise<{ inserted: boolean; updated: boolean }> {
    await this.ensureInitialized()
    const existingIndex = this.calls.findIndex(c => c.callId === call.callId)
    
    if (existingIndex >= 0) {
      // Check if call has been reviewed by QA or LLM
      const existing = this.calls[existingIndex]
      if (existing.qaScoreHuman !== undefined || existing.qaScoreLlm !== undefined) {
        throw new Error(`Call ${call.callId} has already been reviewed and cannot be updated`)
      }
      
      this.calls[existingIndex] = call
      this.callsMap.set(call.callId, call)
      await this.saveToFile()
      return { inserted: false, updated: true }
    } else {
      this.calls.push(call)
      this.callsMap.set(call.callId, call)
      await this.saveToFile()
      return { inserted: true, updated: false }
    }
  }

  async upsertCallsWithDuplicateDetection(calls: Call[]): Promise<{
    inserted: number
    updated: number
    skipped: number
    errors: string[]
  }> {
    await this.ensureInitialized()
    const result = {
      inserted: 0,
      updated: 0,
      skipped: 0,
      errors: [] as string[]
    }

    for (const call of calls) {
      try {
        const { inserted, updated } = await this.upsertCall(call)
        if (inserted) result.inserted++
        if (updated) result.updated++
      } catch (error) {
        result.skipped++
        result.errors.push(error instanceof Error ? error.message : 'Unknown error')
      }
    }

    return result
  }

  async filterCalls(filters: {
    type?: string
    environment?: 'prod' | 'dev'
    agent?: string
    hasQaScore?: boolean
    hasLlmScore?: boolean
  }): Promise<Call[]> {
    await this.ensureInitialized()
    return this.calls.filter(call => {
      if (filters.type && call.type !== filters.type) return false
      if (filters.environment && call.environment !== filters.environment) return false
      if (filters.agent && call.agent !== filters.agent) return false
      if (filters.hasQaScore !== undefined) {
        const hasQaScore = call.qaScoreHuman !== undefined
        if (hasQaScore !== filters.hasQaScore) return false
      }
      if (filters.hasLlmScore !== undefined) {
        const hasLlmScore = call.qaScoreLlm !== undefined
        if (hasLlmScore !== filters.hasLlmScore) return false
      }
      return true
    })
  }

  async saveCall(call: Call): Promise<Call> {
    await this.ensureInitialized()
    const index = this.calls.findIndex(c => c.id === call.id)
    
    if (index !== -1) {
      // Update existing call
      this.calls[index] = call
    } else {
      // Add new call
      this.calls.push(call)
    }
    
    // Update the map
    this.callsMap.set(call.callId, call)
    
    // Save to file
    await this.saveToFile()
    
    return call
  }

  async deleteCallById(id: string): Promise<boolean> {
    await this.ensureInitialized()
    const index = this.calls.findIndex(call => call.id === id)
    if (index >= 0) {
      const call = this.calls[index]
      this.calls.splice(index, 1)
      this.callsMap.delete(call.callId)
      await this.saveToFile()
      return true
    }
    return false
  }

  async deleteAllCalls(): Promise<{ deletedCount: number }> {
    const deletedCount = this.calls.length
    this.calls = []
    this.callsMap.clear()
    await this.saveToFile()
    return { deletedCount }
  }
}

// Singleton instance
export const jsonFileDb = new JsonFileDb()
