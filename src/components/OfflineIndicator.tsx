import {useEffect, useState} from 'react';
import {WifiOff} from 'lucide-react';

export function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );

  useEffect(() => {
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-md items-center gap-2.5 border border-amber-500/60 bg-stone-950 px-4 py-3 text-xs text-amber-200 shadow-lg"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-amber-400" />
      <span>
        Offline reading mode: cached station plaques and transcripts remain
        available; live AI voice requires signal.
      </span>
    </div>
  );
}
