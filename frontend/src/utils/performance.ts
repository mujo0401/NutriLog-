import { useEffect, useRef } from 'react';

// Performance measurement hook
export function usePerformanceMonitor(componentName: string) {
  const renderStartTime = useRef(Date.now());
  const renderCount = useRef(0);

  useEffect(() => {
    renderCount.current++;
    const renderTime = Date.now() - renderStartTime.current;
    
    // Log slow renders (>16ms for 60fps)
    if (renderTime > 16) {
      console.warn(`Slow render detected in ${componentName}:`, {
        renderTime: `${renderTime}ms`,
        renderCount: renderCount.current,
      });
    }

    renderStartTime.current = Date.now();
  });

  return {
    renderCount: renderCount.current,
  };
}

// Bundle size analyzer
export const bundleSizeAnalyzer = {
  logBundleInfo: () => {
    if (import.meta.env.DEV) {
      console.log('Bundle size analysis available in build mode');
      return;
    }

    // In production, log key metrics
    console.log('Performance metrics:', {
      timing: performance.timing,
      navigation: performance.navigation,
      memory: (performance as any).memory || 'Not available',
    });
  },

  measureLoadTime: (componentName: string, startTime: number) => {
    const loadTime = performance.now() - startTime;
    
    if (loadTime > 2000) { // 2 seconds
      console.warn(`Slow component load: ${componentName}`, {
        loadTime: `${loadTime.toFixed(2)}ms`,
      });
    }
    
    return loadTime;
  },
};

// Image optimization utility
export const imageOptimizer = {
  // Get optimized image URL based on device capabilities
  getOptimizedImageUrl: (originalUrl: string, width?: number, quality: number = 80): string => {
    if (!originalUrl) return '';
    
    // If it's a data URL or already optimized, return as-is
    if (originalUrl.startsWith('data:') || originalUrl.includes('w_') || originalUrl.includes('q_')) {
      return originalUrl;
    }
    
    // For external services that support query parameters
    const url = new URL(originalUrl);
    
    if (width) {
      url.searchParams.set('w', width.toString());
    }
    
    url.searchParams.set('q', quality.toString());
    url.searchParams.set('f', 'auto'); // Auto format
    
    return url.toString();
  },

  // Preload critical images
  preloadImage: (src: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = src;
    });
  },

  // Lazy load images with IntersectionObserver
  setupLazyLoading: (): IntersectionObserver => {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          const src = img.dataset.src;
          
          if (src) {
            img.src = src;
            img.removeAttribute('data-src');
            observer.unobserve(img);
          }
        }
      });
    });

    return imageObserver;
  },
};

// Memory management utilities
export const memoryManager = {
  // Clean up event listeners and subscriptions
  cleanup: (cleanupFunctions: (() => void)[]): void => {
    cleanupFunctions.forEach(cleanup => {
      try {
        cleanup();
      } catch (error) {
        console.warn('Error during cleanup:', error);
      }
    });
  },

  // Monitor memory usage (Chrome only)
  checkMemoryUsage: (): void => {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      const used = memory.usedJSHeapSize;
      const total = memory.totalJSHeapSize;
      const limit = memory.jsHeapSizeLimit;
      
      const usagePercent = (used / limit) * 100;
      
      if (usagePercent > 90) {
        console.warn('High memory usage detected:', {
          used: `${(used / 1048576).toFixed(2)}MB`,
          total: `${(total / 1048576).toFixed(2)}MB`,
          limit: `${(limit / 1048576).toFixed(2)}MB`,
          usagePercent: `${usagePercent.toFixed(2)}%`,
        });
      }
    }
  },

  // Force garbage collection in development
  forceGC: (): void => {
    if (import.meta.env.DEV && 'gc' in window) {
      (window as any).gc();
      console.log('Forced garbage collection');
    }
  },
};

// API request optimization
export const apiOptimizer = {
  // Debounce function for search inputs
  debounce: <T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): ((...args: Parameters<T>) => void) => {
    let timeout: NodeJS.Timeout;
    
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(null, args), wait);
    };
  },

  // Request deduplication
  deduplicate: (() => {
    const requestCache = new Map<string, Promise<any>>();
    
    return <T>(key: string, requestFn: () => Promise<T>): Promise<T> => {
      if (requestCache.has(key)) {
        return requestCache.get(key)!;
      }
      
      const promise = requestFn().finally(() => {
        requestCache.delete(key);
      });
      
      requestCache.set(key, promise);
      return promise;
    };
  })(),

  // Batch requests
  batchRequests: <T, R>(
    requests: T[],
    batchSize: number,
    processBatch: (batch: T[]) => Promise<R[]>,
    delay: number = 100
  ): Promise<R[]> => {
    const batches: T[][] = [];
    
    for (let i = 0; i < requests.length; i += batchSize) {
      batches.push(requests.slice(i, i + batchSize));
    }
    
    return batches.reduce(async (acc, batch, index) => {
      const results = await acc;
      
      if (index > 0) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
      
      const batchResults = await processBatch(batch);
      return [...results, ...batchResults];
    }, Promise.resolve([] as R[]));
  },
};

// Performance budget monitoring
export const performanceBudget = {
  // Core Web Vitals monitoring
  measureCoreWebVitals: (): void => {
    // Largest Contentful Paint
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        if (entry.entryType === 'largest-contentful-paint') {
          const lcp = entry.startTime;
          if (lcp > 2500) {
            console.warn(`LCP exceeded budget: ${lcp.toFixed(2)}ms (target: <2500ms)`);
          }
        }
      });
    }).observe({ entryTypes: ['largest-contentful-paint'] });

    // First Input Delay
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        if (entry.entryType === 'first-input') {
          const fid = (entry as any).processingStart - entry.startTime;
          if (fid > 100) {
            console.warn(`FID exceeded budget: ${fid.toFixed(2)}ms (target: <100ms)`);
          }
        }
      });
    }).observe({ entryTypes: ['first-input'] });

    // Cumulative Layout Shift
    let clsValue = 0;
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        if (entry.entryType === 'layout-shift' && !(entry as any).hadRecentInput) {
          clsValue += (entry as any).value;
        }
      });
      
      if (clsValue > 0.1) {
        console.warn(`CLS exceeded budget: ${clsValue.toFixed(4)} (target: <0.1)`);
      }
    }).observe({ entryTypes: ['layout-shift'] });
  },

  // Resource loading budget
  checkResourceBudget: (): void => {
    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      
      // Check total page load time (target: <2000ms)
      if (navigation.loadEventEnd - navigation.loadEventStart > 2000) {
        console.warn('Page load time exceeded budget');
      }
      
      // Check resource sizes
      resources.forEach((resource) => {
        if (resource.transferSize > 1024 * 1024) { // 1MB
          console.warn(`Large resource detected: ${resource.name}`, {
            size: `${(resource.transferSize / 1024 / 1024).toFixed(2)}MB`,
          });
        }
      });
    });
  },
};
