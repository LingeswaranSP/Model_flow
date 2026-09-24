import React, { useState, useEffect } from 'react';
import { Copy, Check } from 'lucide-react';
import Prism from 'prismjs';

// Load common language grammars
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-yaml';

export interface CodeBlockProps {
  language: string;
  code: string;
  showLineNumbers?: boolean;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  language,
  code,
  showLineNumbers = true,
}) => {
  const [copied, setCopied] = useState(false);

  const cleanLang = (language || 'plaintext').toLowerCase().trim();
  const grammar = Prism.languages[cleanLang] || Prism.languages.plaintext;

  const highlightedCode = React.useMemo(() => {
    try {
      return Prism.highlight(code, grammar, cleanLang);
    } catch {
      return code;
    }
  }, [code, cleanLang, grammar]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = code.split('\n');

  return (
    <div className="my-3.5 rounded-sm overflow-hidden border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-subtle group">
      {/* Code Header Bar */}
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-[var(--surface-secondary)] border-b border-[var(--border-subtle)] text-[12px] font-mono text-[var(--text-secondary)] select-none">
        <span className="font-medium text-[var(--text-secondary)]">
          {cleanLang || 'code'}
        </span>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[11.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-all duration-150"
          title="Copy code to clipboard"
          aria-label="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              <span className="text-emerald-500">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code Body with line numbers */}
      <div className="relative overflow-x-auto text-[13px] font-mono leading-relaxed p-3.5 bg-[var(--surface-primary)]">
        {showLineNumbers && lines.length > 1 ? (
          <div className="flex">
            {/* Line numbers column */}
            <div
              className="select-none pr-3.5 text-right text-[var(--text-tertiary)] opacity-60 border-r border-[var(--border-subtle)] mr-3.5"
              aria-hidden="true"
            >
              {lines.map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            {/* Code content */}
            <pre className="flex-1 m-0 p-0 overflow-visible bg-transparent">
              <code
                className={`language-${cleanLang}`}
                dangerouslySetInnerHTML={{ __html: highlightedCode }}
              />
            </pre>
          </div>
        ) : (
          <pre className="m-0 p-0 overflow-visible bg-transparent">
            <code
              className={`language-${cleanLang}`}
              dangerouslySetInnerHTML={{ __html: highlightedCode }}
            />
          </pre>
        )}
      </div>
    </div>
  );
};
