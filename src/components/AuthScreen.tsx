import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const errorText = (message: string): string => {
    const m = message.toLowerCase();
    if (m.includes('invalid login')) return 'Неверный email или пароль.';
    if (m.includes('already registered') || m.includes('already exists')) return 'Этот email уже зарегистрирован.';
    if (m.includes('password')) return 'Пароль должен содержать минимум 6 символов.';
    if (m.includes('username')) return 'Это имя пользователя уже занято.';
    if (m.includes('rate limit')) return 'Слишком много попыток. Попробуйте позже.';
    return 'Что-то пошло не так. Попробуйте ещё раз.';
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);

    if (mode === 'register') {
      const clean = username.trim();
      if (clean.length < 3) {
        setError('Имя пользователя — минимум 3 символа.');
        setBusy(false);
        return;
      }
      const { data: taken } = await supabase
        .from('profiles')
        .select('id')
        .ilike('username', clean)
        .maybeSingle();
      if (taken) {
        setError('Это имя пользователя уже занято.');
        setBusy(false);
        return;
      }
      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { username: clean } },
      });
      if (signUpError) {
        setError(errorText(signUpError.message));
        setBusy(false);
        return;
      }
      await supabase.auth.signInWithPassword({ email: email.trim(), password });
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError(errorText(signInError.message));
        setBusy(false);
        return;
      }
    }
    setBusy(false);
  };

  return (
    <div className="min-h-dvh bg-neutral-950 flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-teal-500 flex items-center justify-center mb-4 shadow-lg shadow-teal-500/20">
            <Send size={30} className="text-neutral-950 -ml-0.5 mt-0.5" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-wide">SOSOK</h1>
          <p className="text-neutral-400 mt-2 text-sm">
            {mode === 'login' ? 'Войдите, чтобы продолжить' : 'Создайте новый аккаунт'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="username" className="block text-sm text-neutral-300 mb-1.5">
                Имя пользователя
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="например, алекс_м"
                autoComplete="username"
                required
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-white placeholder-neutral-600 focus:outline-none focus:border-teal-500 transition-colors"
              />
            </div>
          )}
          <div>
            <label htmlFor="email" className="block text-sm text-neutral-300 mb-1.5">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-white placeholder-neutral-600 focus:outline-none focus:border-teal-500 transition-colors"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm text-neutral-300 mb-1.5">
              Пароль
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={6}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-white placeholder-neutral-600 focus:outline-none focus:border-teal-500 transition-colors"
            />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-teal-500 hover:bg-teal-400 disabled:opacity-50 text-neutral-950 font-semibold rounded-xl py-3 transition-colors"
          >
            {busy ? 'Подождите…' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>

        <button
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setError(null);
          }}
          className="w-full text-center text-neutral-400 hover:text-teal-400 text-sm mt-6 transition-colors"
        >
          {mode === 'login' ? 'Нет аккаунта? Зарегистрируйтесь' : 'Уже есть аккаунт? Войти'}
        </button>
      </div>
    </div>
  );
}
