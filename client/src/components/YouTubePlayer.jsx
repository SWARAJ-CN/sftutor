import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Loader2 } from './Icons';

let apiPromise = null;

function loadYouTubeApi() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;

  apiPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    const previous = window.onYouTubeIframeAPIReady;

    window.onYouTubeIframeAPIReady = () => {
      try {
        if (typeof previous === 'function') previous();
      } catch {
        // ignore previous handlers
      }
      resolve(window.YT);
    };

    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        apiPromise = null;
        script.remove();
        reject(new Error('YouTube player failed to load.'));
      };
      document.head.appendChild(script);
    }
  });

  return apiPromise;
}

const ERROR_MESSAGES = {
  2: 'This video id is invalid.',
  5: 'This video cannot play in the embedded player.',
  100: 'This video is unavailable or private.',
  101: 'The owner disabled embedding for this video.',
  150: 'The owner disabled embedding for this video.',
  '-1': 'Could not load the YouTube player. Check your connection.',
};

export default function YouTubePlayer({ videoId, onReady, onStateChange, onError }) {
  const hostRef = useRef(null);
  const callbacks = useRef({});
  const [errorCode, setErrorCode] = useState(null);
  const [loading, setLoading] = useState(true);

  callbacks.current = { onReady, onStateChange, onError };

  useEffect(() => {
    let cancelled = false;
    let ready = false;
    let player = null;
    let host = null;

    setErrorCode(null);
    setLoading(true);

    // Never leave a blank player if the YouTube API cannot be reached.
    const timeout = setTimeout(() => {
      if (!cancelled && !ready) {
        setErrorCode(-1);
        setLoading(false);
      }
    }, 12000);

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !hostRef.current) return;

        host = document.createElement('div');
        host.className = 'h-full w-full';
        hostRef.current.appendChild(host);

        player = new YT.Player(host, {
          videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              ready = true;
              clearTimeout(timeout);
              setLoading(false);
              callbacks.current.onReady?.(event.target);
            },
            onStateChange: (event) => {
              if (cancelled) return;
              callbacks.current.onStateChange?.(event.data);
            },
            onError: (event) => {
              if (cancelled) return;
              setErrorCode(event.data);
              callbacks.current.onError?.(event.data);
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) {
          clearTimeout(timeout);
          setLoading(false);
          setErrorCode(-1);
        }
      });

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      try {
        player?.destroy?.();
      } catch {
        // player may already be gone
      }
      try {
        host?.remove();
      } catch {
        // ignore
      }
    };
  }, [videoId]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/[0.06] bg-black">
      <div ref={hostRef} className="absolute inset-0 h-full w-full [&>iframe]:h-full [&>iframe]:w-full" />

      {loading && !errorCode && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#09090f]">
          <Loader2 size={26} className="text-indigo-400" />
          <p className="text-xs text-zinc-500">Loading video…</p>
        </div>
      )}

      {errorCode && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#09090f] px-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-2xl">
            ⚠️
          </div>
          <p className="max-w-sm text-sm text-zinc-300">
            {ERROR_MESSAGES[errorCode] || 'This video could not be played.'}
          </p>
          <a
            href={`https://www.youtube.com/watch?v=${videoId}`}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex items-center gap-2 rounded-xl bg-white/[0.06] px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/[0.1]"
          >
            Open on YouTube <ExternalLink size={14} />
          </a>
        </div>
      )}
    </div>
  );
}
