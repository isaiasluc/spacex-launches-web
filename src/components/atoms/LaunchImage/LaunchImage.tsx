import { useState } from 'react';

export interface LaunchImageProps {
  src: string | null | undefined;
  /** Texto alternativo. Use "" quando a imagem for só decorativa (o título já está ao lado). */
  alt: string;
  className?: string;
}

/**
 * Imagem do lançamento (átomo). Sem URL, ou se a imagem não carregar, mostra um substituto
 * com o ícone de foguete no mesmo espaço, para o layout não pular.
 */
export function LaunchImage({ src, alt, className = '' }: LaunchImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={`flex items-center justify-center bg-placeholder text-ink-soft ${className}`}
      >
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M12 2c3 3 4 7 4 11l-4 4-4-4c0-4 1-8 4-11z" />
          <path d="M8 17l-2 4M16 17l2 4" />
          <circle cx="12" cy="9" r="1.5" />
        </svg>
      </div>
    );
  }

  return (
    <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />
  );
}
