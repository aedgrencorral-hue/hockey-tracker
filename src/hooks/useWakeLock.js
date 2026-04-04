import { useEffect, useRef } from 'react';

export function useWakeLock(enabled) {
  const lockRef = useRef(null);

  useEffect(() => {
    if (!enabled || !('wakeLock' in navigator)) return;
    let active = true;
    navigator.wakeLock.request('screen').then(lock => {
      if (active) lockRef.current = lock;
    }).catch(() => {});
    return () => {
      active = false;
      lockRef.current?.release().catch(() => {});
      lockRef.current = null;
    };
  }, [enabled]);
}
