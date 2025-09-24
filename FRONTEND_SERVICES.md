# Frontend Service Layer

This document describes the frontend service layer implementation for the AI Calls Evaluation system, including the latest Supabase integration and database improvements.

## Architecture Overview

The frontend follows a clean architecture pattern with proper separation of concerns and now includes database integration:

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                       │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐  │
│  │   Components    │  │   ViewModels    │  │   Hooks     │  │
│  │   CallsPage     │  │ useCallsVM      │  │   Custom    │  │
│  │   Dashboard     │  │ useDashboardVM  │  │   Hooks     │  │
│  │   Navigation    │  │                 │  │             │  │
│  └─────────────────┘  └─────────────────┘  └─────────────┘  │
└─────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                    Service Layer                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐  │
│  │   Interfaces    │  │   Services      │  │  Container  │  │
│  │  ICallsService  │  │  CallsService   │  │ServiceCntr  │  │
│  │  IDashboardSvc  │  │  DashboardSvc   │  │             │  │
│  └─────────────────┘  └─────────────────┘  └─────────────┘  │
└─────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                  Infrastructure Layer                       │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐  │
│  │   HTTP Client   │  │   API Routes    │  │   Backend   │  │
│  │     fetcher     │  │  /api/calls/*   │  │  Services   │  │
│  │                 │  │  /api/dashboard │  │             │  │
│  └─────────────────┘  └─────────────────┘  └─────────────┘  │
└─────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                    Data Layer                               │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐  │
│  │   Supabase      │  │   JSON Files    │  │   Fallback  │  │
│  │   PostgreSQL    │  │   (Test)        │  │   Strategy  │  │
│  │   (Production)  │  │                 │  │             │  │
│  └─────────────────┘  └─────────────────┘  └─────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Service Layer Components

### 1. Service Interface (`ICallsService`)

Defines the contract for all call-related operations:

```typescript
interface ICallsService {
  getCalls(filters?: CallFilters): Promise<CallsListResponse>
  getCallById(callId: string): Promise<CallResponse>
  updateCall(callId: string, updates: UpdateCallRequest): Promise<CallResponse>
  deleteCall(callId: string): Promise<{ success: boolean; error?: string }>
  evaluateWithLlm(callId: string): Promise<LlmEvaluationResponse>
}
```

**Benefits:**
- **Abstraction**: ViewModels don't depend on concrete implementations
- **Testability**: Easy to mock for unit tests
- **Flexibility**: Can swap implementations without changing ViewModels

### 2. Service Implementation (`CallsService`)

Concrete implementation of the service interface:

```typescript
export class CallsService implements ICallsService {
  private baseUrl = '/api/calls'

  async getCalls(filters?: CallFilters): Promise<CallsListResponse>
  async getCallById(callId: string): Promise<CallResponse>
  async updateCall(callId: string, updates: UpdateCallRequest): Promise<CallResponse>
  async deleteCall(callId: string): Promise<{ success: boolean; error?: string }>
  async evaluateWithLlm(callId: string): Promise<LlmEvaluationResponse>
}
```

**Responsibilities:**
- **HTTP Communication**: Handles all API calls
- **Data Transformation**: Converts between API and domain formats
- **Error Handling**: Catches and transforms HTTP errors
- **Query Building**: Constructs URL parameters from filters

### 3. Service Container (`ServiceContainer`)

Manages service instances using the Singleton pattern:

```typescript
export class ServiceContainer {
  static getCallsService(): ICallsService
  static reset(): void
}
```

**Benefits:**
- **Dependency Management**: Centralized service instantiation
- **Performance**: Single instance per service type
- **Testing**: Easy to reset for test isolation

## Data Flow

### 1. Component → ViewModel → Service → API

```
CallsPage Component
    ↓ (user action)
useCallsViewModel
    ↓ (calls service)
CallsService
    ↓ (HTTP request)
API Route
    ↓ (controller)
Backend Use Case
    ↓ (repository)
Database
```

### 2. Response Flow

```
Database
    ↓ (data)
Repository
    ↓ (domain object)
Use Case
    ↓ (response)
Controller
    ↓ (HTTP response)
API Route
    ↓ (JSON)
CallsService
    ↓ (typed response)
useCallsViewModel
    ↓ (state update)
CallsPage Component
    ↓ (re-render)
UI Update
```

## Service Methods

### `getCalls(filters?: CallFilters)`

**Purpose**: Retrieve all calls with optional filtering

**Parameters**:
- `filters`: Optional filtering criteria (agent, type, environment, etc.)

**Returns**:
```typescript
{
  success: boolean
  data?: {
    calls: Call[]
    total: number
    hasMore: boolean
  }
  error?: string
}
```

**Usage**:
```typescript
const response = await callsService.getCalls({ agent: 'John', type: 'inbound' })
if (response.success) {
  setCalls(response.data.calls)
}
```

### `getCallById(callId: string)`

**Purpose**: Retrieve a single call by ID

**Parameters**:
- `callId`: Unique identifier for the call

**Returns**:
```typescript
{
  success: boolean
  data?: {
    call: Call
  }
  error?: string
}
```

### `updateCall(callId: string, updates: UpdateCallRequest)`

**Purpose**: Update a call's evaluation data

**Parameters**:
- `callId`: Unique identifier for the call
- `updates`: Object containing fields to update

**Returns**:
```typescript
{
  success: boolean
  data?: {
    call: Call
  }
  error?: string
}
```

**Usage**:
```typescript
const response = await callsService.updateCall('call-123', {
  qaScoreHuman: 8.5,
  qaNotesHuman: 'Good performance'
})
```

### `evaluateWithLlm(callId: string)`

**Purpose**: Generate LLM evaluation for a call

**Parameters**:
- `callId`: Unique identifier for the call

**Returns**:
```typescript
{
  success: boolean
  data?: {
    qaScoreLlm: number
    qaNotesLlm: string
  }
  error?: string
}
```

## Error Handling

The service layer provides consistent error handling:

1. **Network Errors**: Caught and transformed to user-friendly messages
2. **API Errors**: Server errors are passed through with context
3. **Validation Errors**: Input validation errors are handled gracefully
4. **Timeout Errors**: Long-running requests are handled appropriately

## Testing Strategy

### Unit Tests
- **Service Tests**: Mock HTTP client, test service methods
- **ViewModel Tests**: Mock service, test business logic
- **Component Tests**: Mock ViewModel, test UI interactions

### Integration Tests
- **Service Integration**: Test service with real API endpoints

## Benefits of This Architecture

1. **Separation of Concerns**: Each layer has a single responsibility
2. **Testability**: Easy to unit test each component in isolation
3. **Maintainability**: Changes in one layer don't affect others
4. **Reusability**: Services can be used by multiple ViewModels
5. **Type Safety**: Full TypeScript support with proper interfaces
6. **Error Handling**: Consistent error handling across the application
7. **Performance**: Singleton pattern reduces object creation overhead

## Database Integration

### Supabase Integration

The application now supports both Supabase (PostgreSQL) and JSON file storage:

#### Environment-Based Selection
- **Production**: Automatically uses Supabase when `NODE_ENV=production`
- **Development**: Uses JSON files by default, Supabase when `USE_SUPABASE=true`

#### Repository Pattern
The backend uses a repository pattern with automatic fallback:

```typescript
// Automatic repository selection based on environment
const repository = process.env.NODE_ENV === 'production' || process.env.USE_SUPABASE === 'true'
  ? new SupabaseCallRepository()
  : new JsonFileCallRepository()
```

#### Database Schema
The Supabase integration includes:
- **Comprehensive Schema**: Full `calls` table with all necessary fields
- **Indexes**: Optimized for query performance
- **Constraints**: Data validation at the database level
- **Triggers**: Automatic timestamp management
- **RLS Policies**: Row Level Security for data access control

#### Migration Management
- **Supabase CLI**: Official migration tools for schema management
- **Automated Setup**: Helper scripts for easy database configuration
- **Version Control**: Migration files are tracked in version control

### Setup Commands

| Command | Purpose |
|---------|---------|
| `npm run test:supabase` | Test database connection and provide setup guidance |
| `npm run setup:database` | Interactive database setup helper |
| `npm run migration:up` | Push database schema to Supabase |
| `npm run supabase:login` | Authenticate with Supabase |
| `npm run supabase:link` | Link local project to remote Supabase project |

## Future Improvements

1. **Caching**: Add caching layer for frequently accessed data
2. **Retry Logic**: Implement automatic retry for failed requests
3. **Offline Support**: Add offline capabilities with local storage
4. **Real-time Updates**: Add WebSocket support for live updates
5. **Request Deduplication**: Prevent duplicate requests
6. **Request Cancellation**: Cancel in-flight requests when needed
7. **Loading States**: Add granular loading states for better UX
8. **Database Optimization**: Add query optimization and connection pooling
9. **Data Synchronization**: Implement conflict resolution for concurrent updates
10. **Audit Logging**: Add comprehensive audit trails for data changes
