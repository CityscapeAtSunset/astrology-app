import { lazy, ComponentType, Suspense } from 'react';
import { IonSpinner } from '@ionic/react';
import './LazyLoad.css';

/**
 * Lazy loading utilities for components and routes
 */

// Loading component for lazy loaded components
const LoadingFallback = () => (
  <div className="lazy-loading-container">
    <IonSpinner name="crescent" />
    <p>Loading...</p>
  </div>
);

// Error fallback for lazy loaded components
const ErrorFallback = ({ error }: { error: Error }) => (
  <div className="lazy-error-container">
    <p>Failed to load component</p>
    <p className="error-message">{error.message}</p>
  </div>
);

// Higher-order component for lazy loading with error handling
export const lazyLoad = <T extends ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>,
  fallback: ComponentType = LoadingFallback
) => {
  const LazyComponent = lazy(importFunc);

  return (props: React.ComponentProps<T>) => (
    <Suspense fallback={<fallback />}>
      <LazyComponent {...props} />
    </Suspense>
  );
};

// Lazy load with retry functionality
export const lazyLoadWithRetry = <T extends ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>,
  maxRetries = 3,
  retryDelay = 1000
) => {
  const LazyComponent = lazy(() => {
    return new Promise<{ default: T }>((resolve, reject) => {
      const attemptLoad = (attempt: number) => {
        importFunc()
          .then(resolve)
          .catch((error) => {
            if (attempt < maxRetries) {
              setTimeout(() => attemptLoad(attempt + 1), retryDelay);
            } else {
              reject(error);
            }
          });
      };
      attemptLoad(0);
    });
  });

  return (props: React.ComponentProps<T>) => (
    <Suspense fallback={<LoadingFallback />}>
      <LazyComponent {...props} />
    </Suspense>
  );
};

// Preload utility for components
export const preloadComponent = <T extends ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>
) => {
  return () => importFunc();
};

// Intersection Observer based lazy loading for images
export const useLazyImage = (src: string, placeholder?: string) => {
  const [imageSrc, setImageSrc] = useState(placeholder || '');
  const [imageRef, setImageRef] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!imageRef || !src) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setImageSrc(src);
            observer.unobserve(imageRef);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(imageRef);

    return () => {
      if (imageRef) {
        observer.unobserve(imageRef);
      }
    };
  }, [imageRef, src]);

  return { imageSrc, setImageRef };
};

// Lazy image component
export const LazyImage = ({
  src,
  alt,
  placeholder,
  className,
  ...props
}: {
  src: string;
  alt: string;
  placeholder?: string;
  className?: string;
  [key: string]: any;
}) => {
  const { imageSrc, setImageRef } = useLazyImage(src, placeholder);

  return (
    <img
      ref={setImageRef}
      src={imageSrc}
      alt={alt}
      className={`lazy-image ${className || ''}`}
      {...props}
    />
  );
};

// Progressive image loading with blur effect
export const ProgressiveImage = ({
  src,
  placeholder,
  alt,
  className,
  ...props
}: {
  src: string;
  placeholder?: string;
  alt: string;
  className?: string;
  [key: string]: any;
}) => {
  const [imgSrc, setImgSrc] = useState(placeholder || '');
  const [imgLoading, setImgLoading] = useState(true);

  useEffect(() => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      setImgSrc(src);
      setImgLoading(false);
    };
  }, [src]);

  return (
    <div className={`progressive-image-container ${className || ''}`}>
      <img
        src={imgSrc}
        alt={alt}
        className={`progressive-image ${imgLoading ? 'loading' : 'loaded'}`}
        {...props}
      />
    </div>
  );
};

// Lazy load route components
export const LazyRoute = ({ component: Component, ...props }: any) => {
  return <Component {...props} />;
};

// Batch preloading for multiple components
export const preloadComponents = (
  importFunctions: Array<() => Promise<{ default: ComponentType<any> }>>
) => {
  return Promise.all(importFunctions.map(importFunc => importFunc()));
};

// Dynamic import with timeout
export const dynamicImportWithTimeout = <T>(
  importFunc: () => Promise<T>,
  timeout = 5000
): Promise<T> => {
  return Promise.race([
    importFunc(),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Import timed out')), timeout)
    )
  ]);
};

// Resource hint utilities
export const addPreconnect = (url: string) => {
  const link = document.createElement('link');
  link.rel = 'preconnect';
  link.href = url;
  document.head.appendChild(link);
};

export const addPrefetch = (url: string) => {
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = url;
  document.head.appendChild(link);
};

export const addPreload = (url: string, as: string) => {
  const link = document.createElement('link');
  link.rel = 'preload';
  link.href = url;
  link.as = as;
  document.head.appendChild(link);
};

// Initialize resource hints for common external resources
export const initResourceHints = () => {
  // Preconnect to common external domains
  addPreconnect('https://fonts.googleapis.com');
  addPreconnect('https://fonts.gstatic.com');
  addPreconnect('https://api.astrology.app');
  
  // Prefetch important resources
  addPrefetch('/icons/icon-192x192.png');
  addPrefetch('/icons/icon-512x512.png');
  
  // Preload critical fonts
  addPreload(
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap',
    'style'
  );
};

// Lazy load CSS
export const loadCSS = (href: string) => {
  return new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = resolve;
    link.onerror = reject;
    document.head.appendChild(link);
  });
};

// Lazy load JavaScript
export const loadJS = (src: string) => {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
};