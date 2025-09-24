# Clean Architecture Implementation

This document describes the clean architecture implementation for the AI Calls Evaluation system.

## Architecture Overview

The system follows Clean Architecture principles with clear separation of concerns across multiple layers:

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                       │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │   API Routes    │  │   Controllers   │  │   ViewModel │ │
│  │  /api/calls/[id]│  │ UpdateCallCtrl │  │ useCallsVM  │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                   Application Layer                         │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │   Use Cases     │  │   Services      │  │   DTOs      │ │
│  │ UpdateCallEval  │  │  LlmJudgeSvc   │  │ CallFilters │ │
│  │ GetCallUseCase  │  │                 │  │             │ │
│  │ DeleteCallUseCase│ │                 │  │             │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                     Domain Layer                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │    Entities     │  │   Repositories  │  │   Services  │ │
│  │      Call       │  │ CallRepository  │  │ LlmJudgeSvc │ │
│  │   CallFilters   │  │                 │  │             │ │
│  │  CallListResult │  │                 │  │             │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                  Infrastructure Layer                       │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │   Data Sources  │  │   Repositories  │  │   Services  │ │
│  │   JsonFileDb    │  │ JsonFileCallRepo│  │ MockLlmSvc  │ │
│  │                 │  │                 │  │             │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## Layer Responsibilities

### 1. Presentation Layer
- **API Routes**: Handle HTTP requests and responses
- **Controllers**: Process HTTP requests, validate input, call use cases
- **ViewModels**: Manage UI state and business logic for frontend

### 2. Application Layer
- **Use Cases**: Implement business logic and orchestrate domain operations
- **Services**: Application-level services (e.g., LLM evaluation)
- **DTOs**: Data transfer objects for communication between layers

### 3. Domain Layer
- **Entities**: Core business objects (Call, CallFilters)
- **Repository Interfaces**: Define data access contracts
- **Domain Services**: Business logic that doesn't belong to entities

### 4. Infrastructure Layer
- **Data Sources**: Concrete implementations of data access
- **Repository Implementations**: Concrete implementations of repository interfaces
- **External Services**: Third-party service implementations

## Implementation Details

### Use Cases

#### UpdateCallEvaluationUseCase
```typescript
interface UpdateCallEvaluationRequest {
  callId: string
  qaScoreHuman?: number
  qaNotesHuman?: string
}

interface UpdateCallEvaluationResponse {
  success: boolean
  call?: Call
  error?: string
}
```

**Responsibilities:**
- Validate input data
- Retrieve existing call
- Update call with evaluation data
- Set evaluation timestamp
- Persist changes

#### GetCallUseCase
```typescript
interface GetCallRequest {
  callId: string
}

interface GetCallResponse {
  success: boolean
  call?: Call
  error?: string
}
```

**Responsibilities:**
- Validate call ID
- Retrieve call from repository
- Return call data or error

#### DeleteCallUseCase
```typescript
interface DeleteCallRequest {
  callId: string
}

interface DeleteCallResponse {
  success: boolean
  error?: string
}
```

**Responsibilities:**
- Validate call ID
- Check if call exists
- Delete call from repository

### Controllers

#### UpdateCallController
**Responsibilities:**
- Parse HTTP request body
- Validate call ID
- Create use case request
- Execute use case
- Return appropriate HTTP response

#### GetCallController
**Responsibilities:**
- Validate call ID from URL params
- Create use case request
- Execute use case
- Return call data or 404

#### DeleteCallController
**Responsibilities:**
- Validate call ID from URL params
- Create use case request
- Execute use case
- Return success or error response

### Dependency Injection

The `Container` class manages all dependencies using the Singleton pattern:

```typescript
export class Container {
  static getCallRepository(): CallRepository
  static getUpdateCallEvaluationUseCase(): UpdateCallEvaluationUseCase
  static getUpdateCallController(): UpdateCallController
  // ... other getters
}
```

**Benefits:**
- Centralized dependency management
- Easy to swap implementations
- Testable with mock dependencies
- Lazy initialization

## API Endpoints

### GET /api/calls/[id]
- **Controller**: GetCallController
- **Use Case**: GetCallUseCase
- **Purpose**: Retrieve a single call by ID

### PATCH /api/calls/[id]
- **Controller**: UpdateCallController
- **Use Case**: UpdateCallEvaluationUseCase
- **Purpose**: Update call evaluation data

### DELETE /api/calls/[id]
- **Controller**: DeleteCallController
- **Use Case**: DeleteCallUseCase
- **Purpose**: Delete a call

## Benefits of This Architecture

1. **Separation of Concerns**: Each layer has a single responsibility
2. **Testability**: Easy to unit test each component in isolation
3. **Maintainability**: Changes in one layer don't affect others
4. **Flexibility**: Easy to swap implementations (e.g., database, external services)
5. **Scalability**: Clear structure makes it easy to add new features
6. **Dependency Inversion**: High-level modules don't depend on low-level modules

## Testing Strategy

1. **Unit Tests**: Test each use case, controller, and service independently
2. **Integration Tests**: Test the flow from API route to database
3. **End-to-End Tests**: Test the complete user workflow

## Future Improvements

1. **Add Input Validation**: Use a validation library like Joi or Zod
2. **Add Logging**: Implement structured logging across all layers
3. **Add Caching**: Implement caching for frequently accessed data
4. **Add Error Handling**: Implement global error handling middleware
5. **Add Metrics**: Add performance and business metrics collection
