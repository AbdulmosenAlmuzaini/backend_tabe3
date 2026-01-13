
import React, { useState } from 'react';
import { Building2, KeyRound, User, Lock, Loader2 } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (email: string, password: string, isRegistering?: boolean) => Promise<boolean>;
  onForgotPassword: () => void;
  error?: string;
  successMessage?: string;
  t: any;
  lang: string;
  onLanguageChange?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onForgotPassword, error, successMessage, t, lang, onLanguageChange }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await onLogin(email, password, isRegistering);
    setIsLoading(false);
  };

  // Helper to handle toggle if parent passed the function (App.tsx passes it as 'toggleLanguage' in the render block usually, checking how App.tsx implements it)
  // Based on previous file content, App.tsx renders: <LoginScreen ... /> inside a wrapper that has the toggle button separate.
  // Wait, in the previous App.tsx provided, the toggle button was *outside* LoginScreen component in the render return.
  // However, for best UI, we should render the toggle here or passed down.
  // Looking at App.tsx provided previously:
  // It renders: <div className="absolute top-4..."> <button onClick={toggleLanguage} ... /> </div> <LoginScreen ... />
  // So LoginScreen DOES NOT contain the button currently. 
  // I will LEAVE this file as is regarding the button logic, but I will likely need to update App.tsx where LoginScreen is instantiated to change the button THERE.
  // actually, looking at the previous file content for LoginScreen.tsx provided in prompt:
  // It DOES NOT have the button inside it. The button is in App.tsx wrapping LoginScreen.
  // So I will make no changes to this specific file's internal logic regarding the button, 
  // but I will verify if I need to add props if I decide to move the button inside.
  // For now, I will modify App.tsx to change the appearance of the button overlaying the login screen.

  // Re-reading: "These are the existing files in the app... components/LoginScreen.tsx". 
  // The previous output shows LoginScreen.tsx content. It is a standard form.
  // The App.tsx handles the overlay button. 
  // Therefore, I will NOT change LoginScreen.tsx, I will change App.tsx.

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="bg-primary p-8 text-center">
          <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <Building2 size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">{t.appName}</h1>
          <p className="text-blue-100 text-sm">{t.appDescription}</p>
        </div>

        <div className="p-8">
          <div className="flex justify-center mb-6 bg-gray-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setIsRegistering(false)}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${!isRegistering ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {t.loginTitle || "تسجيل الدخول"}
            </button>
            <button
              type="button"
              onClick={() => setIsRegistering(true)}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${isRegistering ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {t.register || "إنشاء حساب"}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.email}</label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 ltr:right-auto ltr:left-0 pr-3 ltr:pr-0 ltr:pl-3 flex items-center pointer-events-none text-gray-400">
                  <User size={18} />
                </div>
                <input
                  type="email"
                  required
                  className="block w-full pr-10 pl-3 ltr:pl-10 ltr:pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  placeholder={t.email}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={50}
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5">
                <label className="block text-sm font-medium text-gray-700">{t.password}</label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 ltr:right-auto ltr:left-0 pr-3 ltr:pr-0 ltr:pl-3 flex items-center pointer-events-none text-gray-400">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  required
                  className="block w-full pr-10 pl-3 ltr:pl-10 ltr:pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  maxLength={100}
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-red-600"></div>
                {error}
              </div>
            )}

            {successMessage && !error && (
              <div className="bg-green-50 text-green-600 text-sm p-3 rounded-lg flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-600"></div>
                {successMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary hover:bg-teal-800 text-white font-bold py-3 rounded-lg shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  <KeyRound size={20} />
                  {isRegistering ? (t.createAccount || "إنشاء حساب") : t.loginButton}
                </>
              )}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={onForgotPassword}
                className="text-sm text-gray-500 hover:text-primary transition-colors font-medium hover:underline"
              >
                {t.forgotPassword}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-gray-400">{t.version} 2.0.0 &copy; 2024</p>
          </div>
        </div>
      </div>
    </div>
  );
};
