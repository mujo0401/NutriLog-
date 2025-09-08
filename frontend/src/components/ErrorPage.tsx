import React from 'react';
import { AlertTriangle, RefreshCw, Home, Bug, Clock } from 'lucide-react';

interface ErrorPageProps {
  error?: Error | null;
  errorInfo?: {
    componentStack?: string;
    errorBoundary?: boolean;
  };
  title?: string;
  message?: string;
  statusCode?: number;
  showReload?: boolean;
  showHome?: boolean;
  showReportBug?: boolean;
  onReload?: () => void;
  onGoHome?: () => void;
  onReportBug?: () => void;
}

export const ErrorPage: React.FC<ErrorPageProps> = ({
  error,
  errorInfo,
  title,
  message,
  statusCode,
  showReload = true,
  showHome = true,
  showReportBug = false,
  onReload,
  onGoHome,
  onReportBug
}) => {
  const [showDetails, setShowDetails] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const defaultTitle = statusCode ? `Error ${statusCode}` : 'Something went wrong';
  const defaultMessage = 'We apologize for the inconvenience. Please try again or contact support if the problem persists.';

  const errorDetails = React.useMemo(() => {
    const details: Record<string, any> = {
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
    };

    if (error) {
      details.error = {
        name: error.name,
        message: error.message,
        stack: error.stack,
      };
    }

    if (errorInfo) {
      details.errorInfo = errorInfo;
    }

    if (statusCode) {
      details.statusCode = statusCode;
    }

    return details;
  }, [error, errorInfo, statusCode]);

  const copyErrorDetails = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(errorDetails, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy error details:', err);
    }
  };

  const handleReload = () => {
    if (onReload) {
      onReload();
    } else {
      window.location.reload();
    }
  };

  const handleGoHome = () => {
    if (onGoHome) {
      onGoHome();
    } else {
      window.location.href = '/';
    }
  };

  const getStatusCodeMessage = (code?: number) => {
    switch (code) {
      case 400:
        return 'Bad Request - The request could not be processed.';
      case 401:
        return 'Unauthorized - Please log in to continue.';
      case 403:
        return 'Forbidden - You do not have permission to access this resource.';
      case 404:
        return 'Not Found - The page you are looking for does not exist.';
      case 429:
        return 'Too Many Requests - Please wait a moment before trying again.';
      case 500:
        return 'Internal Server Error - Something went wrong on our end.';
      case 502:
        return 'Bad Gateway - The server is temporarily unavailable.';
      case 503:
        return 'Service Unavailable - The server is temporarily overloaded.';
      default:
        return defaultMessage;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          {/* Error Icon */}
          <div className="mx-auto h-24 w-24 text-red-500 mb-6">
            <AlertTriangle size={96} className="mx-auto" />
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {title || defaultTitle}
          </h1>

          {/* Message */}
          <p className="text-gray-600 mb-8 leading-relaxed">
            {message || getStatusCodeMessage(statusCode)}
          </p>

          {/* Error Code Badge */}
          {statusCode && (
            <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800 mb-6">
              Error Code: {statusCode}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            {showReload && (
              <button
                onClick={handleReload}
                className="btn-primary inline-flex items-center justify-center"
              >
                <RefreshCw size={16} className="mr-2" />
                Try Again
              </button>
            )}
            
            {showHome && (
              <button
                onClick={handleGoHome}
                className="btn-secondary inline-flex items-center justify-center"
              >
                <Home size={16} className="mr-2" />
                Go Home
              </button>
            )}

            {showReportBug && (
              <button
                onClick={onReportBug}
                className="btn-secondary inline-flex items-center justify-center"
              >
                <Bug size={16} className="mr-2" />
                Report Bug
              </button>
            )}
          </div>

          {/* Error Details Toggle */}
          {(error || errorInfo) && (
            <div className="border-t pt-8">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                {showDetails ? 'Hide' : 'Show'} Technical Details
              </button>

              {showDetails && (
                <div className="mt-4 bg-gray-100 rounded-lg p-4 text-left">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium text-gray-900">
                      Error Details
                    </h3>
                    <button
                      onClick={copyErrorDetails}
                      className="text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded transition-colors"
                    >
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>

                  <pre className="text-xs text-gray-700 overflow-auto max-h-64 bg-white p-3 rounded border">
                    {JSON.stringify(errorDetails, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Timestamp */}
          <div className="mt-8 text-xs text-gray-400 flex items-center justify-center">
            <Clock size={12} className="mr-1" />
            {new Date().toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
