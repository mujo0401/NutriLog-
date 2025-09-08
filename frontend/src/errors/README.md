# Error Handling System

A comprehensive error handling system for the NutriLog frontend application, providing robust error catching, reporting, and user-friendly error displays.

## Components

### ErrorPage
A flexible error page component that displays formatted error information to users.

**Features:**
- Customizable title, message, and status codes
- Action buttons (Reload, Go Home, Report Bug)
- Detailed error information toggle
- Copy error details to clipboard
- Responsive design with Tailwind CSS

**Usage:**
```tsx
import { ErrorPage } from '@/errors';

<ErrorPage
  statusCode={404}
  title="Page Not Found"
  message="The requested page could not be found."
  showReload={false}
  showHome={true}
  onGoHome={() => navigate('/')}
/>
```

### ErrorBoundary
React Error Boundary component that catches JavaScript errors anywhere in the child component tree.

**Features:**
- Catches unhandled React errors
- Logs errors to console and external services
- Customizable fallback UI
- Error reporting integration
- Automatic error recovery options

**Usage:**
```tsx
import { ErrorBoundary } from '@/errors';

<ErrorBoundary
  showReportBug={true}
  onError={(error, errorInfo) => {
    console.log('Error caught:', error);
  }}
>
  <YourApp />
</ErrorBoundary>
```

### HTTP Error Pages
Pre-built pages for common HTTP error scenarios:

- `NotFoundPage` (404)
- `UnauthorizedPage` (401)
- `ForbiddenPage` (403)
- `ServerErrorPage` (500)
- `MaintenancePage` (503)

## Hooks

### useErrorHandler
React hook for handling errors in functional components.

**Features:**
- Error state management
- Toast notifications
- Custom error handlers
- Automatic logging

**Usage:**
```tsx
import { useErrorHandler } from '@/errors';

const { error, hasError, handleError, clearError } = useErrorHandler({
  showToast: true,
  onError: (error) => {
    // Custom error handling
  },
});

// Handle async operations
try {
  await apiCall();
} catch (error) {
  handleError(error, 'API call context');
}
```

### useAsyncError
Helper hook for handling async operations with automatic error handling.

**Usage:**
```tsx
import { useAsyncError } from '@/errors';

const { handleAsyncError } = useAsyncError();

const result = await handleAsyncError(async () => {
  return await fetch('/api/data');
}, 'Data fetch');
```

## Services

### ErrorReportingService
Service for reporting errors to external services and internal logging.

**Features:**
- Rate limiting to prevent spam
- Duplicate error detection
- Severity classification
- Configurable endpoints
- Development/production modes

**Usage:**
```tsx
import { errorReportingService } from '@/errors';

// Report an error
errorReportingService.reportError(error, {
  context: 'User action',
  severity: 'high',
});

// Report custom errors
errorReportingService.reportCustomError(
  'Custom error message',
  'context',
  'medium'
);
```

## Error Types

### Custom Error Classes
- `HttpError` - HTTP-specific errors with status codes
- `NetworkError` - Network connectivity issues
- `ValidationError` - Form validation errors

## Setup Instructions

### 1. Wrap Your App
```tsx
import { ErrorBoundary } from '@/errors';

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          {/* Your routes */}
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}
```

### 2. Add Route Error Pages
```tsx
import { NotFoundPage, UnauthorizedPage } from '@/errors';

<Routes>
  <Route path="/" element={<HomePage />} />
  <Route path="/unauthorized" element={<UnauthorizedPage />} />
  <Route path="*" element={<NotFoundPage />} />
</Routes>
```

### 3. Configure Error Reporting
```tsx
import { errorReportingService } from '@/errors';

// Configure for your environment
errorReportingService.configure({
  endpoint: '/api/client-errors',
  enabled: process.env.NODE_ENV === 'production',
  maxReports: 10,
  rateLimitMs: 300000,
});
```

### 4. Use in Components
```tsx
import { useErrorHandler } from '@/errors';

function MyComponent() {
  const { handleError } = useErrorHandler();
  
  const handleSubmit = async () => {
    try {
      await submitData();
    } catch (error) {
      handleError(error, 'Form submission');
    }
  };
}
```

## Best Practices

### Error Severity Levels
- **Critical**: App-breaking errors, chunk load failures
- **High**: Network errors, authentication failures
- **Medium**: Validation errors, user input issues
- **Low**: Non-critical feature failures

### Error Context
Always provide context when reporting errors:
```tsx
handleError(error, 'ProfilePage - User data fetch');
```

### User Experience
- Show user-friendly error messages
- Provide recovery actions (retry, go home)
- Log detailed technical information
- Don't expose internal errors to users

### Performance
- Use rate limiting to prevent error spam
- Implement duplicate detection
- Lazy load error components when possible

## Integration with External Services

### Sentry Integration
```tsx
import * as Sentry from '@sentry/react';

errorReportingService.configure({
  onError: (error) => {
    Sentry.captureException(error);
  },
});
```

### Backend API Integration
```tsx
// In your error reporting service configuration
errorReportingService.configure({
  endpoint: '/api/client-errors',
  includeUserInfo: true,
});
```

## Development vs Production

### Development
- Errors shown in detail
- Console logging enabled
- Error reporting disabled by default

### Production
- User-friendly error messages
- Sensitive information hidden
- Error reporting enabled
- Rate limiting active

## Testing Error Scenarios

The system includes test components and utilities:

```tsx
// Test error boundaries
<button onClick={() => {throw new Error('Test error')}}>
  Trigger Error
</button>

// Test error reporting
<button onClick={() => {
  errorReportingService.reportCustomError('Test error');
}}>
  Test Reporting
</button>
```

## File Structure

```
src/
├── components/
│   ├── ErrorPage.tsx
│   ├── ErrorBoundary.tsx
│   └── errors/
│       └── HttpErrorPages.tsx
├── hooks/
│   └── useErrorHandler.ts
├── services/
│   └── errorReporting.ts
├── errors/
│   └── index.ts (barrel export)
└── examples/
    └── ErrorHandlingExamples.tsx
```

This error handling system provides a robust foundation for managing errors in your React application while maintaining a good user experience.
