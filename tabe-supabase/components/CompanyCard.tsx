
import React from 'react';
import { Company } from '../types';
import { Building, User, Phone, Key, Trash2, ArrowLeft, Pencil, ArrowRight } from 'lucide-react';

interface CompanyCardProps {
  company: Company;
  onSelect: (company: Company) => void;
  onDelete: (id: string) => void;
  onEdit: (company: Company) => void;
  t: any;
  lang: string;
}

export const CompanyCard: React.FC<CompanyCardProps> = ({ company, onSelect, onDelete, onEdit, t, lang }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col justify-between hover:shadow-md transition-shadow group relative">
      <div>
        <div className="flex items-start justify-between mb-4">
          <div className="p-3 bg-primary/10 rounded-lg text-primary">
            <Building size={24} />
          </div>
          <div className="flex gap-2">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onEdit(company);
              }}
              className="text-gray-400 hover:text-blue-600 hover:bg-blue-50 p-2 rounded-full transition-colors"
              title={t.editCompany}
            >
              <Pencil size={16} />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDelete(company.id);
              }}
              className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-full transition-colors"
              title={t.delete}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <h3 className="text-xl font-bold text-gray-900 mb-1">{company.name}</h3>
        <div className="flex flex-wrap gap-1 mb-4">
          {company.activities && company.activities.length > 0 ? (
            company.activities.map((act, idx) => (
              <span key={idx} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                {act}
              </span>
            ))
          ) : company.activity ? (
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
              {company.activity}
            </span>
          ) : (
            <span className="text-xs text-gray-400 italic">No activity</span>
          )}
        </div>
        <p className="text-sm text-gray-500 mb-2">{company.services.length} {t.activePlatformCount}</p>

        <div className="space-y-3 text-sm border-t border-gray-100 pt-4">
          <div className="flex items-center gap-3 text-gray-600">
            <User size={16} className="text-gray-400" />
            <span className="font-medium">{company.ownerName}</span>
          </div>
          <div className="flex items-center gap-3 text-gray-600">
            <Phone size={16} className="text-gray-400" />
            <span dir="ltr">{company.mobileNumber}</span>
          </div>
          <div className="bg-gray-50 p-2 rounded border border-gray-100 mt-2">
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <Key size={12} />
              <span>{t.loginCredentials}:</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="font-mono text-gray-700">{company.username}</span>
              <span className="font-mono text-gray-400">••••••</span>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={() => onSelect(company)}
        className="w-full mt-6 bg-gray-900 text-white py-2 rounded-lg font-medium hover:bg-black transition-colors flex items-center justify-center gap-2"
      >
        <span>{t.manageServices}</span>
        {lang === 'ar' ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
      </button>
    </div>
  );
};
