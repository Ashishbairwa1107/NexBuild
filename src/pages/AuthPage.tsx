import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Badge, Button, Card, Input, Select } from '../components/ui';

export function AuthPage() {
  const [params] = useSearchParams();
  const initialMode = params.get('mode') === 'register' ? 'register' : 'login';
  const nextUrl = params.get('next') || '/app/dashboard';

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('intermediate');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const { login, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);
    try {
      const cleanEmail = email.trim();
      if (mode === 'login') {
        await login(cleanEmail, password);
        toast.success('Welcome back to TechMind AI.');
      } else {
        await register({ name: name.trim(), email: cleanEmail, password, experienceLevel });
        toast.success('Account created successfully.');
      }
      navigate(nextUrl, { replace: true });
    } catch (err: any) {
      setFormError(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: 'user' | 'admin') => {
    setMode('login');
    setFormError('');
    if (role === 'admin') {
      setEmail('admin@techmind.ai');
      setPassword('Admin@12345');
    } else {
      setEmail('demo@techmind.ai');
      setPassword('Demo@12345');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto w-full flex items-center justify-between py-2">
        <Link to="/" className="inline-flex items-center gap-2 text-xs text-muted hover:text-slate-900 dark:hover:text-white">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>
        <BrandLogo compact />
      </div>

      <div className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-md space-y-4">
          <div className="text-center space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight">
              {mode === 'login' ? 'Sign in to TechMind AI' : 'Create your workspace'}
            </h1>
            <p className="text-sm text-muted">
              {mode === 'login'
                ? 'Access your projects, prompt studio, architectures, and workflows.'
                : 'One Idea. Every Technology. Smarter Development.'}
            </p>
          </div>

          <Card className="p-6 space-y-5">
            <div className="grid grid-cols-2 p-1 rounded-lg bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => { setMode('login'); setFormError(''); }}
                className={`py-1.5 text-xs font-medium rounded-md transition ${
                  mode === 'login' ? 'bg-white dark:bg-navy-800 shadow-sm text-slate-900 dark:text-white' : 'text-muted'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setFormError(''); }}
                className={`py-1.5 text-xs font-medium rounded-md transition ${
                  mode === 'register' ? 'bg-white dark:bg-navy-800 shadow-sm text-slate-900 dark:text-white' : 'text-muted'
                }`}
              >
                Create Account
              </button>
            </div>

            {formError && (
              <div className="px-3 py-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <Input
                  label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  required
                />
              )}
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
              />
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                required
                minLength={mode === 'register' ? 8 : 1}
              />
              {mode === 'register' && (
                <Select
                  label="Experience Level"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="expert">Expert</option>
                </Select>
              )}
              <Button type="submit" loading={loading} className="w-full">
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </Button>
            </form>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-muted">
                <span>Seeded local demo accounts:</span>
                <Badge tone="blue">Local Dev</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button type="button" size="sm" variant="secondary" onClick={() => fillDemo('user')}>
                  Fill Demo User
                </Button>
                <Button type="button" size="sm" variant="secondary" onClick={() => fillDemo('admin')}>
                  Fill Admin
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
