
import React from 'react';
import { Appointment, UserRole } from '../types';
import { Calendar, Clock, CheckCircle2, XCircle, AlertCircle, Trash2, Plus, Briefcase } from 'lucide-react';

interface AppointmentsListProps {
  appointments: Appointment[];
  role: UserRole;
  onAddAppointment?: () => void;
  onUpdateStatus?: (id: string, status: 'confirmed' | 'declined') => void;
  onDeleteAppointment?: (id: string) => void;
  t: any;
}

export const AppointmentsList: React.FC<AppointmentsListProps> = ({ 
  appointments, 
  role, 
  onAddAppointment, 
  onUpdateStatus, 
  onDeleteAppointment,
  t 
}) => {
  
  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'confirmed':
        return (
          <span className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
            <CheckCircle2 size={14} /> {t.statusConfirmed}
          </span>
        );
      case 'declined':
        return (
          <span className="flex items-center gap-1 bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold">
            <XCircle size={14} /> {t.statusDeclined}
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-bold">
            <AlertCircle size={14} /> {t.statusPending}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Actions (Admin Only) */}
      {role === 'admin' && onAddAppointment && (
        <div className="flex justify-end">
          <button 
            onClick={onAddAppointment}
            className="flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-5 py-2.5 rounded-lg shadow-md transition-all font-medium text-sm"
          >
            <Plus size={18} />
            {t.scheduleAppointment}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {appointments.length > 0 ? (
          appointments.map(apt => (
            <div key={apt.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex flex-col hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
                  <Briefcase size={24} />
                </div>
                {getStatusBadge(apt.status)}
              </div>

              <h3 className="font-bold text-lg text-gray-900 mb-1">{apt.title}</h3>
              
              <div className="space-y-2 mt-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-gray-400" />
                  <span dir="ltr" className="font-medium">{apt.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-gray-400" />
                  <span dir="ltr" className="font-medium">{apt.time}</span>
                </div>
              </div>

              {apt.notes && (
                <div className="mt-4 pt-4 border-t border-gray-100 text-sm text-gray-500 italic">
                  "{apt.notes}"
                </div>
              )}

              <div className="mt-auto pt-6 flex gap-3">
                {role === 'user' && apt.status === 'pending' && onUpdateStatus && (
                  <>
                    <button 
                      onClick={() => onUpdateStatus(apt.id, 'confirmed')}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-xs font-bold transition-colors"
                    >
                      {t.confirm}
                    </button>
                    <button 
                      onClick={() => onUpdateStatus(apt.id, 'declined')}
                      className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 py-2 rounded-lg text-xs font-bold transition-colors"
                    >
                      {t.decline}
                    </button>
                  </>
                )}
                
                {role === 'admin' && onDeleteAppointment && (
                  <button 
                    onClick={() => onDeleteAppointment(apt.id)}
                    className="flex-1 flex items-center justify-center gap-2 text-red-500 hover:bg-red-50 py-2 rounded-lg text-xs font-bold transition-colors border border-transparent hover:border-red-100"
                  >
                    <Trash2 size={14} />
                    {t.delete}
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
             <div className="mx-auto h-12 w-12 text-gray-400 mb-3 bg-gray-50 rounded-full flex items-center justify-center">
                <Calendar size={24} />
             </div>
             <h3 className="text-lg font-medium text-gray-900">{t.noAppointments}</h3>
             {role === 'admin' && <p className="text-gray-500 text-sm mt-1">{t.addAppointmentDesc}</p>}
          </div>
        )}
      </div>
    </div>
  );
};
