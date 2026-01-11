
import React, { useState } from 'react';
import { Employee } from '../types';
import { DocumentPreview } from './DocumentPreview';
import { 
  User, 
  MapPin, 
  Briefcase, 
  Plus, 
  Trash2, 
  Calendar, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  CreditCard,
  FileBadge,
  FileText,
  ChevronDown,
  ChevronUp,
  CircleDollarSign
} from 'lucide-react';

interface EmployeeCardProps {
  employee: Employee;
  readOnly?: boolean;
  onDeleteEmployee: (id: string) => void;
  onAddDocument: (employeeId: string) => void;
  onDeleteDocument: (employeeId: string, docId: string) => void;
  t: any;
}

export const EmployeeCard: React.FC<EmployeeCardProps> = ({ 
  employee, 
  readOnly = false,
  onDeleteEmployee,
  onAddDocument,
  onDeleteDocument,
  t
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 3600 * 24));
  };

  const getStatusColor = (endDate: string) => {
    const days = getDaysRemaining(endDate);
    if (days < 0) return 'text-red-600 bg-red-50 border-red-200';
    if (days < 30) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-green-600 bg-green-50 border-green-200';
  };

  const getStatusIcon = (endDate: string) => {
    const days = getDaysRemaining(endDate);
    if (days < 0) return <XCircle size={14} />;
    if (days < 30) return <AlertTriangle size={14} />;
    return <CheckCircle2 size={14} />;
  };

  const getStatusText = (endDate: string) => {
    const days = getDaysRemaining(endDate);
    if (days < 0) return t.expired;
    if (days < 30) return t.daysRemaining.replace('{days}', days);
    return t.active;
  };

  const getDocIcon = (type: string) => {
    switch (type) {
      case 'iqama': return <CreditCard size={16} />;
      case 'passport': return <FileBadge size={16} />;
      case 'contract': return <Briefcase size={16} />;
      default: return <FileText size={16} />;
    }
  };

  const getDocLabel = (type: string) => {
    return t.docTypes[type] || t.docTypes.other;
  };

  // Calculate overall status (if any document is expired)
  const hasExpired = employee.documents.some(d => getDaysRemaining(d.endDate) < 0);
  const hasWarning = employee.documents.some(d => {
      const days = getDaysRemaining(d.endDate);
      return days >= 0 && days < 30;
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all hover:shadow-md">
      <div className="p-4 flex items-center gap-4">
        {/* Avatar */}
        <div className="relative">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 border border-gray-200 overflow-hidden">
            {employee.photo ? (
                <img src={employee.photo} alt={employee.name} className="w-full h-full object-cover" />
            ) : (
                <User size={32} />
            )}
            </div>
            {(hasExpired || hasWarning) && (
                <div className={`absolute -top-1 -right-1 rtl:right-auto rtl:-left-1 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white ${hasExpired ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'}`}>
                    {hasExpired ? <XCircle size={12} /> : <AlertTriangle size={12} />}
                </div>
            )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-900 text-lg truncate">{employee.name}</h3>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500 mt-1">
             <span className="flex items-center gap-1">
                <Briefcase size={14} />
                {employee.jobTitle}
             </span>
             <span className="flex items-center gap-1">
                <MapPin size={14} />
                {employee.nationality}
             </span>
             {employee.salaryAmount && (
               <span className="flex items-center gap-1 text-primary font-medium">
                  <CircleDollarSign size={14} />
                  {employee.salaryAmount.toLocaleString()}
               </span>
             )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
            <button 
                onClick={() => setIsExpanded(!isExpanded)}
                className={`p-2 rounded-lg transition-colors ${isExpanded ? 'bg-gray-100 text-gray-800' : 'text-gray-400 hover:bg-gray-50'}`}
            >
                {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>
        </div>
      </div>

      {/* Expanded Content: Documents */}
      {isExpanded && (
        <div className="border-t border-gray-100 bg-gray-50/50 p-4">
            <div className="flex justify-between items-center mb-3">
                <h4 className="font-bold text-gray-700 text-sm">{t.documents}</h4>
                {!readOnly && (
                    <button 
                        onClick={() => onAddDocument(employee.id)}
                        className="text-xs flex items-center gap-1 bg-white border border-gray-200 px-2 py-1 rounded hover:border-primary hover:text-primary transition-colors"
                    >
                        <Plus size={12} />
                        {t.addDocument}
                    </button>
                )}
            </div>

            <div className="space-y-2">
                {employee.documents.length === 0 ? (
                    <div className="text-center py-4 text-gray-400 text-sm italic">
                       {t.noSubItems}
                    </div>
                ) : (
                    employee.documents.map(doc => (
                        <div key={doc.id} className="bg-white p-3 rounded-lg border border-gray-100 flex items-center justify-between group">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${getStatusColor(doc.endDate).replace('text-', 'bg-').replace('bg-', 'bg-opacity-10 ')}`}>
                                    {getDocIcon(doc.type)}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-gray-800 text-sm">{doc.name}</span>
                                        <span className="text-[10px] bg-gray-100 px-1.5 rounded text-gray-500">{getDocLabel(doc.type)}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                                        <span className="font-mono">{doc.number}</span>
                                        <span className={`flex items-center gap-1 ${getStatusColor(doc.endDate).split(' ')[0]}`}>
                                            <Calendar size={10} />
                                            {doc.endDate}
                                            <span className="text-[10px] opacity-75">({getStatusText(doc.endDate)})</span>
                                        </span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                                {doc.document && <DocumentPreview doc={doc.document} t={t} />}
                                {!readOnly && (
                                    <button 
                                        onClick={() => onDeleteDocument(employee.id, doc.id)}
                                        className="p-1.5 text-gray-400 hover:text-red-500 rounded transition-colors"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {!readOnly && (
                <div className="mt-4 pt-3 border-t border-gray-200/50 text-end">
                    <button 
                        onClick={() => onDeleteEmployee(employee.id)}
                        className="text-red-500 text-xs hover:underline"
                    >
                        {t.delete}
                    </button>
                </div>
            )}
        </div>
      )}
    </div>
  );
};
