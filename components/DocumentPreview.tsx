
import React, { useState } from 'react';
import { DocumentAttachment } from '../types';
import { FileText, X, Download } from 'lucide-react';

interface DocumentPreviewProps {
  doc: DocumentAttachment;
  t: any;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({ doc, t }) => {
  const [isOpen, setIsOpen] = useState(false);
  const isImage = doc.type.startsWith('image/');
  
  return (
    <>
      <button 
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(true);
        }}
        className="flex items-center gap-1.5 text-gray-600 hover:text-primary hover:bg-primary/5 px-2.5 py-1.5 rounded-lg transition-all text-xs font-medium group border border-gray-200 hover:border-primary/20 bg-white shadow-sm"
        title={t.viewDoc}
      >
        <FileText size={14} className="text-gray-400 group-hover:text-primary transition-colors" />
        <span>{t.viewDoc}</span>
      </button>
       
       {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setIsOpen(false)}>
           <div 
             className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200" 
             onClick={e => e.stopPropagation()}
           >
              {/* Header */}
              <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50/50">
                <div className="flex items-center gap-3 overflow-hidden">
                    <div className="p-2 bg-primary/10 text-primary rounded-lg flex-shrink-0">
                        <FileText size={20} />
                    </div>
                    <div className="min-w-0">
                        <h3 className="font-bold text-gray-900 truncate max-w-md text-start leading-tight">{doc.name}</h3>
                        <p className="text-xs text-gray-500 text-start mt-1" dir="ltr">{doc.dateAdded.split('T')[0]}</p>
                    </div>
                </div>
                <button 
                  onClick={() => setIsOpen(false)} 
                  className="p-2 hover:bg-red-50 hover:text-red-500 rounded-full text-gray-400 transition-colors flex-shrink-0"
                >
                  <X size={24} />
                </button>
              </div>
              
              {/* Content */}
              <div className="flex-1 overflow-hidden bg-gray-100 p-4 relative flex items-center justify-center">
                 {isImage ? (
                    <div className="w-full h-full flex items-center justify-center overflow-auto">
                        <img src={doc.url} alt={doc.name} className="max-w-full max-h-full object-contain shadow-sm rounded-lg" />
                    </div>
                 ) : (
                    doc.url === '#' ? (
                        <div className="flex flex-col items-center justify-center text-gray-400 p-8 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50">
                            <FileText size={48} className="mb-4 text-gray-300" />
                            <p className="font-bold text-gray-500">Demo File</p>
                            <p className="text-xs mt-1">Cannot preview demo files, please upload a real file.</p>
                        </div>
                    ) : (
                        <iframe 
                            src={doc.url} 
                            className="w-full h-full rounded-lg shadow-sm border border-gray-200 bg-white"
                            title={doc.name}
                        />
                    )
                 )}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-gray-100 bg-white flex justify-between items-center flex-shrink-0 gap-4">
                 <div className="text-xs text-gray-400 font-mono hidden sm:block">
                    {doc.type}
                 </div>
                 <a 
                   href={doc.url} 
                   download={doc.name}
                   className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-gray-900 text-white px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-black transition-all active:scale-95 shadow-sm"
                   onClick={(e) => e.stopPropagation()}
                 >
                   <Download size={18} />
                   <span>{t.downloadDoc}</span>
                 </a>
              </div>
           </div>
        </div>
      )}
    </>
  );
};
