import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import {
  ErrorBoundary,
  NotFoundPage,
  UnauthorizedPage,
  useErrorHandler,
  errorReportingService,
} from '../errors';

// Example: Root App component with Error Boundary
export const App: React.FC = () => {
  return (
    <ErrorBoundary
      showReportBug={true}
      onError={(error: Error, errorInfo: React.ErrorInfo) => {
        // Custom error handling
        console.log('App-level error:', error);
        errorReportingService.reportError(error, {
          componentStack: errorInfo.componentStack || undefined,
          context: 'App Root',
          severity: 'critical',
        });
      }}
      onReportBug={(_error: Error, _errorInfo: React.ErrorInfo) => {
        // Handle bug reporting
        alert('Bug report feature would open here');
      }}
    >
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
};

// Example: Component using error handler hook
export const ProfilePage: React.FC = () => {
  const { error, hasError, handleError, clearError } = useErrorHandler({
    showToast: true,
    onError: (error: Error) => {
      errorReportingService.reportError(error, {
        context: 'ProfilePage',
        severity: 'medium',
      });
    },
  });

  const handleApiCall = async () => {
    try {
      // Simulate API call that might fail
      const response = await fetch('/api/user/profile');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const data = await response.json();
      console.log('Profile data:', data);
    } catch (error) {
      handleError(error, 'API call');
    }
  };

  if (hasError) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <h3 className="text-red-800 font-medium mb-2">Error Loading Profile</h3>
        <p className="text-red-600 mb-3">{error?.message}</p>
        <div className="space-x-2">
          <button
            onClick={clearError}
            className="btn-secondary"
          >
            Dismiss
          </button>
          <button
            onClick={handleApiCall}
            className="btn-primary"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">User Profile</h1>
      <button
        onClick={handleApiCall}
        className="btn-primary"
      >
        Load Profile Data
      </button>
    </div>
  );
};

// Example: Component that might throw an error
export const HomePage: React.FC = () => {
  const [shouldError, setShouldError] = React.useState(false);

  if (shouldError) {
    throw new Error('This is a test error from HomePage component');
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">NutriLog Dashboard</h1>
      <div className="space-y-4">
        <p>Welcome to your nutrition tracking dashboard!</p>
        
        <button
          onClick={() => setShouldError(true)}
          className="btn-danger"
        >
          Trigger React Error (for testing)
        </button>
        
        <button
          onClick={() => {
            // Test custom error reporting
            errorReportingService.reportCustomError(
              'User clicked test button',
              'HomePage test',
              'low'
            );
          }}
          className="btn-secondary"
        >
          Test Error Reporting
        </button>
      </div>
    </div>
  );
};

// Example: Custom error boundary fallback
export const CustomErrorFallback: React.FC<{
  error: Error | null;
  errorInfo: any;
  resetError: () => void;
}> = ({ error, resetError }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="max-w-md mx-auto text-center">
        <h1 className="text-2xl font-bold text-red-600 mb-4">
          Oops! Something went wrong
        </h1>
        <p className="text-gray-600 mb-4">{error?.message}</p>
        <button
          onClick={resetError}
          className="btn-primary"
        >
          Try Again
        </button>
      </div>
    </div>
  );
};

export default App;
