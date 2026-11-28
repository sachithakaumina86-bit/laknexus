'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { LnEmblem } from '@/components/brand/LnEmblem';
import { isNextOptimizedUrl } from '@/lib/image-utils';
import { normalizeStitchUrl } from '@/lib/seed-data';

interface SmartImageProps {
  src?: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
  containerClassName?: string;
  fallbackLabel?: string;
}

const MAX_RETRIES = 2;

function appendRetryParam(url: string, retryCount: number): string {
  if (retryCount <= 0 || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}_r=${retryCount}`;
}

interface SmartImageInnerProps extends SmartImageProps {
  resolvedSrc: string;
  retryCount: number;
  onTransientError: () => void;
}

function SmartImageInner({
  resolvedSrc,
  alt,
  fill = false,
  width,
  height,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 480px',
  priority = false,
  className = 'object-cover',
  fallbackLabel,
  retryCount,
  onTransientError,
}: SmartImageInnerProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const activeSrc = appendRetryParam(resolvedSrc, retryCount);
  const useNextOptimizer = isNextOptimizedUrl(resolvedSrc);

  function handleError() {
    if (retryCount < MAX_RETRIES && !resolvedSrc.startsWith('data:')) {
      onTransientError();
    } else {
      setStatus('error');
    }
  }

  if (status === 'error') {
    return (
      <div
        role="img"
        aria-label={alt}
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-surface-container-low via-surface-container to-primary-container/15 p-4 text-center"
      >
        <LnEmblem size="md" className="opacity-75" />
        {fallbackLabel && (
          <span className="text-[11px] font-medium text-on-surface-variant/80 line-clamp-1">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  const transitionCls = `transition-opacity duration-300 ${
    status === 'loaded' ? 'opacity-100' : 'opacity-0'
  } ${className}`;

  return (
    <>
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-surface-container-low via-surface-container to-surface-container-low animate-pulse"
        />
      )}

      {useNextOptimizer ? (
        fill ? (
          <Image
            src={activeSrc}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : 'auto'}
            referrerPolicy="no-referrer"
            className={transitionCls}
            onLoad={() => setStatus('loaded')}
            onError={handleError}
          />
        ) : (
          <Image
            src={activeSrc}
            alt={alt}
            width={width || 800}
            height={height || 600}
            sizes={sizes}
            priority={priority}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : 'auto'}
            referrerPolicy="no-referrer"
            className={transitionCls}
            onLoad={() => setStatus('loaded')}
            onError={handleError}
          />
        )
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={activeSrc}
          alt={alt}
          width={fill ? undefined : width}
          height={fill ? undefined : height}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          className={`${fill ? 'absolute inset-0 w-full h-full' : ''} ${transitionCls}`}
          onLoad={() => setStatus('loaded')}
          onError={handleError}
        />
      )}
    </>
  );
}

export function SmartImage({
  src,
  alt,
  fill = false,
  width,
  height,
  sizes,
  priority = false,
  className = 'object-cover',
  containerClassName = '',
  fallbackLabel,
}: SmartImageProps) {
  const normalized = normalizeStitchUrl((src || '').trim());
  const [retryState, setRetryState] = useState<{ src: string; count: number }>({
    src: normalized,
    count: 0,
  });
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const effectiveRetry = retryState.src === normalized ? retryState.count : 0;

  function scheduleRetry() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    const nextRetry = effectiveRetry + 1;
    const delayMs = nextRetry === 1 ? 750 : 1750;
    timerRef.current = window.setTimeout(() => {
      setRetryState({ src: normalized, count: nextRetry });
    }, delayMs);
  }

  if (!normalized) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${fill ? 'absolute inset-0' : 'w-full h-full'} flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-surface-container-low via-surface-container to-primary-container/15 p-4 text-center ${containerClassName}`}
      >
        <LnEmblem size="md" className="opacity-75" />
        {fallbackLabel && (
          <span className="text-[11px] font-medium text-on-surface-variant/80 line-clamp-1">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <SmartImageInner
      key={`${normalized}::${effectiveRetry}`}
      resolvedSrc={normalized}
      alt={alt}
      fill={fill}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      className={className}
      fallbackLabel={fallbackLabel}
      retryCount={effectiveRetry}
      onTransientError={scheduleRetry}
    />
  );
}
