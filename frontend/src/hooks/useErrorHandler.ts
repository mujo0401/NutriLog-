import { useState, useCallback } from 'react';
import { toast } from 'react-hot-toast';

export interface UseErrorHandlerOptions {
  showToast?: boolean;
  logToConsole?: boolean;
  onError?: (error: Error) => void;
}

export interface ErrorInfo {
  error: Error | null;
  hasError: boolean;
  errorMessage: string | null;
  clearError: () => void;
  handleError: (error: Error | unknown, context?: string) => void;
}

export const useErrorHandler = (options: UseErrorHandlerOptions = {}): ErrorInfo => {
  const {
    showToast = true,
    logToConsole = true,
    onError
  } = options;

  const [error, setError] = useState<Error | null>(null);
  const [hasError, setHasError] = useState(false);

  const clearError = useCallback(() => {
    setError(null);
    setHasError(false);
  }, []);

  const handleError = useCallback((error: Error | unknown, context?: string) => {
    const errorObj = error instanceof Error ? error : new Error(String(error));
    
    setError(errorObj);
    setHasError(true);

    // Log to console
    if (logToConsole) {
      console.error(`Error${context ? ` in ${context}` : ''}:`, errorObj);
    }

    // Show toast notification
    if (showToast) {
      toast.error(errorObj.message || 'An unexpected error occurred');
    }

    // Call custom error handler
    if (onError) {
      onError(errorObj);
    }

    // Log to external service
    logErrorToService(errorObj, context);
  }, [showToast, logToConsole, onError]);

  const errorMessage = error?.message || null;

  return {
    error,
    hasError,
    errorMessage,
    clearError,
    handleError,
  };
};

// Helper function to log errors to external service
const logErrorToService = (error: Error, context?: string) => {
  const errorData = {
    message: error.message,
    stack: error.stack,
    context,
    timestamp: new Date().toISOString(),
    url: window.location.href,
    userAgent: navigator.userAgent,
  };

  // You can integrate with error reporting services here
  console.log('Error logged to service:', errorData);
  
  // Example: Send to your backend
  // fetch('/api/client-errors', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(errorData),
  // }).catch(console.error);
};

// Helper hook for async error handling
export const useAsyncError = () => {
  const { handleError } = useErrorHandler();

  const handleAsyncError = useCallback(async <T>(
    asyncFn: () => Promise<T>,
    context?: string
  ): Promise<T | null> => {
    try {
      return await asyncFn();
    } catch (error) {
      handleError(error, context);
      return null;
    }
  }, [handleError]);

  return { handleAsyncError };
};

// Utility function to get user-friendly error messages
export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  
  if (typeof error === 'string') {
    return error;
  }

  if (error && typeof error === 'object' && 'message' in error) {
    return String(error.message);
  }

  return 'An unexpected error occurred';
};

// HTTP Error class for API errors
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

// Network Error class
export class NetworkError extends Error {
  constructor(message: string = 'Network error occurred') {
    super(message);
    this.name = 'NetworkError';
  }
}

export default useErrorHandler;
