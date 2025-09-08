export interface ErrorReport {
  message: string;
  stack?: string;
  componentStack?: string;
  url: string;
  userAgent: string;
  timestamp: string;
  userId?: string;
  errorBoundary?: boolean;
  context?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface ErrorReportingConfig {
  endpoint?: string;
  enabled?: boolean;
  includeUserInfo?: boolean;
  maxReports?: number;
  rateLimitMs?: number;
}

class ErrorReportingService {
  private config: ErrorReportingConfig = {
    endpoint: '/api/client-errors',
    enabled: true,
    includeUserInfo: true,
    maxReports: 10,
    rateLimitMs: 60000, // 1 minute
  };

  private recentReports: string[] = [];
  private reportCount = 0;
  private lastReportTime = 0;

  configure(config: Partial<ErrorReportingConfig>) {
    this.config = { ...this.config, ...config };
  }

  async reportError(error: Error, additionalInfo?: Partial<ErrorReport>): Promise<boolean> {
    if (!this.config.enabled) {
      return false;
    }

    // Rate limiting
    const now = Date.now();
    const maxReports = this.config.maxReports || 10;
    const rateLimitMs = this.config.rateLimitMs || 60000;
    
    if (now - this.lastReportTime < rateLimitMs && this.reportCount >= maxReports) {
      console.warn('Error reporting rate limited');
      return false;
    }

    // Duplicate detection
    const errorSignature = this.generateErrorSignature(error);
    if (this.recentReports.includes(errorSignature)) {
      console.warn('Duplicate error not reported:', error.message);
      return false;
    }

    try {
      const report = this.createErrorReport(error, additionalInfo);
      await this.sendErrorReport(report);

      // Update tracking
      this.recentReports.push(errorSignature);
      if (this.recentReports.length > 20) {
        this.recentReports.shift();
      }
      
      this.reportCount++;
      this.lastReportTime = now;

      // Reset rate limit after time window
      setTimeout(() => {
        this.reportCount = 0;
      }, rateLimitMs);

      return true;
    } catch (reportingError) {
      console.error('Failed to report error:', reportingError);
      return false;
    }
  }

  private createErrorReport(error: Error, additionalInfo?: Partial<ErrorReport>): ErrorReport {
    const report: ErrorReport = {
      message: error.message,
      stack: error.stack,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
      severity: this.determineSeverity(error),
      ...additionalInfo,
    };

    // Include user info if enabled
    if (this.config.includeUserInfo) {
      // You can get user info from your auth store here
      // report.userId = getCurrentUserId();
    }

    return report;
  }

  private async sendErrorReport(report: ErrorReport): Promise<void> {
    if (!this.config.endpoint) {
      console.log('Error report (no endpoint configured):', report);
      return;
    }

    try {
      const response = await fetch(this.config.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(report),
      });

      if (!response.ok) {
        throw new Error(`Failed to send error report: ${response.status}`);
      }
    } catch (error) {
      // Fallback: log to console if API fails
      console.error('Error reporting failed, logging locally:', report);
      throw error;
    }
  }

  private generateErrorSignature(error: Error): string {
    // Create a signature to detect duplicate errors
    const signature = `${error.name}-${error.message}-${window.location.pathname}`;
    return btoa(signature).substring(0, 32);
  }

  private determineSeverity(error: Error): ErrorReport['severity'] {
    const message = error.message.toLowerCase();
    const stack = error.stack?.toLowerCase() || '';

    // Critical errors
    if (
      message.includes('chunk load') ||
      message.includes('loading chunk') ||
      stack.includes('invariant violation') ||
      error.name === 'ChunkLoadError'
    ) {
      return 'critical';
    }

    // High severity
    if (
      message.includes('network') ||
      message.includes('fetch') ||
      message.includes('unauthorized') ||
      stack.includes('redux') ||
      stack.includes('react-router')
    ) {
      return 'high';
    }

    // Medium severity
    if (
      message.includes('validation') ||
      message.includes('invalid') ||
      message.includes('required')
    ) {
      return 'medium';
    }

    // Default to medium
    return 'medium';
  }

  // Method to manually report custom errors
  reportCustomError(
    message: string,
    context?: string,
    severity: ErrorReport['severity'] = 'medium'
  ): Promise<boolean> {
    const customError = new Error(message);
    return this.reportError(customError, { context, severity });
  }

  // Method to report performance issues
  reportPerformanceIssue(metric: string, value: number, threshold: number): Promise<boolean> {
    const message = `Performance issue: ${metric} (${value}ms) exceeded threshold (${threshold}ms)`;
    return this.reportCustomError(message, 'performance', 'medium');
  }

  // Clear tracking data
  clearHistory() {
    this.recentReports = [];
    this.reportCount = 0;
    this.lastReportTime = 0;
  }
}

// Create singleton instance
export const errorReportingService = new ErrorReportingService();

// Configure for development/production
if (process.env.NODE_ENV === 'development') {
  errorReportingService.configure({
    enabled: false, // Disable in development
  });
} else {
  errorReportingService.configure({
    enabled: true,
    maxReports: 5,
    rateLimitMs: 300000, // 5 minutes in production
  });
}

export default errorReportingService;
