import React, { useState } from 'react';

const LOGO_URL =
  'https://aitoolse.com/wp-content/uploads/2025/12/Ai-ToolsE-Official-Website-Header-Logo-Light-Theme.png';

export const Footer: React.FC = () => {
  const [logoError, setLogoError] = useState(false);

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <a
              href="https://aitoolse.com/"
              className="inline-flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              {!logoError ? (
                <img
                  src={LOGO_URL}
                  alt="Ai ToolsE"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-9 w-auto object-contain"
                />
              ) : (
                <span className="text-lg font-bold tracking-tight text-slate-900">
                  Ai <span className="text-teal-700">ToolsE</span>
                </span>
              )}
            </a>
            <p className="max-w-md text-sm text-slate-600">
              Free client-side Unicode Bangla typing speed test. All calculations and test
              history run locally inside your browser—no data leaves your device.
            </p>
          </div>

          <nav
            className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-slate-600"
            aria-label="Footer navigation"
          >
            <a
              href="https://aitoolse.com/"
              className="whitespace-nowrap transition-colors hover:text-teal-700 hover:underline hover:underline-offset-4"
            >
              Ai ToolsE Home
            </a>
            <a
              href="https://aitoolse.com/contact/"
              className="whitespace-nowrap transition-colors hover:text-teal-700 hover:underline hover:underline-offset-4"
            >
              Contact us
            </a>
            <a
              href="https://aitoolse.com/blog/"
              className="whitespace-nowrap transition-colors hover:text-teal-700 hover:underline hover:underline-offset-4"
            >
              Blog
            </a>
            <a
              href="https://aitoolse.com/category/ai-tools-use-guide/"
              className="whitespace-nowrap transition-colors hover:text-teal-700 hover:underline hover:underline-offset-4"
            >
              Ai Tools Use Guide
            </a>
            <a
              href="https://aitoolse.com/#tools"
              className="whitespace-nowrap transition-colors hover:text-teal-700 hover:underline hover:underline-offset-4"
            >
              Explorer Tools
            </a>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Ai ToolsE. All rights reserved.</p>
          <p>Unicode Bangla Typing Speed Test · Local Browser Storage Only</p>
        </div>
      </div>
    </footer>
  );
};
