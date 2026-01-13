
import React, { useState, useEffect } from 'react';
import { Lock, Mail, CheckCircle2, AlertCircle, ShieldCheck, Save, Loader2, Send, X, BellRing, User, Flag, Tag, Layers, Trash2, Plus, Landmark } from 'lucide-react';

interface AdminProfile {
  username: string;
  password: string;
  email: string;
  isEmailVerified: boolean;
}

interface AdminSettingsProps {
  profile: AdminProfile;
  onUpdateProfile: (newProfile: AdminProfile) => void;
  nationalities: string[];
  categories: string[];
  activities: string[];
  authorities: string[];
  onAddNationality: (name: string) => void;
  onDeleteNationality: (name: string) => void;
  onAddCategory: (name: string) => void;
  onDeleteCategory: (name: string) => void;
  onAddActivity: (name: string) => void;
  onDeleteActivity: (name: string) => void;
  onAddAuthority: (name: string) => void;
  onDeleteAuthority: (name: string) => void;
  t: any;
}

const ItemList = ({ items, onDelete, icon: Icon, placeholder, title, addLabel, emptyMessage, onAdd, newItemValue, onNewItemChange }: any) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemValue.trim()) return;
    onAdd(newItemValue.trim());
    onNewItemChange('');
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 text-primary rounded-lg">
            <Icon size={20} />
          </div>
          <h3 className="font-bold text-gray-800">{title}</h3>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
        <input
          type="text"
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all"
          value={newItemValue}
          onChange={e => onNewItemChange(e.target.value)}
          placeholder={placeholder}
          maxLength={50}
          autoComplete="off"
        />
        <button type="submit" className="bg-primary text-white px-4 py-2 rounded-lg font-bold hover:bg-teal-800 transition-colors flex items-center gap-1">
          <Plus size={18} />
          {addLabel}
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {items.length > 0 ? (
          items.map((item: string, idx: number) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100 group hover:border-primary/30 transition-all">
              <span className="text-sm font-medium text-gray-700">{item}</span>
              <button
                onClick={() => onDelete(item)}
                className="text-gray-300 hover:text-red-500 p-1 rounded transition-colors"
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        ) : (
          <div className="col-span-full py-8 text-center text-gray-400 italic text-sm">
            {emptyMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export const AdminSettings: React.FC<AdminSettingsProps> = ({
  profile,
  onUpdateProfile,
  nationalities,
  categories,
  activities,
  authorities,
  onAddNationality,
  onDeleteNationality,
  onAddCategory,
  onDeleteCategory,
  onAddActivity,
  onDeleteActivity,
  onAddAuthority,
  onDeleteAuthority,
  t
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'account' | 'nationalities' | 'categories' | 'activities' | 'authorities'>('account');

  // Forms State
  const [newItemName, setNewItemName] = useState('');

  // Password Change State
  const [currentPassInput, setCurrentPassInput] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passMessage, setPassMessage] = useState({ type: '', text: '' });

  // Email Verification State
  const [emailInput, setEmailInput] = useState(profile.email);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [verificationMessage, setVerificationMessage] = useState({ type: '', text: '' });
  const [showNotification, setShowNotification] = useState(false);


  // Handle Password Change
  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPassMessage({ type: '', text: '' });
    if (currentPassInput !== profile.password) { setPassMessage({ type: 'error', text: 'Current password incorrect' }); return; }
    if (newPass.length < 4) { setPassMessage({ type: 'error', text: 'New password too short' }); return; }
    if (newPass !== confirmPass) { setPassMessage({ type: 'error', text: 'Passwords do not match' }); return; }
    onUpdateProfile({ ...profile, password: newPass });
    setPassMessage({ type: 'success', text: t.successDesc });
    setCurrentPassInput(''); setNewPass(''); setConfirmPass('');
  };

  const handleSendCode = () => {
    setVerificationMessage({ type: '', text: '' });
    if (!emailInput || !emailInput.includes('@')) { setVerificationMessage({ type: 'error', text: 'Invalid email' }); return; }
    setIsSendingCode(true);
    setTimeout(() => {
      const code = Math.floor(1000 + Math.random() * 9000).toString();
      setGeneratedOtp(code); setIsSendingCode(false); setShowOtpInput(true); setShowNotification(true);
      setVerificationMessage({ type: 'info', text: `${t.emailSentTitle} ${emailInput}` });
    }, 2000);
  };

  const handleVerifyOtp = () => {
    if (otpInput === generatedOtp) {
      onUpdateProfile({ ...profile, email: emailInput, isEmailVerified: true });
      setShowOtpInput(false); setGeneratedOtp(null); setVerificationMessage({ type: 'success', text: t.verified }); setShowNotification(false);
    } else { setVerificationMessage({ type: 'error', text: 'Invalid Code' }); }
  };

  useEffect(() => {
    if (showNotification) {
      const timer = setTimeout(() => setShowNotification(false), 15000);
      return () => clearTimeout(timer);
    }
  }, [showNotification]);



  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300 relative">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">{t.accountSettings}</h2>
        <p className="text-gray-500">{t.settingsSubtitle}</p>
      </div>

      {/* Sub Navigation */}
      <div className="flex bg-gray-100 p-1 rounded-xl w-full sm:w-fit overflow-x-auto whitespace-nowrap">
        <button onClick={() => setActiveSubTab('account')} className={`px-5 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeSubTab === 'account' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <User size={16} /> {t.accountSettings}
        </button>
        <button onClick={() => setActiveSubTab('nationalities')} className={`px-5 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeSubTab === 'nationalities' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <Flag size={16} /> {t.nationalitiesTitle}
        </button>
        <button onClick={() => setActiveSubTab('activities')} className={`px-5 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeSubTab === 'activities' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <Tag size={16} /> {t.activities}
        </button>
        <button onClick={() => setActiveSubTab('categories')} className={`px-5 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeSubTab === 'categories' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <Layers size={16} /> {t.categories}
        </button>
        <button onClick={() => setActiveSubTab('authorities')} className={`px-5 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeSubTab === 'authorities' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <Landmark size={16} /> {t.authorities}
        </button>
      </div>

      {activeSubTab === 'account' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Password Section */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100">
              <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Lock size={20} /></div>
              <h3 className="font-bold text-gray-800">{t.changePassword}</h3>
            </div>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">{t.currentPassword}</label><input type="password" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={currentPassInput} onChange={e => setCurrentPassInput(e.target.value)} maxLength={100} autoComplete="current-password" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">{t.newPassword}</label><input type="password" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={newPass} onChange={e => setNewPass(e.target.value)} maxLength={100} autoComplete="new-password" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">{t.confirmPassword}</label><input type="password" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} maxLength={100} autoComplete="new-password" /></div>
              {passMessage.text && <div className={`text-sm p-3 rounded-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-1 ${passMessage.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>{passMessage.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}{passMessage.text}</div>}
              <button type="submit" className="w-full bg-gray-900 hover:bg-black text-white py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 shadow-sm"><Save size={18} />{t.savePassword}</button>
            </form>
          </div>

          {/* Email Verification Section */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100">
              <div className={`p-2 rounded-lg transition-colors ${profile.isEmailVerified ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}><ShieldCheck size={20} /></div>
              <h3 className="font-bold text-gray-800">{t.emailVerification}</h3>
            </div>
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-600 border border-gray-100">{t.emailSentDesc}</div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">{t.email}</label><div className="relative"><div className="absolute inset-y-0 right-0 ltr:right-auto ltr:left-0 pr-3 ltr:pr-0 ltr:pl-3 flex items-center pointer-events-none text-gray-400"><Mail size={18} /></div><input type="email" className={`w-full pr-10 pl-3 ltr:pl-10 ltr:pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all disabled:bg-gray-100 disabled:text-gray-500 ${profile.isEmailVerified ? 'border-green-300 bg-green-50' : 'border-gray-300'}`} value={emailInput} onChange={e => setEmailInput(e.target.value)} disabled={profile.isEmailVerified || showOtpInput} placeholder="admin@company.com" maxLength={100} autoComplete="email" />{profile.isEmailVerified && <CheckCircle2 className="absolute left-3 ltr:right-3 ltr:left-auto top-2.5 text-green-500" size={18} />}</div></div>
              {verificationMessage.text && <div className={`text-sm p-3 rounded-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-1 ${verificationMessage.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : verificationMessage.type === 'info' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>{verificationMessage.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}{verificationMessage.text}</div>}
              {!profile.isEmailVerified && !showOtpInput && (<button onClick={handleSendCode} disabled={isSendingCode} className="w-full bg-primary hover:bg-teal-800 text-white py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-70 disabled:cursor-not-allowed">{isSendingCode ? (<><Loader2 className="animate-spin" size={18} />{t.analyzing}</>) : (<><Send size={18} />{t.sendVerification}</>)}</button>)}
              {showOtpInput && (<div className="animate-in fade-in slide-in-from-top-2 p-4 bg-gray-50 rounded-xl border border-gray-100"><label className="block text-sm font-medium text-gray-700 mb-2 text-center">Enter Code</label><div className="flex gap-2"><input type="text" className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none font-mono text-center tracking-[0.5em] text-lg font-bold" value={otpInput} onChange={e => setOtpInput(e.target.value)} placeholder="____" maxLength={4} autoFocus /><button onClick={handleVerifyOtp} className="bg-green-600 hover:bg-green-700 text-white px-6 rounded-lg font-medium transition-colors shadow-sm">{t.verify}</button></div></div>)}
              {profile.isEmailVerified && <div className="text-center py-3 text-green-700 font-bold flex items-center justify-center gap-2 border border-green-200 bg-green-50 rounded-lg shadow-sm"><ShieldCheck size={24} />{t.verified}</div>}
            </div>
          </div>
        </div>
      ) : activeSubTab === 'nationalities' ? (
        <ItemList
          items={nationalities}
          onDelete={onDeleteNationality}
          icon={Flag}
          placeholder={t.countryName}
          title={t.nationalitiesTitle}
          addLabel={t.addNationality}
          emptyMessage={t.noNationalities}
          onAdd={onAddNationality}
          newItemValue={newItemName}
          onNewItemChange={setNewItemName}
        />
      ) : activeSubTab === 'activities' ? (
        <ItemList
          items={activities}
          onDelete={onDeleteActivity}
          icon={Tag}
          placeholder={t.activityName}
          title={t.activities}
          addLabel={t.addActivity}
          emptyMessage={t.noActivities}
          onAdd={onAddActivity}
          newItemValue={newItemName}
          onNewItemChange={setNewItemName}
        />
      ) : activeSubTab === 'authorities' ? (
        <ItemList
          items={authorities}
          onDelete={onDeleteAuthority}
          icon={Landmark}
          placeholder={t.authorityName}
          title={t.authorities}
          addLabel={t.addAuthority}
          emptyMessage={t.noAuthorities}
          onAdd={onAddAuthority}
          newItemValue={newItemName}
          onNewItemChange={setNewItemName}
        />
      ) : (
        <ItemList
          items={categories}
          onDelete={onDeleteCategory}
          icon={Layers}
          placeholder={t.categoryName}
          title={t.categories}
          addLabel={t.addCategory}
          emptyMessage={t.noCategories}
          onAdd={onAddCategory}
          newItemValue={newItemName}
          onNewItemChange={setNewItemName}
        />
      )}

      {/* Simulated Email Notification Toast */}
      {showNotification && (
        <div className="fixed bottom-6 left-6 ltr:right-6 ltr:left-auto z-50 animate-in slide-in-from-bottom-5 fade-in duration-500 max-w-sm w-full">
          <div className="bg-white border-s-4 border-blue-500 shadow-2xl rounded-e-lg rounded-s-none overflow-hidden ring-1 ring-black/5">
            <div className="p-4"><div className="flex items-start"><div className="flex-shrink-0"><BellRing className="h-6 w-6 text-blue-500" aria-hidden="true" /></div><div className="ms-3 w-0 flex-1 pt-0.5"><p className="text-sm font-bold text-gray-900">New Email</p><p className="mt-1 text-sm text-gray-500">Your code is: <span className="font-bold text-gray-900 text-lg bg-yellow-100 px-1 rounded">{generatedOtp}</span></p><p className="mt-2 text-xs text-gray-400">(Simulation)</p></div><div className="ms-4 flex-shrink-0 flex"><button className="bg-white rounded-md inline-flex text-gray-400 hover:text-gray-500 focus:outline-none" onClick={() => setShowNotification(false)}><span className="sr-only">Close</span><X className="h-5 w-5" aria-hidden="true" /></button></div></div></div>
          </div>
        </div>
      )}
    </div>
  );
};
