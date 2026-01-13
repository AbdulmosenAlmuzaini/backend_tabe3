
import React from 'react';
import { Violation } from '../types';
import { DocumentPreview } from './DocumentPreview';
import { 
  ShieldAlert, 
  Trash2, 
  Calendar, 
  CreditCard,
  FileText,
  Clock,
  Pencil,
  Scale
} from 'lucide-react';

interface ViolationCardProps {
  violation: Violation;
  readOnly?: boolean;
  onDelete: (id: string) => void;
  onEdit: (violation: Violation) => void;
  t: any;
}

export const ViolationCard: React.FC<ViolationCardProps> = ({ 
  violation, 
  readOnly = false,
  onDelete,
  onEdit,
  t
}) => {
  const getObjectionDays = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 3600 * 24));
  };

  const daysLeft = getObjectionDays(violation.objectionEndDate);
  const isObjectionExpired = daysLeft < 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all hover:shadow-md h-full flex flex-col">
      <div className="bg-red-50 p-4 border-b border-red-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-100 text-red-600 rounded-lg">
            <ShieldAlert size={20} />
          </div>
          <div>
            <h3 className="font-bold text-red-900 text-sm leading-tight">{violation.authority}</h3>
            <p className="text-[10px] text-red-700 font-mono mt-0.5">{t.violationNumber}: {violation.violationNumber}</p>
          </div>
        </div>
        {!readOnly && (
          <div className="flex items-center gap-1">
             <button 
                onClick={() => onEdit(violation)}
                className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-white rounded transition-colors"
             >
                <Pencil size={14} />
             </button>
             <button 
                onClick={() => onDelete(violation.id)}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-white rounded transition-colors"
             >
                <Trash2 size={14} />
             </button>
          </div>
        )}
      </div>

      <div className="p-5 flex-1 space-y-4">
        <div>
          <div className="flex items-center gap-1.5 text-gray-500 mb-1">
            <Scale size={14} className="text-gray-400" />
            <span className="text-xs font-bold">{t.violationClause}</span>
          </div>
          <p className="text-sm text-gray-800 line-clamp-2 min-h-[2.5em]">{violation.violationClause}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-gray-50 pt-4">
          <div>
            <div className="flex items-center gap-1.5 text-gray-500 mb-1">
              <CreditCard size={14} className="text-gray-400" />
              <span className="text-xs font-bold">{t.violationAmount}</span>
            </div>
            <p className="text-lg font-bold text-primary">{violation.amount.toLocaleString()} <span className="text-[10px]">SAR</span></p>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-gray-500 mb-1">
              <Calendar size={14} className="text-gray-400" />
              <span className="text-xs font-bold">{t.violationDate}</span>
            </div>
            <p className="text-sm font-medium text-gray-700 font-mono" dir="ltr">{violation.date}</p>
          </div>
        </div>

        <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
          <div className="flex items-center gap-1.5 text-gray-500 mb-2">
            <Clock size={14} className="text-gray-400" />
            <span className="text-xs font-bold">{t.objectionPeriod}</span>
          </div>
          <div className="flex flex-col gap-1 text-[10px]">
            <div className="flex justify-between">
              <span className="text-gray-400">{t.objectionStart}:</span>
              <span className="font-mono">{violation.objectionStartDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">{t.objectionEnd}:</span>
              <span className="font-mono">{violation.objectionEndDate}</span>
            </div>
          </div>
          <div className={`mt-2 text-center text-[10px] font-bold py-1 rounded ${isObjectionExpired ? 'text-red-600 bg-red-100' : 'text-amber-600 bg-amber-100'}`}>
             {isObjectionExpired ? t.expired : `${t.daysRemaining.replace('{days}', daysLeft)}`}
          </div>
        </div>

        {violation.notes && (
          <div>
            <div className="flex items-center gap-1.5 text-gray-500 mb-1">
              <FileText size={14} className="text-gray-400" />
              <span className="text-xs font-bold">{t.violationNotes}</span>
            </div>
            <p className="text-xs text-gray-500 italic">"{violation.notes}"</p>
          </div>
        )}
      </div>

      <div className="px-5 py-4 border-t border-gray-50 bg-gray-50/30 flex justify-end">
        {violation.attachment ? (
          <DocumentPreview doc={violation.attachment} t={t} />
        ) : (
          <span className="text-gray-300 text-[10px] italic">{t.noSubItems}</span>
        )}
      </div>
    </div>
  );
};
