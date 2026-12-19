import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onStartTyping: () => void;
}

const PORTAL_LINKS = [
  { label: 'Contact us', href: 'https://aitoolse.com/contact/' },
  { label: 'Blog', href: 'https://aitoolse.com/blog/' },
  {
    label: 'Ai Tools Use Guide',
    href: 'https://aitoolse.com/category/ai-tools-use-guide/',
  },
  { label: 'Explorer Tools', href: 'https://aitoolse.com/#tools' },
] as const;

const LOGO_URL =
  'https://aitoolse.com/wp-content/uploads/2025/12/Ai-ToolsE-Official-Website-Header-Logo-Light-Theme.png';

export const Header: React.FC<HeaderProps> = ({ onStartTyping }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Logo */}
        <a
          href="https://aitoolse.com/"
          className="flex shrink-0 items-center whitespace-nowrap rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          aria-label="Ai ToolsE Home"
        >
          {!logoError ? (
            <img
              src={LOGO_URL}
              alt="Ai ToolsE"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-10 w-auto object-contain"
            />
          ) : (
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Ai <span className="text-teal-700">ToolsE</span>
            </span>
          )}
        </a>

        {/* Zone 2: Desktop Portal Navigation */}
        <nav
          className="hidden items-center gap-6 md:flex"
          aria-label="Primary portal navigation"
        >
          {PORTAL_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 text-sm font-medium text-slate-600 transition-colors hover:text-teal-700 hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Toggle */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onStartTyping}
            className="hidden whitespace-nowrap shrink-0 cursor-pointer rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:inline-flex"
          >
            Start Typing
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-portal-menu"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-portal-menu"
          className="border-t border-slate-200 bg-white px-4 py-4 md:hidden"
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile portal navigation">
            {PORTAL_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-teal-700"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onStartTyping();
              }}
              className="mt-2 w-full cursor-pointer rounded-lg bg-teal-700 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-teal-800"
            >
              Start Typing Test
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
