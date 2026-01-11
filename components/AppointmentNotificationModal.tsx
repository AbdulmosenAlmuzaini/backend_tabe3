
import React from 'react';
import { Appointment } from '../types';
import { Calendar, Clock, BellRing, CheckCircle2, AlertTriangle, ArrowRight, ArrowLeft, Siren } from 'lucide-react';

interface AppointmentNotificationModalProps {
  appointment: Appointment;
  onClose: () => void;
  onViewDetails: () => void;
  onUpdateStatus?: (id: string, status: 'confirmed' | 'declined') => void;
  t: any;
  lang: string;
}

export const AppointmentNotificationModal: React.FC<AppointmentNotificationModalProps> = ({ 
  appointment, 
  onClose, 
  onViewDetails,
  onUpdateStatus,
  t,
  lang 
}) => {
  
  // Determine context: Is it urgent (upcoming) or just a pending request?
  const today = new Date();
  
  // Parse appointment Date + Time
  const apptDate = new Date(appointment.date);
  const [hours, minutes] = appointment.time.split(':').map(Number);
  const apptDateTime = new Date(apptDate);
  apptDateTime.setHours(hours, minutes, 0, 0);
  
  const diffTimeMs = apptDateTime.getTime() - today.getTime();
  const diffDays = Math.ceil((apptDate.setHours(0,0,0,0) - new Date().setHours(0,0,0,0)) / (1000 * 60 * 60 * 24));
  const diffMinutes = Math.ceil(diffTimeMs / (1000 * 60));

  const isPending = appointment.status === 'pending';
  // Check if imminent (Next 15 minutes)
  const isImminent = diffMinutes > 0 && diffMinutes <= 15 && diffDays === 0;
  // Check if upcoming (Next 3 days) but not imminent
  const isUpcoming = diffDays >= 0 && diffDays <= 3 && !isImminent;

  let headerColor = 'bg-blue-600';
  let icon = <BellRing className="text-white" size={32} />;
  let title = t.newAppointment;
  let description = t.appointmentAlertDesc;
  let badgeText = '';

  if (isImminent) {
    headerColor = 'bg-red-600';
    icon = <Siren className="text-white animate-pulse" size={32} />;
    title = t.imminentAppointment;
    description = t.imminentAlertDesc;
    badgeText = t.startsIn.replace('{minutes}', diffMinutes);
  } else if (isUpcoming && !isPending) {
    headerColor = 'bg-amber-500';
    icon = <AlertTriangle className="text-white" size={32} />;
    title = t.upcomingAppointment;
    description = t.upcomingAlertDesc;
    
    if (diffDays === 0) badgeText = t.today;
    else if (diffDays === 1) badgeText = t.tomorrow;
    else badgeText = t.daysLeft.replace('{days}', diffDays);

  } else if (isPending) {
    headerColor = 'bg-blue-600';
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-300 relative">
        
        {/* Decorative Header */}
        <div className={`${headerColor} h-32 relative overflow-hidden transition-colors duration-500`}>
           <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
           <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 p-2 bg-white rounded-full">
              <div className={`p-4 rounded-full ${headerColor} shadow-lg transition-colors duration-500`}>
                 {icon}
              </div>
           </div>
        </div>

        <div className="pt-12 pb-6 px-6 text-center">
           <h3 className={`text-xl font-bold mb-2 ${isImminent ? 'text-red-600' : 'text-gray-900'}`}>{title}</h3>
           <p className="text-gray-500 text-sm mb-6">{description}</p>
           
           {/* Details Card */}
           <div className={`bg-gray-50 rounded-xl p-4 border mb-6 text-start ${isImminent ? 'border-red-100 bg-red-50' : 'border-gray-100'}`}>
              <h4 className="font-bold text-gray-800 text-lg mb-3 truncate text-center">{appointment.title}</h4>
              
              <div className="flex justify-between items-center mb-2 pb-2 border-b border-gray-200/50">
                 <div className="flex items-center gap-2 text-gray-600">
                    <Calendar size={16} className={isImminent ? 'text-red-500' : 'text-primary'} />
                    <span dir="ltr" className="text-sm font-medium">{appointment.date}</span>
                 </div>
                 {badgeText && (
                    <span className={`${isImminent ? 'bg-red-600 text-white' : 'bg-amber-100 text-amber-700'} text-xs font-bold px-2 py-0.5 rounded-full animate-in fade-in`}>
                       {badgeText}
                    </span>
                 )}
              </div>
              
              <div className="flex items-center gap-2 text-gray-600">
                 <Clock size={16} className={isImminent ? 'text-red-500' : 'text-primary'} />
                 <span dir="ltr" className="text-sm font-medium">{appointment.time}</span>
              </div>
           </div>

           {/* Actions */}
           <div className="space-y-3">
              {isPending && onUpdateStatus ? (
                 <div className="flex gap-3">
                    <button 
                       onClick={() => { onUpdateStatus(appointment.id, 'confirmed'); onClose(); }}
                       className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-lg text-sm font-bold shadow-md transition-all active:scale-95"
                    >
                       {t.confirm}
                    </button>
                    <button 
                       onClick={() => { onUpdateStatus(appointment.id, 'declined'); onClose(); }}
                       className="flex-1 bg-white border border-red-200 text-red-600 hover:bg-red-50 py-2.5 rounded-lg text-sm font-bold transition-all active:scale-95"
                    >
                       {t.decline}
                    </button>
                 </div>
              ) : (
                 <button 
                    onClick={onViewDetails}
                    className={`w-full text-white py-3 rounded-lg font-bold shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 ${isImminent ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-900 hover:bg-black'}`}
                 >
                    <span>{t.goToAppointments}</span>
                    {lang === 'ar' ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
                 </button>
              )}
              
              <button 
                 onClick={onClose}
                 className="text-gray-400 hover:text-gray-600 text-sm font-medium transition-colors"
              >
                 {t.dismiss}
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
