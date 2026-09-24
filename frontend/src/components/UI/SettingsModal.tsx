import React, { useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import {
  Sun,
  Moon,
  KeyRound,
  ExternalLink,
  Check,
  AlertCircle,
  Shield,
  Sparkles,
  Sliders,
  Palette,
} from 'lucide-react';
import { configureProvider } from '../../services/api';

export interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onKeysUpdated: () => void;
  simulateFailure: boolean;
  onToggleSimulateFailure: (val: boolean) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  isDarkMode,
  onToggleDarkMode,
  onKeysUpdated,
  simulateFailure,
  onToggleSimulateFailure,
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'keys' | 'simulation'>('general');
  const [geminiKey, setGeminiKey] = useState('');
  const [groqKey, setGroqKey] = useState('');
  const [openrouterKey, setOpenrouterKey] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (provider: string, key: string) => {
    if (!key.trim()) return;
    setIsSaving(true);
    setStatusMsg(null);
    try {
      await configureProvider(provider, key.trim());
      setStatusMsg({
        type: 'success',
        text: `Connected ${provider.toUpperCase()} successfully!`,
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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Settings & Workspace Preferences"
      description="Customize appearance, configure AI providers, and adjust routing policy"
      maxWidth="xl"
    >
      <div className="flex flex-col sm:flex-row gap-4 border-t border-[var(--border-subtle)] pt-4">
        {/* Settings Navigation Tabs */}
        <div className="flex sm:flex-col gap-1 sm:w-36 shrink-0 border-b sm:border-b-0 sm:border-r border-[var(--border-subtle)] pb-2 sm:pb-0 sm:pr-2">
          <button
            onClick={() => setActiveTab('general')}
            className={`w-full text-left px-2.5 py-1.5 rounded-sm text-[13px] font-medium transition-colors flex items-center gap-2 ${
              activeTab === 'general'
                ? 'bg-[var(--surface-active)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Appearance</span>
          </button>

          <button
            onClick={() => setActiveTab('keys')}
            className={`w-full text-left px-2.5 py-1.5 rounded-sm text-[13px] font-medium transition-colors flex items-center gap-2 ${
              activeTab === 'keys'
                ? 'bg-[var(--surface-active)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>AI API Keys</span>
          </button>

          <button
            onClick={() => setActiveTab('simulation')}
            className={`w-full text-left px-2.5 py-1.5 rounded-sm text-[13px] font-medium transition-colors flex items-center gap-2 ${
              activeTab === 'simulation'
                ? 'bg-[var(--surface-active)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Routing Policy</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 min-w-0 space-y-4">
          {/* GENERAL / APPEARANCE TAB */}
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                  Color Theme
                </h4>
                <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                  Select your interface theme for comfortable day and night reading.
                </p>

                <div className="grid grid-cols-2 gap-3 mt-3">
                  <button
                    onClick={() => {
                      if (isDarkMode) onToggleDarkMode();
                    }}
                    className={`flex items-center gap-2.5 p-3 rounded-md border text-left transition-all ${
                      !isDarkMode
                        ? 'border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)] bg-[var(--surface-secondary)]'
                        : 'border-[var(--border-default)] hover:border-[var(--border-strong)] bg-[var(--surface-primary)]'
                    }`}
                  >
                    <Sun className="w-4 h-4 text-amber-500" />
                    <div>
                      <span className="block text-[13px] font-medium text-[var(--text-primary)]">
                        Light Mode
                      </span>
                      <span className="text-[11px] text-[var(--text-tertiary)]">
                        Calm ivory & soft grey
                      </span>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      if (!isDarkMode) onToggleDarkMode();
                    }}
                    className={`flex items-center gap-2.5 p-3 rounded-md border text-left transition-all ${
                      isDarkMode
                        ? 'border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)] bg-[var(--surface-secondary)]'
                        : 'border-[var(--border-default)] hover:border-[var(--border-strong)] bg-[var(--surface-primary)]'
                    }`}
                  >
                    <Moon className="w-4 h-4 text-[var(--accent-primary)]" />
                    <div>
                      <span className="block text-[13px] font-medium text-[var(--text-primary)]">
                        Dark Mode
                      </span>
                      <span className="text-[11px] text-[var(--text-tertiary)]">
                        Technical deep charcoal
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)]">
                <h4 className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                  Typography & Design System
                </h4>
                <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                  Rendered with Inter, system-ui, and JetBrains Mono monospace code blocks.
                </p>
              </div>
            </div>
          )}

          {/* AI API KEYS TAB */}
          {activeTab === 'keys' && (
            <div className="space-y-4">
              <div className="p-3 rounded-sm bg-[var(--surface-secondary)] border border-[var(--border-subtle)] text-[12px] text-[var(--text-secondary)] flex items-start gap-2">
                <Shield className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                <span>
                  Keys are stored exclusively in backend memory and never exposed in client bundles.
                </span>
              </div>

              {statusMsg && (
                <div
                  className={`p-2.5 rounded-sm text-[12.5px] flex items-center gap-2 ${
                    statusMsg.type === 'success'
                      ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                      : 'bg-rose-500/10 border border-rose-500/30 text-rose-500'
                  }`}
                >
                  {statusMsg.type === 'success' ? (
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  )}
                  <span>{statusMsg.text}</span>
                </div>
              )}

              <div className="space-y-3">
                {/* Groq Cloud */}
                <div className="p-3 rounded-sm bg-[var(--surface-secondary)] border border-[var(--border-subtle)] space-y-2">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
                      Groq Cloud (LPU Inference)
                    </span>
                    <a
                      href="https://console.groq.com/keys"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-[var(--accent-primary)] hover:underline flex items-center gap-1"
                    >
                      Get Key <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      placeholder="gsk_..."
                      value={groqKey}
                      onChange={(e) => setGroqKey(e.target.value)}
                      className="flex-1 bg-[var(--surface-primary)] border border-[var(--border-default)] rounded px-2.5 py-1 text-[12px] font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                    />
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={isSaving || !groqKey.trim()}
                      onClick={() => handleSave('groq', groqKey)}
                    >
                      Connect
                    </Button>
                  </div>
                </div>

                {/* Google Gemini */}
                <div className="p-3 rounded-sm bg-[var(--surface-secondary)] border border-[var(--border-subtle)] space-y-2">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                      Google Gemini (Flash 1.5 & 2.0)
                    </span>
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-[var(--accent-primary)] hover:underline flex items-center gap-1"
                    >
                      Get Key <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      placeholder="AIzaSy..."
                      value={geminiKey}
                      onChange={(e) => setGeminiKey(e.target.value)}
                      className="flex-1 bg-[var(--surface-primary)] border border-[var(--border-default)] rounded px-2.5 py-1 text-[12px] font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                    />
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={isSaving || !geminiKey.trim()}
                      onClick={() => handleSave('gemini', geminiKey)}
                    >
                      Connect
                    </Button>
                  </div>
                </div>

                {/* OpenRouter */}
                <div className="p-3 rounded-sm bg-[var(--surface-secondary)] border border-[var(--border-subtle)] space-y-2">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                      OpenRouter (Free Models)
                    </span>
                    <a
                      href="https://openrouter.ai/keys"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-[var(--accent-primary)] hover:underline flex items-center gap-1"
                    >
                      Get Key <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      placeholder="sk-or-v1-..."
                      value={openrouterKey}
                      onChange={(e) => setOpenrouterKey(e.target.value)}
                      className="flex-1 bg-[var(--surface-primary)] border border-[var(--border-default)] rounded px-2.5 py-1 text-[12px] font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                    />
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={isSaving || !openrouterKey.trim()}
                      onClick={() => handleSave('openrouter', openrouterKey)}
                    >
                      Connect
                    </Button>
                  </div>
                </div>

                {/* Ollama Local Pre-trained Models */}
                <div className="p-3 rounded-sm bg-[var(--surface-secondary)] border border-[var(--border-subtle)] space-y-2">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                      Ollama (Zero-Key Local Models)
                    </span>
                    <a
                      href="https://ollama.ai"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-[var(--accent-primary)] hover:underline flex items-center gap-1"
                    >
                      Download Ollama <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-[11.5px] text-[var(--text-secondary)] leading-relaxed">
                    Runs open-source pre-trained models (Llama 3.2, Mistral, Qwen 2.5) on your PC with zero accounts or API keys required. Start with: <code className="px-1 py-0.5 rounded bg-[var(--surface-hover)] font-mono text-[10.5px]">ollama run llama3.2</code>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SIMULATION & ROUTING TAB */}
          {activeTab === 'simulation' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                  Failover Simulation
                </h4>
                <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                  Test the resilience of the AI pipeline by artificially simulating provider failure.
                </p>

                <label className="flex items-start gap-3 p-3.5 mt-3 rounded-md bg-[var(--surface-secondary)] border border-[var(--border-subtle)] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={simulateFailure}
                    onChange={(e) => onToggleSimulateFailure(e.target.checked)}
                    className="mt-1 rounded accent-[var(--accent-primary)]"
                  />
                  <div>
                    <span className="text-[13px] font-semibold text-[var(--text-primary)] block">
                      Enable Artificial Primary Failure
                    </span>
                    <p className="text-[12px] text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                      When enabled, ModelFlow will intentionally fail the primary provider to demonstrate zero-downtime automatic failover to the backup model.
                    </p>
                  </div>
                </label>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 pt-3 border-t border-[var(--border-subtle)] flex justify-end">
        <Button size="sm" variant="secondary" onClick={onClose}>
          Done
        </Button>
      </div>
    </Modal>
  );
};
