
import React from 'react';
import { Individual } from '../types';
import {
    User,
    Phone,
    MapPin,
    Calendar,
    Mail,
    Pencil,
    Trash2,
    Search,
    Plus,
    Users
} from 'lucide-react';

interface IndividualsListProps {
    individuals: Individual[];
    onAdd: () => void;
    onEdit: (individual: Individual) => void;
    onDelete: (id: string) => void;
    t: any;
}

export const IndividualsList: React.FC<IndividualsListProps> = ({
    individuals,
    onAdd,
    onEdit,
    onDelete,
    t
}) => {
    const [searchTerm, setSearchTerm] = React.useState('');

    const filtered = individuals.filter(i =>
        i.fullName.includes(searchTerm) ||
        i.idNumber.includes(searchTerm) ||
        i.contactNumber.includes(searchTerm)
    );

    return (
        <div className="animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{t.individualsTitle}</h1>
                    <p className="text-gray-500">{t.individualsSubtitle}</p>
                </div>
                <button
                    onClick={onAdd}
                    className="bg-gray-900 hover:bg-black text-white px-6 py-2.5 rounded-lg shadow-md flex items-center gap-2 transition-all font-medium"
                >
                    <Plus size={20} />
                    {t.addIndividual}
                </button>
            </div>

            <div className="relative mb-6">
                <Search className="absolute right-3 ltr:right-auto ltr:left-3 top-3 text-gray-400 h-5 w-5" />
                <input
                    type="text"
                    placeholder={t.searchIndividuals}
                    className="w-full pr-10 pl-4 ltr:pl-10 ltr:pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-900 outline-none shadow-sm"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[400px]">
                {filtered.length > 0 ? (
                    <div className="divide-y divide-gray-100">
                        {filtered.map(ind => (
                            <div key={ind.id} className="p-5 hover:bg-gray-50 transition-colors group">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-500">
                                            <User size={24} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-lg text-gray-900">{ind.fullName}</h3>
                                            <p className="text-sm text-gray-500 font-mono mb-2">{ind.idNumber}</p>

                                            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-600">
                                                <div className="flex items-center gap-1.5">
                                                    <Phone size={14} className="text-gray-400" />
                                                    <span dir="ltr">{ind.contactNumber}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Calendar size={14} className="text-gray-400" />
                                                    <span>{ind.birthDate}</span>
                                                </div>
                                                {ind.email && (
                                                    <div className="flex items-center gap-1.5">
                                                        <Mail size={14} className="text-gray-400" />
                                                        <span>{ind.email}</span>
                                                    </div>
                                                )}
                                                {ind.nationalAddress && (
                                                    <div className="flex items-center gap-1.5">
                                                        <MapPin size={14} className="text-gray-400" />
                                                        <span>{ind.nationalAddress}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => onEdit(ind)}
                                            className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                                        >
                                            <Pencil size={18} />
                                        </button>
                                        <button
                                            onClick={() => onDelete(ind.id)}
                                            className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full py-20 text-gray-400">
                        <Users size={64} className="mb-4 opacity-20" />
                        <p className="text-lg font-medium">{t.noIndividuals}</p>
                    </div>
                )}
            </div>
        </div>
    );
};
