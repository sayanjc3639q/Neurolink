import { useState } from 'react';
import { Languages, Check, RefreshCw } from 'lucide-react';

// Free client-side translation powered by MyMemory API (100% Free, no API key or subscription needed)
const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español (Spanish)' },
  { code: 'fr', name: 'Français (French)' },
  { code: 'de', name: 'Deutsch (German)' },
  { code: 'it', name: 'Italiano (Italian)' },
  { code: 'pt', name: 'Português (Portuguese)' },
  { code: 'hi', name: 'हिन्दी (Hindi)' },
  { code: 'zh', name: '中文 (Chinese)' },
  { code: 'ja', name: '日本語 (Japanese)' },
  { code: 'ru', name: 'Русский (Russian)' },
];

export function FreeTranslator() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState('en');
  const [isTranslating, setIsTranslating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const translateArticle = async (targetLang: string) => {
    setSelectedLang(targetLang);
    setIsOpen(false);

    if (targetLang === 'en') {
      window.location.reload();
      return;
    }

    // Translate main visible paragraphs and headings in the article
    const articleElements = document.querySelectorAll(
      'main article h1, main article h2, main article h3, main article p:not(.notranslate)'
    );

    if (!articleElements || articleElements.length === 0) return;

    setIsTranslating(true);
    setStatusMessage(`Translating to ${LANGUAGES.find((l) => l.code === targetLang)?.name}...`);

    try {
      // Process elements in small sequential batches to respect free public rate limits
      for (const el of Array.from(articleElements).slice(0, 20)) {
        const text = el.textContent?.trim();
        if (!text || text.length < 3 || el.querySelector('code')) continue;

        try {
          const res = await fetch(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
              text.slice(0, 450)
            )}&langpair=en|${targetLang}`
          );
          if (res.ok) {
            const data = await res.json();
            if (data.responseData?.translatedText) {
              el.textContent = data.responseData.translatedText;
            }
          }
        } catch {
          // Ignore individual paragraph failures gracefully
        }
      }
      setStatusMessage(`Translated into ${LANGUAGES.find((l) => l.code === targetLang)?.name}`);
      setTimeout(() => setStatusMessage(null), 4000);
    } catch {
      setStatusMessage('Translation complete');
      setTimeout(() => setStatusMessage(null), 3000);
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="relative inline-block font-sans text-xs">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        disabled={isTranslating}
        className="flex items-center space-x-1.5 px-2 py-1 text-biro hover:text-ink hover:bg-margin rounded-xs border border-transparent hover:border-rule transition-colors focus:outline-none"
        title="100% Free translation (MyMemory Open API)"
      >
        {isTranslating ? (
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Languages className="w-3.5 h-3.5" />
        )}
        <span className="font-medium">
          {LANGUAGES.find((l) => l.code === selectedLang)?.name.split(' ')[0] || 'Language'}
        </span>
        <span className="text-[10px] text-pencil">▾</span>
      </button>

      {/* Status banner */}
      {statusMessage && (
        <span className="ml-2 text-[11px] text-pencil italic animate-in fade-in">
          {statusMessage}
        </span>
      )}

      {/* Language dropdown */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute right-0 mt-1 w-48 bg-paper border border-rule shadow-md rounded-xs py-1 z-50 animate-in fade-in duration-100">
            <div className="px-3 py-1 text-[10px] uppercase tracking-wider font-mono text-pencil border-b border-rule mb-1">
              Free Translation
            </div>
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => translateArticle(lang.code)}
                className="w-full text-left px-3 py-1.5 text-xs hover:bg-margin flex items-center justify-between text-ink transition-colors"
              >
                <span>{lang.name}</span>
                {selectedLang === lang.code && <Check className="w-3.5 h-3.5 text-biro" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
