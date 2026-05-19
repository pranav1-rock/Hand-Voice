import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Activity } from 'lucide-react';

export const AuthScreen: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login, signup } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await signup(email, password, name);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen bg-bg-main flex items-center justify-center font-sans text-text-main p-4">
      <div className="max-w-md w-full bg-bg-card border border-border-main rounded-2xl p-8 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
        <div className="flex justify-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-primary/20 text-primary flex items-center justify-center border border-primary/30">
            <Activity className="w-6 h-6" />
          </div>
        </div>
        
        <h2 className="text-3xl font-bold text-center mb-2 tracking-tight">
          AirPilot AI
        </h2>
        <p className="text-text-dim text-center mb-8 text-sm">
          {isLogin ? 'Welcome back to your workspace.' : 'Create an account to start flying.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-text-dim uppercase tracking-wider mb-1">Name</label>
              <input 
                type="text" 
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-bg-main border border-border-main rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors text-text-main"
                placeholder="John Doe"
              />
            </div>
          )}
          
          <div>
            <label className="block text-xs font-semibold text-text-dim uppercase tracking-wider mb-1">Email</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-bg-main border border-border-main rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors text-text-main"
              placeholder="pilot@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-dim uppercase tracking-wider mb-1">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-bg-main border border-border-main rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors text-text-main"
              placeholder="••••••••"
            />
          </div>

          {error && <div className="text-error text-sm font-medium p-3 bg-error/10 border border-error/20 rounded-lg">{error}</div>}

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full mt-6 bg-primary hover:bg-primary-hover text-white font-medium py-3 rounded-xl transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-text-dim hover:text-primary text-sm font-medium transition-colors"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
};
