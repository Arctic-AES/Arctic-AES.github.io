import React, { useEffect, useRef, useState } from 'react';
import { imageDelivery } from './imageDelivery';
import './optimizedImage.css';

// The frame reserves space immediately; only the decoded pixels fade in.
export default function OptimizedImage({ src: original, srcSet: explicitSet, sizes = '100vw', loading = 'lazy', className = '', width, height, ...props }) {
  const delivery = imageDelivery(original);
  const src = delivery.src, srcSet = explicitSet || delivery.srcSet;
  const image = useRef(null);
  const [readySource, setReadySource] = useState(null);
  useEffect(() => {
    const node = image.current;
    let cancelled = false;
    const reveal = async () => {
      try { await node.decode(); } catch { /* A load error still exposes native alt text. */ }
      if (!cancelled) setReadySource(src);
    };
    node.addEventListener('load', reveal);
    node.addEventListener('error', reveal);
    // Cached images can finish before React attaches its load listener.
    if (node.complete) reveal();
    return () => {
      cancelled = true;
      node.removeEventListener('load', reveal);
      node.removeEventListener('error', reveal);
    };
  }, [src, srcSet]);
  return <img {...props} width={width ?? delivery.width} height={height ?? delivery.height} sizes={sizes} loading={loading} ref={image} src={src} srcSet={srcSet} decoding="async" className={`optimized-image ${className}`.trim()} data-ready={readySource === src}/>;
}
