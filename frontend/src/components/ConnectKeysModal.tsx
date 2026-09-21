import React, { useState } from 'react';
import { X, KeyRound, ExternalLink, Check, AlertCircle, Shield, Sparkles } from 'lucide-react';
import { configureProvider } from '../services/api';

interface ConnectKeysModalProps {
  isOpen: boolean;
  onClose: () => void;
  onKeysUpdated: () => void;
}

export const ConnectKeysModal: React.FC<ConnectKeysModalProps> = ({
  isOpen,
  onClose,
  onKeysUpdated,
}) => {
  const [geminiKey, setGeminiKey] = useState('');
  const [groqKey, setGroqKey] = useState('');
  const [openrouterKey, setOpenrouterKey] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleSave = async (provider: string, key: string) => {
    if (!key.trim()) return;
    setIsSaving(true);
    setStatusMsg(null);
    try {
      await configureProvider(provider, key.trim());
      setStatusMsg({
        type: 'success',
        text: `Successfully connected ${provider.toUpperCase()}! ModelFlow will now route real queries to live models.`,
      });
      onKeysUpdated();
    } catch (err: any) {
      setStatusMsg({
        type: 'error',
        text: err.message || `Failed to activate ${provider}`,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="bg-[#12121a] border border-[#262638] rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#20202e] pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Connect Free AI API Keys</h3>
              <p className="text-xs text-zinc-400">Activate live inference from Google Gemini, Groq, or OpenRouter</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Security Notice */}
        <div className="p-3 rounded-xl bg-indigo-950/20 border border-indigo-500/20 text-xs text-zinc-300 flex items-start gap-2.5">
          <Shield className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Backend-Only Security:</strong> API keys are held exclusively in backend server memory. They are never exposed in client bundles or logged.
          </p>
        </div>

        {/* Status Message */}
        {statusMsg && (
          <div
            className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
              statusMsg.type === 'success'
                ? 'bg-emerald-950/40 border border-emerald-500/40 text-emerald-300'
                : 'bg-rose-950/40 border border-rose-500/40 text-rose-300'
            }`}
          >
            {statusMsg.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* Providers Input List */}
        <div className="space-y-4 text-xs">
          {/* 1. Groq Cloud */}
          <div className="space-y-1.5 p-3 rounded-xl bg-[#0e0e15] border border-[#1e1e2c]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                Groq Cloud (Llama 3.1 8B / 3.3 70B)
              </span>
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-cyan-400 hover:underline flex items-center gap-1"
              >
                Get Free Groq Key
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="flex gap-2">
              <input
                type="password"
                placeholder="gsk_..."
                value={groqKey}
                onChange={(e) => setGroqKey(e.target.value)}
                className="flex-1 bg-[#14141e] border border-[#2a2a3c] rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
              />
              <button
                type="button"
                disabled={isSaving || !groqKey.trim()}
                onClick={() => handleSave('groq', groqKey)}
                className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-medium transition-all"
              >
                Connect
              </button>
            </div>
          </div>

          {/* 2. Google Gemini */}
          <div className="space-y-1.5 p-3 rounded-xl bg-[#0e0e15] border border-[#1e1e2c]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                Google Gemini (Flash 1.5 & 2.0)
              </span>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-indigo-400 hover:underline flex items-center gap-1"
              >
                Get Free Gemini Key
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="flex gap-2">
              <input
                type="password"
                placeholder="AIzaSy..."
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                className="flex-1 bg-[#14141e] border border-[#2a2a3c] rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
              />
              <button
                type="button"
                disabled={isSaving || !geminiKey.trim()}
                onClick={() => handleSave('gemini', geminiKey)}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-medium transition-all"
              >
                Connect
              </button>
            </div>
          </div>

          {/* 3. OpenRouter */}
          <div className="space-y-1.5 p-3 rounded-xl bg-[#0e0e15] border border-[#1e1e2c]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                OpenRouter (Free Models)
              </span>
              <a
                href="https://openrouter.ai/keys"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-purple-400 hover:underline flex items-center gap-1"
              >
                Get OpenRouter Key
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="flex gap-2">
              <input
                type="password"
                placeholder="sk-or-v1-..."
                value={openrouterKey}
                onChange={(e) => setOpenrouterKey(e.target.value)}
                className="flex-1 bg-[#14141e] border border-[#2a2a3c] rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-purple-500 font-mono"
              />
              <button
                type="button"
                disabled={isSaving || !openrouterKey.trim()}
                onClick={() => handleSave('openrouter', openrouterKey)}
                className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-medium transition-all"
              >
                Connect
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-[#20202e] text-xs">
          <span className="text-zinc-500 text-[11px]">Or set keys in `.env` anytime</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-medium transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
