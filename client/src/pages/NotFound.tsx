import { Link } from 'wouter';

/**
 * 404 Not Found Page - Retro 8-Bit Style
 */
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-retro-dark grid-bg">
      <div className="container max-w-2xl text-center">
        {/* 404 Error Code */}
        <h1 className="text-retro-green mb-6 text-7xl md:text-9xl">404</h1>

        {/* Error Message */}
        <h2 className="text-retro-green-light text-2xl md:text-3xl mb-4 font-mono">
          PAGE NOT FOUND
        </h2>

        {/* Description */}
        <p className="text-retro-green-light text-sm md:text-base mb-8 leading-relaxed max-w-md mx-auto">
          The page you're looking for seems to have been lost in the digital void.
          It might have been deleted, moved, or never existed in the first place.
        </p>

        {/* Retro ASCII Art */}
        <div className="mb-8 text-retro-green text-xs font-mono whitespace-pre overflow-x-auto">
          {`
  ┌─────────────────┐
  │  ERROR 404      │
  │  NOT FOUND      │
  │  ▓▓▓▓▓▓▓▓▓▓▓▓▓  │
  └─────────────────┘
          `}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/">
            <a className="btn-retro">
              RETURN HOME
            </a>
          </Link>
          <Link href="/blog">
            <a className="btn-retro-outline">
              BROWSE BLOG
            </a>
          </Link>
        </div>

        {/* Footer Message */}
        <p className="mt-12 text-retro-cyan text-xs font-mono">
          &gt; ERROR CODE: 404 | STATUS: PIXEL LOST
        </p>
      </div>
    </div>
  );
}
