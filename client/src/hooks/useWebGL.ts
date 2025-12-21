import { useState, useEffect } from 'react';

let webglSupported: boolean | null = null;

export function useWebGL() {
  const [supported, setSupported] = useState<boolean>(() => {
    if (webglSupported !== null) return webglSupported;
    
    if (typeof window === 'undefined') return false;
    
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      webglSupported = !!gl;
      return webglSupported;
    } catch {
      webglSupported = false;
      return false;
    }
  });

  return supported;
}
