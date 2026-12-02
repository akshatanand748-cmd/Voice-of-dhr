import {useState} from 'react';
import {Download, PlusSquare, Share, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const {canPromptNatively, isInstalled, isIOS, promptInstall} =
    usePWAInstall();
  const [showInstructions, setShowInstructions] = useState(false);

  if (isInstalled) return null;

  const handleInstallClick = async () => {
    if (canPromptNatively) {
      await promptInstall();
      return;
    }
    setShowInstructions(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleInstallClick()}
        aria-label="Add app to home screen"
        className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] sm:min-h-[32px]"
      >
        <Download className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
        <span>Install App</span>
      </button>

      {showInstructions ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="ornate-frame w-full max-w-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)] shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent-secondary)]">
                  Offline Pocket Guide
                </p>
                <h3
                  id="pwa-install-title"
                  className="mt-1 font-serif text-xl font-medium"
                >
                  Add DHR Voices to Home Screen
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInstructions(false)}
                aria-label="Close install instructions"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-3 text-sm text-[var(--text-secondary)]">
                <li className="flex items-start gap-2.5">
                  <Share className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                  <span>
                    Tap the <strong>Share</strong> icon in Safari&apos;s toolbar
                    at the bottom or top of your screen.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <PlusSquare className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                  <span>
                    Scroll down and choose{' '}
                    <strong>Add to Home Screen</strong>, then tap{' '}
                    <strong>Add</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                Open your browser menu and select{' '}
                <strong>Install app</strong> or{' '}
                <strong>Add to Home screen</strong> to launch{' '}
                <strong>DHR Voices</strong> like a standalone field guide on
                your phone.
              </p>
            )}

            <div className="mt-5 flex justify-end border-t border-[var(--border-subtle)] pt-4">
              <button
                type="button"
                onClick={() => setShowInstructions(false)}
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-fg)',
                }}
                className="min-h-[44px] px-5 py-2 text-xs font-semibold"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
