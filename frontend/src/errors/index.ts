// Error Page Components
export { default as ErrorPage } from '../components/ErrorPage';
export { default as ErrorBoundary } from '../components/ErrorBoundary';
export type { ErrorBoundaryFallbackProps } from '../components/ErrorBoundary';

// HTTP Error Pages
export {
  NotFoundPage,
  UnauthorizedPage,
  ForbiddenPage,
  ServerErrorPage,
  MaintenancePage,
} from '../components/errors/HttpErrorPages';

// Error Handling Hooks
export {
  default as useErrorHandler,
  useAsyncError,
  getErrorMessage,
  HttpError,
  NetworkError,
} from '../hooks/useErrorHandler';
export type { UseErrorHandlerOptions, ErrorInfo } from '../hooks/useErrorHandler';

// Error Reporting Service
export {
  default as errorReportingService,
  errorReportingService as ErrorReportingService,
} from '../services/errorReporting';
export type { ErrorReport, ErrorReportingConfig } from '../services/errorReporting';
