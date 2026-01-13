
import React from 'react';
import { GovernmentPlatform } from '../types';
import { ExternalLink, Plus, Trash2, Globe } from 'lucide-react';

interface GovPlatformsGridProps {
  platforms: GovernmentPlatform[];
  isAdmin: boolean;
  onAdd?: () => void;
  onDelete?: (id: string) => void;
  t: any; // Translation object
}

export const GovPlatformsGrid: React.FC<GovPlatformsGridProps> = ({ platforms, isAdmin, onAdd, onDelete, t }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in duration-300">
      
      {/* Add Button - Only for Admin */}
      {isAdmin && onAdd && (
        <button 
          onClick={onAdd}
          className="flex flex-col items-center justify-center gap-3 bg-white border-2 border-dashed border-gray-300 rounded-xl p-8 hover:border-primary hover:bg-gray-50 transition-all group h-full min-h-[160px]"
        >
          <div className="p-3 bg-gray-100 rounded-full text-gray-400 group-hover:bg-primary group-hover:text-white transition-colors">
            <Plus size={24} />
          </div>
          <span className="font-medium text-gray-500 group-hover:text-primary">{t.addPlatform}</span>
        </button>
      )}

      {/* Platforms List */}
      {platforms.map(platform => (
        <div key={platform.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col justify-between hover:shadow-md transition-all group relative">
          
          {isAdmin && onDelete && (
            <button 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDelete(platform.id);
              }}
              className="absolute top-4 left-4 ltr:right-4 ltr:left-auto text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
              title={t.delete}
            >
              <Trash2 size={18} />
            </button>
          )}

          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Globe size={28} />
            </div>
          </div>

          <div>
            <h3 className="font-bold text-lg text-gray-900 mb-1">{platform.name}</h3>
            <p className="text-sm text-gray-500 line-clamp-2 min-h-[2.5em]">
              {platform.description || t.platformDesc}
            </p>
          </div>

          <a 
            href={platform.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="mt-6 flex items-center justify-center gap-2 w-full bg-gray-900 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-primary transition-colors"
          >
            <span>{t.visitPlatform}</span>
            <ExternalLink size={16} />
          </a>
        </div>
      ))}
    </div>
  );
};
