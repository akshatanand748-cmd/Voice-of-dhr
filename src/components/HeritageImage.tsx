import {useEffect, useState} from 'react';
import {TrainFront} from 'lucide-react';

interface HeritageImageProps {
  src?: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
  className?: string;
}

export function HeritageImage({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[4/3]',
  className = '',
}: HeritageImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <figure className={`overflow-hidden ${className}`}>
      <div
        className={`relative w-full overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-muted)] ${aspectClass}`}
      >
        {src && !failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-stone-800 via-stone-900 to-slate-950 p-6 text-center text-stone-300">
            <TrainFront className="h-8 w-8 text-amber-400" />
            <span className="mt-2 font-serif text-sm text-stone-200">{alt}</span>
          </div>
        )}
      </div>
      {caption ? (
        <figcaption className="mt-2 font-serif text-xs italic text-[var(--text-muted)]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
