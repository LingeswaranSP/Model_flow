import React, { useState, useEffect } from 'react';
import { Mail, Lock, User as UserIcon, Eye, EyeOff, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import { Modal } from '../UI/Modal';
import { Button } from '../UI/Button';
import { useAuth } from '../../context/AuthContext';

export interface AuthModalProps {
  onSuccessToast?: (msg: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onSuccessToast }) => {
  const {
    isAuthModalOpen,
    closeAuthModal,
    authModalMode,
    setAuthModalMode,
    login,
    register,
  } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Reset form when modal opens or mode changes
  useEffect(() => {
    if (isAuthModalOpen) {
      setErrorMessage(null);
      setName('');
      setEmail('');
      setPassword('');
      setShowPassword(false);
    }
  }, [isAuthModalOpen, authModalMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validation
    if (!email || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }
    if (authModalMode === 'register' && !name.trim()) {
      setErrorMessage('Please enter your name.');
      return;
    }

    setIsLoading(true);
    try {
      if (authModalMode === 'login') {
        await login(email, password);
        onSuccessToast?.('Signed in successfully.');
      } else {
        await register(name.trim(), email, password);
        onSuccessToast?.('Account created and signed in.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const isLogin = authModalMode === 'login';

  return (
    <Modal
      isOpen={isAuthModalOpen}
      onClose={closeAuthModal}
      maxWidth="md"
      showCloseButton={true}
    >
      <div className="p-6">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[var(--surface-active)] border border-[var(--border-default)] mb-3 text-[var(--accent-primary)] shadow-subtle">
            <Sparkles className="w-5 h-5" />
          </div>
          <h2 className="text-[20px] font-semibold tracking-tight text-[var(--text-primary)]">
            {isLogin ? 'Welcome back to ModelFlow' : 'Create your ModelFlow account'}
          </h2>
          <p className="text-[13px] text-[var(--text-secondary)] mt-1.5 max-w-sm mx-auto leading-relaxed">
            {isLogin
              ? 'Sign in to access your synchronized chat sessions, provider analytics, and preferences.'
              : 'Join ModelFlow to orchestrate AI models with intelligent multi-model routing and cost optimization.'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 p-1 bg-[var(--surface-hover)] border border-[var(--border-subtle)] rounded-md mb-5 text-[13px] font-medium">
          <button
            type="button"
            onClick={() => {
              setErrorMessage(null);
              setAuthModalMode('login');
            }}
            className={`py-1.5 rounded transition-all duration-150 ${
              isLogin
                ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] shadow-xs font-semibold'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setErrorMessage(null);
              setAuthModalMode('register');
            }}
            className={`py-1.5 rounded transition-all duration-150 ${
              !isLogin
                ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] shadow-xs font-semibold'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[13px] flex items-start gap-2.5 animate-in fade-in duration-150">
            <span className="font-medium shrink-0">Error:</span>
            <span className="flex-1 leading-snug">{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {!isLogin && (
            <div>
              <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-tertiary)]">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ada Lovelace"
                  className="w-full pl-9 pr-3 py-2 text-[13px] bg-[var(--surface-primary)] border border-[var(--border-default)] rounded-md text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)] focus:ring-1 focus:ring-[var(--accent-primary)] transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-tertiary)]">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-9 pr-3 py-2 text-[13px] bg-[var(--surface-primary)] border border-[var(--border-default)] rounded-md text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)] focus:ring-1 focus:ring-[var(--accent-primary)] transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-tertiary)]">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isLogin ? 'Enter your password' : 'At least 6 characters'}
                className="w-full pl-9 pr-10 py-2 text-[13px] bg-[var(--surface-primary)] border border-[var(--border-default)] rounded-md text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-primary)] focus:ring-1 focus:ring-[var(--accent-primary)] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full justify-center text-[13px] font-semibold py-2.5 h-10 shadow-sm"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              {isLogin ? 'Sign In to Workspace' : 'Create Workspace Account'}
            </Button>
          </div>
        </form>

        {/* Security Note & Guest Dismiss */}
        <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex flex-col items-center gap-3">
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-tertiary)]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Encrypted with SHA-256 PBKDF2 & JWT Bearer token</span>
          </div>

          <button
            type="button"
            onClick={closeAuthModal}
            className="text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline-offset-4 hover:underline transition-colors"
          >
            Continue as Guest without signing in
          </button>
        </div>
      </div>
    </Modal>
  );
};
