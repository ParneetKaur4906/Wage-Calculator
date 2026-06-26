/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Labourer, LanguageMode, Workbook } from '../types';
import { User, UserPlus, Search, Edit2, Trash2, X, Check } from 'lucide-react';
import BilingualText from './BilingualText';

interface LabourerListProps {
  workbook: Workbook;
  languageMode: LanguageMode;
  onUpdateWorkbook: (updated: Workbook) => void;
}

export default function LabourerList({
  workbook,
  languageMode,
  onUpdateWorkbook
}: LabourerListProps) {
  const [newName, setNewName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  // Add a new labourer to the current workbook
  const handleAddLabourer = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;

    const newLabourer: Labourer = {
      id: 'lab_' + Date.now().toString(36),
      name: trimmed,
      createdAt: new Date().toISOString()
    };

    const updatedWorkbook: Workbook = {
      ...workbook,
      labourers: [...workbook.labourers, newLabourer],
      updatedAt: new Date().toISOString(),
      // Initialize empty attendance and payment arrays for safety
      attendance: {
        ...workbook.attendance,
        [newLabourer.id]: workbook.attendance[newLabourer.id] || {}
      },
      payments: {
        ...workbook.payments,
        [newLabourer.id]: workbook.payments[newLabourer.id] || []
      }
    };

    onUpdateWorkbook(updatedWorkbook);
    setNewName('');
  };

  // Start editing a labourer's name
  const handleStartEdit = (labourer: Labourer) => {
    setEditingId(labourer.id);
    setEditingName(labourer.name);
  };

  // Save the edited labourer name
  const handleSaveEdit = (id: string) => {
    const trimmed = editingName.trim();
    if (!trimmed) return;

    const updatedLabourers = workbook.labourers.map(lab => 
      lab.id === id ? { ...lab, name: trimmed } : lab
    );

    const updatedWorkbook: Workbook = {
      ...workbook,
      labourers: updatedLabourers,
      updatedAt: new Date().toISOString()
    };

    onUpdateWorkbook(updatedWorkbook);
    setEditingId(null);
  };

  // Remove a labourer from the current workbook
  const handleRemoveLabourer = (id: string) => {
    const confirmMessage = languageMode === 'hindi'
      ? "क्या आप निश्चित रूप से इस मज़दूर को हटाना चाहते हैं? उनकी हाज़िरी और भुगतान के रिकॉर्ड भी हटा दिए जाएंगे।"
      : "Are you sure you want to remove this labourer? Their attendance and payment records will also be deleted.";

    if (window.confirm(confirmMessage)) {
      const updatedLabourers = workbook.labourers.filter(lab => lab.id !== id);
      
      // Clean up attendance and payments
      const updatedAttendance = { ...workbook.attendance };
      delete updatedAttendance[id];
      
      const updatedPayments = { ...workbook.payments };
      delete updatedPayments[id];

      const updatedWorkbook: Workbook = {
        ...workbook,
        labourers: updatedLabourers,
        attendance: updatedAttendance,
        payments: updatedPayments,
        updatedAt: new Date().toISOString()
      };

      onUpdateWorkbook(updatedWorkbook);
    }
  };

  // Filter labourers by search query
  const filteredLabourers = workbook.labourers.filter(lab =>
    lab.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div id="labourer-management-root" className="space-y-6">
      {/* Add Labourer Header Card */}
      <div id="add-labourer-card" className="bg-brand-card rounded-xl border border-[#e2e2d6] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.03)] transition-all duration-300">
        <form onSubmit={handleAddLabourer} className="flex flex-col gap-4">
          <div className="flex items-center gap-3 border-b border-neutral-100 pb-3">
            <div className="p-2 bg-brand-green/10 text-brand-green rounded-lg">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <BilingualText
                tKey="addLabourer"
                mode={languageMode}
                className="font-semibold text-brand-green-dark text-base"
                subClassName="text-neutral-500"
              />
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1">
              <label htmlFor="labourer-name-input" className="block text-xs font-semibold text-brand-text-muted mb-1">
                <BilingualText tKey="labourerName" mode={languageMode} inline />
              </label>
              <input
                id="labourer-name-input"
                type="text"
                placeholder={languageMode === 'hindi' ? "जैसे: राम सिंह" : "e.g. Ram Singh"}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green text-sm transition-colors duration-200"
                required
              />
            </div>
            <button
              id="add-labourer-submit-btn"
              type="submit"
              className="md:self-end h-10 px-6 rounded-lg bg-brand-green text-white font-medium hover:bg-brand-green-light active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 text-sm shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              <BilingualText tKey="add" mode={languageMode} inline />
            </button>
          </div>
        </form>
      </div>

      {/* Labourers List Card */}
      <div id="labourers-list-card" className="bg-brand-card rounded-xl border border-[#e2e2d6] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-neutral-100 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-neutral-100 text-neutral-600 rounded-md">
              <User className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-brand-text text-sm flex items-center gap-2">
              <BilingualText tKey="labourers" mode={languageMode} inline />
              <span className="px-2 py-0.5 text-xs bg-brand-green/10 text-brand-green font-bold rounded-full">
                {workbook.labourers.length}
              </span>
            </h3>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-neutral-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              id="search-labourer-input"
              type="text"
              placeholder={languageMode === 'hindi' ? "नाम से खोजें..." : "Search by name..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-brand-green focus:border-brand-green text-xs"
            />
          </div>
        </div>

        {workbook.labourers.length === 0 ? (
          <div id="no-labourers-empty-state" className="text-center py-10 px-4">
            <User className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-brand-text-muted max-w-md mx-auto leading-relaxed">
              <BilingualText tKey="noLabourers" mode={languageMode} />
            </p>
          </div>
        ) : filteredLabourers.length === 0 ? (
          <div id="no-labourers-search-empty-state" className="text-center py-8">
            <Search className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
            <p className="text-xs text-brand-text-muted">
              <BilingualText tKey="noRecords" mode={languageMode} />
            </p>
          </div>
        ) : (
          <div id="labourers-table-wrapper" className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 text-xs font-semibold text-brand-text-muted uppercase bg-neutral-50/50">
                  <th className="py-3 px-4 w-12">#</th>
                  <th className="py-3 px-4">
                    <BilingualText tKey="labourerName" mode={languageMode} inline />
                  </th>
                  <th className="py-3 px-4 text-right">
                    <BilingualText tKey="actions" mode={languageMode} inline />
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-sm">
                {filteredLabourers.map((lab, idx) => (
                  <tr key={lab.id} className="hover:bg-neutral-50/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs text-neutral-400">{idx + 1}</td>
                    <td className="py-3.5 px-4">
                      {editingId === lab.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            id={`edit-name-input-${lab.id}`}
                            type="text"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            className="px-2 py-1 border border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/10 rounded text-sm w-full max-w-xs font-medium"
                            autoFocus
                          />
                          <button
                            id={`save-name-btn-${lab.id}`}
                            onClick={() => handleSaveEdit(lab.id)}
                            className="p-1.5 bg-brand-green/10 text-brand-green hover:bg-brand-green/20 rounded transition"
                            title="Save"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            id={`cancel-edit-btn-${lab.id}`}
                            onClick={() => setEditingId(null)}
                            className="p-1.5 bg-neutral-100 text-neutral-600 hover:bg-neutral-200 rounded transition"
                            title="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <span className="font-semibold text-neutral-800">{lab.name}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {editingId !== lab.id && (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            id={`edit-labourer-btn-${lab.id}`}
                            onClick={() => handleStartEdit(lab)}
                            className="p-1.5 text-neutral-500 hover:text-brand-green hover:bg-neutral-100 rounded-md transition duration-200"
                            title="Edit Name"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            id={`remove-labourer-btn-${lab.id}`}
                            onClick={() => handleRemoveLabourer(lab.id)}
                            className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-md transition duration-200"
                            title="Remove Labourer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
