
import React, { useState, useEffect } from 'react';
import { Service, SubItem } from '../types';
import { DocumentPreview } from './DocumentPreview';
import { 
  Building2, 
  ChevronDown, 
  ChevronUp, 
  Plus, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  Calendar,
  Pencil,
  Clock,
  Trash2
} from 'lucide-react';

interface ServiceCardProps {
  service: Service;
  viewMode?: 'list' | 'grid';
  readOnly?: boolean;
  onAddSubItem: (serviceId: string) => void;
  onDeleteService: (serviceId: string) => void;
  onDeleteSubItem: (serviceId: string, itemId: string) => void;
  onEditService: (service: Service) => void;
  onEditSubItem: (serviceId: string, item: SubItem) => void;
  t: any;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ 
  service, 
  viewMode = 'list',
  readOnly = false,
  onAddSubItem, 
  onDeleteService, 
  onDeleteSubItem,
  onEditService,
  onEditSubItem,
  t
}) => {
  const [isExpanded, setIsExpanded] = useState(viewMode === 'list');

  // Sync expansion state when view mode changes
  useEffect(() => {
    setIsExpanded(viewMode === 'list');
  }, [viewMode]);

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

  const serviceStatusColor = service.endDate ? getStatusColor(service.endDate) : '';
  const serviceStatusIcon = service.endDate ? getStatusIcon(service.endDate) : null;
  const serviceStatusText = service.endDate ? getStatusText(service.endDate) : '';

  const isGrid = viewMode === 'grid';

  return (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-visible transition-all hover:shadow-md ${isGrid ? 'flex flex-col h-full' : 'mb-6'}`}>
      {/* Header */}
      <div className={`bg-gray-50 p-4 border-b border-gray-200 flex ${isGrid ? 'flex-col items-start gap-4' : 'flex-col md:flex-row md:items-center justify-between gap-4'} relative`}>
        
        <div className={`flex items-center gap-3 ${isGrid ? 'w-full' : ''}`}>
          <div className={`bg-primary/10 rounded-lg text-primary flex items-center justify-center overflow-hidden flex-shrink-0 border border-primary/10 ${isGrid ? 'w-14 h-14' : 'w-12 h-12'}`}>
            {service.logo ? (
              <img src={service.logo} alt={service.name} className="w-full h-full object-cover" />
            ) : (
              <Building2 size={isGrid ? 28 : 24} />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className={`font-bold text-gray-800 flex items-center gap-2 ${isGrid ? 'text-xl flex-wrap' : 'text-lg'}`}>
              <span className="truncate">{service.name}</span>
              {service.endDate && (
                <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${serviceStatusColor} ${isGrid ? 'mt-1' : ''}`}>
                  {serviceStatusIcon}
                  <span>{serviceStatusText}</span>
                </div>
              )}
            </h3>
            
            <div className={`flex flex-wrap items-center gap-2 mt-1 ${isGrid ? 'text-xs' : ''}`}>
              <span className="text-xs text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">{service.category}</span>
              {service.startDate && service.endDate && (
                <span className="text-xs text-gray-500 flex items-center gap-1 px-1">
                   <Calendar size={12} className="text-gray-400" />
                   {service.startDate} - {service.endDate}
                </span>
              )}
               {service.dueDate && (
                <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full flex items-center gap-1 border border-amber-100 font-medium">
                   <Clock size={12} />
                   {t.dueDate}: {service.dueDate}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className={`flex flex-wrap items-center gap-3 text-sm ${isGrid ? 'w-full justify-between border-t border-gray-200 pt-3 mt-1' : ''}`}>
          
          <div className="flex items-center gap-2">
             {service.document && <DocumentPreview doc={service.document} t={t} />}
             
             {!readOnly && (
               <button 
                 onClick={() => onEditService(service)}
                 className="p-1.5 hover:bg-gray-200 rounded-full text-gray-500 transition-colors"
                 title={t.editService}
               >
                 <Pencil size={18} />
               </button>
             )}
          </div>

          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className={`flex items-center gap-1 text-gray-500 hover:text-gray-700 text-xs font-medium px-2 py-1 rounded hover:bg-gray-100 transition-colors ${!isExpanded && isGrid ? 'bg-gray-100' : ''}`}
          >
            {isExpanded ? (
               <>
                 <span className={isGrid ? "inline" : "hidden"}>{t.hide}</span>
                 <ChevronUp size={20} />
               </>
            ) : (
               <>
                 <span className={isGrid ? "inline" : "hidden"}>{t.details} ({service.items.length})</span>
                 <ChevronDown size={20} />
               </>
            )}
          </button>
        </div>
      </div>

      {/* Content (Sub-items) */}
      {isExpanded && (
        <div className={`p-4 bg-white ${isGrid ? 'flex-1 flex flex-col' : ''}`}>
          <div className={`space-y-3 ${isGrid ? 'flex-1' : ''}`}>
            {service.items.length === 0 ? (
              <div className="text-center py-6 text-gray-400 border-2 border-dashed border-gray-100 rounded-lg">
                <span className="block text-sm">{t.noSubItems}</span>
                {!readOnly && <span className="text-[10px] text-gray-300">{t.addSubItemsDesc}</span>}
              </div>
            ) : (
              service.items.map((item) => (
                <div key={item.id} className={`flex ${isGrid ? 'flex-col gap-2' : 'flex-col md:flex-row items-start md:items-center justify-between'} p-3 rounded-lg border border-gray-100 hover:border-primary/30 hover:bg-blue-50/30 transition-colors group`}>
                  
                  {/* Left Side: Info */}
                  <div className="flex items-start gap-3 w-full">
                    <div className="mt-1 text-gray-400 group-hover:text-primary transition-colors">
                      <FileText size={16} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-medium text-gray-800 text-sm truncate" title={item.name}>{item.name}</h4>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar size={10} />
                          {item.endDate}
                        </span>
                        <span className={`flex items-center gap-1 ${getStatusColor(item.endDate).split(' ')[0]}`}>
                           {getStatusText(item.endDate)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Side: Actions */}
                  <div className={`flex items-center gap-2 ${isGrid ? 'w-full justify-between pt-2 border-t border-gray-50/50 mt-1' : 'mt-3 md:mt-0 w-full md:w-auto justify-between md:justify-end'}`}>
                     
                    {!isGrid && (
                      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(item.endDate)}`}>
                        {getStatusIcon(item.endDate)}
                        <span>{getStatusText(item.endDate)}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 mr-auto md:mr-0 rtl:mr-auto rtl:md:mr-0 ltr:ml-auto ltr:md:ml-0">
                       {item.document ? (
                         <DocumentPreview doc={item.document} t={t} />
                       ) : (
                         <span className="text-gray-300 text-[10px] italic px-1">{t.noSubItems}</span>
                       )}

                       {!readOnly && (
                         <div className="flex items-center gap-1">
                           <button 
                              onClick={() => onEditSubItem(service.id, item)}
                              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                              title={t.edit}
                           >
                              <Pencil size={14} />
                           </button>
                           <button 
                              onClick={() => onDeleteSubItem(service.id, item.id)}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                              title={t.delete}
                           >
                              <Trash2 size={14} />
                           </button>
                         </div>
                       )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {!readOnly && (
            <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center">
              <button 
                onClick={() => onDeleteService(service.id)}
                className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1 px-2 py-1 rounded hover:bg-red-50 transition-colors"
              >
                {t.delete}
              </button>
              <button 
                onClick={() => onAddSubItem(service.id)}
                className={`flex items-center gap-1.5 bg-gray-800 hover:bg-black text-white rounded-lg text-xs transition-colors shadow-sm ${isGrid ? 'px-3 py-1.5' : 'px-4 py-2'}`}
              >
                <Plus size={14} />
                {t.addSubItem}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
