import React, { useState } from 'react';
import { Company, Invoice, Language } from '../types';
import { Search, Plus, FileText, Calendar, DollarSign, AlertCircle, CheckCircle, Clock } from 'lucide-react';

interface InvoicesListProps {
    company: Company;
    invoices: Invoice[];
    onAdd: () => void;
    onEdit: (invoice: Invoice) => void;
    onDelete: (id: string) => void;
    t: any;
    lang: Language;
}

export const InvoicesList: React.FC<InvoicesListProps> = ({ company, invoices, onAdd, onEdit, onDelete, t, lang }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredInvoices = invoices.filter(invoice =>
        invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'paid': return 'bg-green-100 text-green-700 border-green-200';
            case 'unpaid': return 'bg-gray-100 text-gray-700 border-gray-200';
            case 'overdue': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'paid': return <CheckCircle size={14} />;
            case 'unpaid': return <Clock size={14} />;
            case 'overdue': return <AlertCircle size={14} />;
            default: return null;
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'paid': return t.paid;
            case 'unpaid': return t.unpaid;
            case 'overdue': return t.overdue;
            default: return status;
        }
    };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div>
                    <h2 className="text-xl font-bold text-gray-800 mb-1">{t.invoices}</h2>
                    <p className="text-sm text-gray-500">{company.name}</p>
                </div>
            </div>

            <div className="relative mb-6">
                <Search className="absolute right-3 ltr:right-auto ltr:left-3 top-2.5 text-gray-400 h-5 w-5" />
                <input
                    type="text"
                    placeholder={t.search}
                    className="w-full pr-10 pl-4 ltr:pl-10 ltr:pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="space-y-3">
                {filteredInvoices.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                        <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FileText className="text-gray-400" size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">{t.noInvoices}</h3>
                        <p className="text-gray-500 text-sm max-w-xs mx-auto">{t.noInvoicesDesc}</p>
                    </div>
                ) : (
                    filteredInvoices.map(invoice => (
                        <div key={invoice.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                            <div className="flex items-start justify-between">
                                <div className="flex items-start gap-4">
                                    <div className={`p-3 rounded-lg ${getStatusColor(invoice.status)} bg-opacity-20`}>
                                        <FileText size={20} />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className="font-bold text-gray-900 font-mono text-lg">{invoice.invoiceNumber}</h4>
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border flex items-center gap-1 ${getStatusColor(invoice.status)}`}>
                                                {getStatusIcon(invoice.status)}
                                                {getStatusLabel(invoice.status)}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500 mt-2">
                                            <div className="flex items-center gap-1.5">
                                                <Calendar size={14} />
                                                <span>{t.issueDate}: <span className="font-mono text-gray-700">{invoice.issueDate}</span></span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Calendar size={14} />
                                                <span>{t.dueDate}: <span className="font-mono text-gray-700">{invoice.dueDate}</span></span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="text-end">
                                    <div className="mb-2">
                                        <span className="text-xs text-gray-500 block mb-0.5">{t.total}</span>
                                        <span className="text-xl font-bold text-gray-900 font-mono">{(invoice.amount + (invoice.penaltyAmount || 0)).toLocaleString()} SAR</span>
                                    </div>
                                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => onEdit(invoice)} className="text-blue-600 hover:text-blue-800 text-xs font-bold px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 transition-colors">
                                            {t.edit}
                                        </button>
                                        <button onClick={() => onDelete(invoice.id)} className="text-red-600 hover:text-red-800 text-xs font-bold px-2 py-1 rounded bg-red-50 hover:bg-red-100 transition-colors">
                                            {t.delete}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 pt-3 border-t border-gray-50 flex items-center gap-6 text-xs text-gray-500">
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                                    <span>{t.invoiceAmount}: <span className="font-mono font-bold">{invoice.amount.toLocaleString()}</span></span>
                                </div>
                                {invoice.penaltyAmount > 0 && (
                                    <div className="flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-red-400"></span>
                                        <span>{t.penaltyAmount}: <span className="font-mono font-bold text-red-600">{invoice.penaltyAmount.toLocaleString()}</span></span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
