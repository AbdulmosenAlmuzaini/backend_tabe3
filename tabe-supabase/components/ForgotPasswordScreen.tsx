
import React, { useState, useEffect } from 'react';
import { Mail, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle, Loader2, Lock, KeyRound, X, ExternalLink } from 'lucide-react';
import { sendPasswordResetEmail } from '../services/emailService';

interface ForgotPasswordScreenProps {
  onBackToLogin: () => void;
  onResetPassword: (email: string, newPass: string) => Promise<boolean>;
  adminEmail: string;
  t: any;
  lang: string;
}

export const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({ onBackToLogin, onResetPassword, adminEmail, t, lang }) => {
  // Steps: 
  // 1. request: Enter email
  // 2. emailSent: Show "Check your inbox" message
  // 3. reset: Enter new password (accessed via link)
  // 4. success: Done
  const [step, setStep] = useState<'request' | 'emailSent' | 'reset' | 'success'>('request');
  
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Simulation State
  const [showNotification, setShowNotification] = useState(false);

  // Step 1: Request Link
  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !email.includes('@')) {
      setError('Invalid email'); // Should use T but keeping simple validation
      return;
    }

    setIsLoading(true);

    // Check if it's the Admin email to send a real email
    if (email === adminEmail) {
      // In a real app, you would generate a secure token here.
      // For this demo, we use the current URL with a visual cue.
      const resetLink = window.location.href + '#reset-password'; 
      
      const emailSent = await sendPasswordResetEmail(email, resetLink, 'Admin User');
      
      if (emailSent) {
        setIsLoading(false);
        setStep('emailSent');
        // Do NOT show the simulated notification toast for admin if real email sent
        return; 
      }
      // If email failed (e.g. no config), fall through to simulation
    }

    // Fallback Simulation (for non-admin or failed config)
    setTimeout(() => {
      setIsLoading(false);
      setStep('emailSent');
      
      // Show simulated email notification with the LINK
      setShowNotification(true);
    }, 1500);
  };

  // Step 2: Handle "Clicking the link" in the email
  const handleSimulateLinkClick = () => {
    setShowNotification(false);
    setStep('reset');
  };

  // Step 3: Submit New Password
  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 4) {
      setError('Password too short');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    
    // Call parent handler to update data
    const success = await onResetPassword(email, newPassword);
    
    setIsLoading(false);

    if (success) {
      setStep('success');
    } else {
      setError('Error updating password');
    }
  };

  // Auto-hide notification (give user enough time to click)
  useEffect(() => {
    if (showNotification) {
      const timer = setTimeout(() => setShowNotification(false), 20000); 
      return () => clearTimeout(timer);
    }
  }, [showNotification]);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-300 relative">
        
        <div className="p-8">
          {/* Back Button */}
          {step !== 'success' && (
            <button 
              onClick={onBackToLogin}
              className="absolute top-6 left-6 ltr:right-auto ltr:left-6 rtl:left-6 rtl:right-auto text-gray-400 hover:text-gray-600 transition-colors"
            >
              {lang === 'ar' ? <ArrowRight size={24} /> : <ArrowLeft size={24} />}
            </button>
          )}

          <div className="text-center mb-8 mt-2">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${step === 'success' ? 'bg-green-100 text-green-600' : 'bg-primary/10 text-primary'}`}>
              {step === 'request' && <KeyRound size={32} />}
              {step === 'emailSent' && <Mail size={32} />}
              {step === 'reset' && <Lock size={32} />}
              {step === 'success' && <CheckCircle2 size={32} />}
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              {step === 'request' && t.fpTitle}
              {step === 'emailSent' && t.emailSentTitle}
              {step === 'reset' && t.resetTitle}
              {step === 'success' && t.successTitle}
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              {step === 'request' && t.fpSubtitle}
              {step === 'emailSent' && t.emailSentDesc}
              {step === 'reset' && t.resetSubtitle}
              {step === 'success' && t.successDesc}
            </p>
          </div>

          {/* Form Step 1: Request */}
          {step === 'request' && (
            <form onSubmit={handleRequestReset} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.email}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 ltr:right-auto ltr:left-0 pr-3 ltr:pr-0 ltr:pl-3 flex items-center pointer-events-none text-gray-400">
                    <Mail size={18} />
                  </div>
                  <input
                    type="email"
                    required
                    className="block w-full pr-10 pl-3 ltr:pl-10 ltr:pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg flex items-center gap-2">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gray-900 hover:bg-black text-white font-bold py-3 rounded-lg shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : t.sendLink}
              </button>
            </form>
          )}

          {/* Step 2: Email Sent Confirmation */}
          {step === 'emailSent' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
               <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-center">
                  <p className="text-blue-800 font-medium text-sm">
                    {lang === 'ar' ? `أرسلنا رابطاً إلى` : `We sent a link to`} <span className="font-bold dir-ltr">{email}</span>
                  </p>
               </div>
               
               <div className="flex flex-col gap-3">
                 <button
                   onClick={() => setStep('request')}
                   className="w-full text-gray-500 font-medium py-2 hover:text-gray-800 text-sm"
                 >
                   {t.resend}
                 </button>
               </div>
            </div>
          )}

          {/* Form Step 3: Reset Password */}
          {step === 'reset' && (
            <form onSubmit={handleResetSubmit} className="space-y-5 animate-in fade-in slide-in-from-bottom-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.newPassword}</label>
                <input
                  type="password"
                  required
                  className="block w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.confirmPassword}</label>
                <input
                  type="password"
                  required
                  className="block w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg flex items-center gap-2">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-primary hover:bg-teal-800 text-white font-bold py-3 rounded-lg shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : t.savePassword}
              </button>
            </form>
          )}

          {/* Step 4: Success */}
          {step === 'success' && (
            <div className="space-y-6 animate-in zoom-in">
              <div className="bg-green-50 text-green-800 p-4 rounded-xl text-sm text-center border border-green-100">
                 {t.successDesc}
              </div>
              <button
                onClick={onBackToLogin}
                className="w-full bg-gray-900 hover:bg-black text-white font-bold py-3 rounded-lg shadow-md transition-all active:scale-95"
              >
                {t.backToLogin}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Simulated Email Notification Toast with Link (Only shown for non-admin simulation) */}
      {showNotification && (
        <div className="fixed bottom-6 left-6 ltr:right-6 ltr:left-auto z-[60] animate-in slide-in-from-bottom-10 fade-in duration-500 max-w-sm w-full">
          <div className="bg-white border-s-4 border-primary shadow-2xl rounded-e-lg rounded-s-none overflow-hidden ring-1 ring-black/5">
            <div className="p-5">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="bg-primary/10 p-2 rounded-full">
                     <Mail className="h-5 w-5 text-primary" aria-hidden="true" />
                  </div>
                </div>
                <div className="ms-3 w-0 flex-1 pt-1">
                  <p className="text-sm font-bold text-gray-900">New Email</p>
                  <p className="mt-1 text-sm text-gray-500">
                    Password Reset for <span className="font-medium text-gray-800">{email}</span>.
                  </p>
                  
                  {/* The Magic Link Button */}
                  <button 
                    onClick={handleSimulateLinkClick}
                    className="mt-3 w-full bg-gray-900 hover:bg-black text-white text-xs font-bold py-2 px-4 rounded flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>{t.resetTitle}</span>
                    <ExternalLink size={12} />
                  </button>
                  
                  <p className="mt-2 text-[10px] text-gray-400 text-center">
                    (Simulation)
                  </p>
                </div>
                <div className="ms-4 flex-shrink-0 flex">
                  <button
                    className="bg-white rounded-md inline-flex text-gray-400 hover:text-gray-500 focus:outline-none"
                    onClick={() => setShowNotification(false)}
                  >
                    <span className="sr-only">Close</span>
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
