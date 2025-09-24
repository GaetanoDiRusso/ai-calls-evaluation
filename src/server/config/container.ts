/**
 * Simple dependency injection container
 * TODO/IMPROVEMENTS: Replace with a proper DI container like Inversify or TSyringe
 */

import { CallRepository } from '../domain/repositories/CallRepository'
import { LlmJudgeService } from '../domain/services/LlmJudgeService'
import { JsonFileCallRepository } from '../data/repositories/JsonFileCallRepository'
import { SupabaseCallRepository } from '../data/repositories/SupabaseCallRepository'
import { MockLlmJudgeService } from '../data/services/MockLlmJudgeService'
import { ImportCsvUseCase } from '../application/usecases/ImportCsvUseCase'
import { ListCallsUseCase } from '../application/usecases/ListCallsUseCase'
import { UpdateCallEvaluationUseCase } from '../application/usecases/UpdateCallEvaluationUseCase'
import { GetCallUseCase } from '../application/usecases/GetCallUseCase'
import { DeleteCallUseCase } from '../application/usecases/DeleteCallUseCase'
import { DeleteAllCallsUseCase } from '../application/usecases/DeleteAllCallsUseCase'
import { GetDashboardStatsUseCase } from '../application/usecases/GetDashboardStatsUseCase'
import { ImportCsvController } from '../interfaces/http/controllers/ImportCsvController'
import { ListCallsController } from '../interfaces/http/controllers/ListCallsController'
import { UpdateCallController } from '../interfaces/http/controllers/UpdateCallController'
import { GetCallController } from '../interfaces/http/controllers/GetCallController'
import { DeleteCallController } from '../interfaces/http/controllers/DeleteCallController'
import { DeleteAllCallsController } from '../interfaces/http/controllers/DeleteAllCallsController'
import { GetDashboardStatsController } from '../interfaces/http/controllers/GetDashboardStatsController'

// Singleton instances
let callRepository: CallRepository | null = null
let llmJudgeService: LlmJudgeService | null = null
let importCsvUseCase: ImportCsvUseCase | null = null
let listCallsUseCase: ListCallsUseCase | null = null
let updateCallEvaluationUseCase: UpdateCallEvaluationUseCase | null = null
let getCallUseCase: GetCallUseCase | null = null
let deleteCallUseCase: DeleteCallUseCase | null = null
let deleteAllCallsUseCase: DeleteAllCallsUseCase | null = null
let getDashboardStatsUseCase: GetDashboardStatsUseCase | null = null
let importCsvController: ImportCsvController | null = null
let listCallsController: ListCallsController | null = null
let updateCallController: UpdateCallController | null = null
let getCallController: GetCallController | null = null
let deleteCallController: DeleteCallController | null = null
let deleteAllCallsController: DeleteAllCallsController | null = null
let getDashboardStatsController: GetDashboardStatsController | null = null

export class Container {
  static getCallRepository(): CallRepository {
    if (!callRepository) {
      // Use Supabase repository for production, fallback to JSON file for development
      const useSupabase = process.env.NODE_ENV === 'production' || process.env.USE_SUPABASE === 'true'
      
      if (useSupabase) {
        try {
          callRepository = new SupabaseCallRepository()
        } catch (error) {
          console.warn('Supabase not configured, falling back to JSON file storage:', error instanceof Error ? error.message : 'Unknown error')
          callRepository = new JsonFileCallRepository()
        }
      } else {
        callRepository = new JsonFileCallRepository()
      }
    }
    return callRepository
  }

  static getLlmJudgeService(): LlmJudgeService {
    if (!llmJudgeService) {
      // TODO/IMPROVEMENTS: Replace with real OpenAI/Anthropic service
      llmJudgeService = new MockLlmJudgeService()
    }
    return llmJudgeService
  }

  static getImportCsvUseCase(): ImportCsvUseCase {
    if (!importCsvUseCase) {
      importCsvUseCase = new ImportCsvUseCase(
        this.getCallRepository(),
        this.getLlmJudgeService()
      )
    }
    return importCsvUseCase
  }

  static getListCallsUseCase(): ListCallsUseCase {
    if (!listCallsUseCase) {
      listCallsUseCase = new ListCallsUseCase(this.getCallRepository())
    }
    return listCallsUseCase
  }

  static getImportCsvController(): ImportCsvController {
    if (!importCsvController) {
      importCsvController = new ImportCsvController(this.getImportCsvUseCase())
    }
    return importCsvController
  }

  static getListCallsController(): ListCallsController {
    if (!listCallsController) {
      listCallsController = new ListCallsController(this.getListCallsUseCase())
    }
    return listCallsController
  }

  static getUpdateCallEvaluationUseCase(): UpdateCallEvaluationUseCase {
    if (!updateCallEvaluationUseCase) {
      updateCallEvaluationUseCase = new UpdateCallEvaluationUseCase(this.getCallRepository())
    }
    return updateCallEvaluationUseCase
  }

  static getGetCallUseCase(): GetCallUseCase {
    if (!getCallUseCase) {
      getCallUseCase = new GetCallUseCase(this.getCallRepository())
    }
    return getCallUseCase
  }

  static getDeleteCallUseCase(): DeleteCallUseCase {
    if (!deleteCallUseCase) {
      deleteCallUseCase = new DeleteCallUseCase(this.getCallRepository())
    }
    return deleteCallUseCase
  }

  static getUpdateCallController(): UpdateCallController {
    if (!updateCallController) {
      updateCallController = new UpdateCallController(this.getUpdateCallEvaluationUseCase())
    }
    return updateCallController
  }

  static getGetCallController(): GetCallController {
    if (!getCallController) {
      getCallController = new GetCallController(this.getGetCallUseCase())
    }
    return getCallController
  }

  static getDeleteCallController(): DeleteCallController {
    if (!deleteCallController) {
      deleteCallController = new DeleteCallController(this.getDeleteCallUseCase())
    }
    return deleteCallController
  }

  static getDeleteAllCallsUseCase(): DeleteAllCallsUseCase {
    if (!deleteAllCallsUseCase) {
      deleteAllCallsUseCase = new DeleteAllCallsUseCase(this.getCallRepository())
    }
    return deleteAllCallsUseCase
  }

  static getDeleteAllCallsController(): DeleteAllCallsController {
    if (!deleteAllCallsController) {
      deleteAllCallsController = new DeleteAllCallsController(this.getDeleteAllCallsUseCase())
    }
    return deleteAllCallsController
  }

  static getGetDashboardStatsUseCase(): GetDashboardStatsUseCase {
    if (!getDashboardStatsUseCase) {
      getDashboardStatsUseCase = new GetDashboardStatsUseCase(this.getCallRepository())
    }
    return getDashboardStatsUseCase
  }

  static getGetDashboardStatsController(): GetDashboardStatsController {
    if (!getDashboardStatsController) {
      getDashboardStatsController = new GetDashboardStatsController(this.getGetDashboardStatsUseCase())
    }
    return getDashboardStatsController
  }

  // Reset all instances (useful for testing)
  static reset(): void {
    callRepository = null
    llmJudgeService = null
    importCsvUseCase = null
    listCallsUseCase = null
    updateCallEvaluationUseCase = null
    getCallUseCase = null
    deleteCallUseCase = null
    deleteAllCallsUseCase = null
    getDashboardStatsUseCase = null
    importCsvController = null
    listCallsController = null
    updateCallController = null
    getCallController = null
    deleteCallController = null
    deleteAllCallsController = null
    getDashboardStatsController = null
  }
}
