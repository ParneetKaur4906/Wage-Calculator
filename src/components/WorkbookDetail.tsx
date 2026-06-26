/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LanguageMode, Workbook } from '../types';
import { ArrowLeft, Calendar, FileText, UserSquare2, CreditCard, Settings, Edit, Trash2, X, Check, Landmark } from 'lucide-react';
import BilingualText from './BilingualText';
import LabourerList from './LabourerList';
import AttendanceTracker from './AttendanceTracker';
import PaymentTracker from './PaymentTracker';
import SalarySummary from './SalarySummary';

interface WorkbookDetailProps {
  workbook: Workbook;
  languageMode: LanguageMode;
  onBack: () => void;
  onUpdateWorkbook: (updated: Workbook) => void;
  onDeleteWorkbook: (id: string) => void;
}

type TabType = 'attendance' | 'summary' | 'payments' | 'labourers';

export default function WorkbookDetail({
  workbook,
  languageMode,
  onBack,
  onUpdateWorkbook,
  onDeleteWorkbook
}: WorkbookDetailProps) {
  const [activeTab, setActiveTab] = useState<TabType>('attendance');
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(workbook.name);
  const [editRate, setEditRate] = useState(workbook.dailyWageRate.toString());

  // Handle save of workbook edits
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = editName.trim();
    const parsedRate = parseFloat(editRate);

    if (!trimmedName || isNaN(parsedRate) || parsedRate <= 0) return;

    const updated: Workbook = {
      ...workbook,
      name: trimmedName,
      dailyWageRate: parsedRate,
      updatedAt: new Date().toISOString()
    };

    onUpdateWorkbook(updated);
    setIsEditing(false);
  };

  // Handle workbook deletion
  const handleDelete = () => {
    const confirmMessage = languageMode === 'hindi'
      ? "क्या आप निश्चित रूप से इस वर्कबुक को हटाना चाहते हैं? इसके अंदर का सारा डेटा मिटा दिया जाएगा।"
      : "Are you sure you want to delete this workbook? All attendance and payment history inside it will be permanently lost.";

    if (window.confirm(confirmMessage)) {
      onDeleteWorkbook(workbook.id);
    }
  };

  // Render the current tab contents
  const renderTabContent = () => {
    switch (activeTab) {
      case 'attendance':
        return (
          <AttendanceTracker
            workbook={workbook}
            languageMode={languageMode}
            onUpdateWorkbook={onUpdateWorkbook}
          />
        );
      case 'summary':
        return (
          <SalarySummary
            workbook={workbook}
            languageMode={languageMode}
          />
        );
      case 'payments':
        return (
          <PaymentTracker
            workbook={workbook}
            languageMode={languageMode}
            onUpdateWorkbook={onUpdateWorkbook}
          />
        );
      case 'labourers':
        return (
          <LabourerList
            workbook={workbook}
            languageMode={languageMode}
            onUpdateWorkbook={onUpdateWorkbook}
          />
        );
    }
  };

  return (
    <div id="workbook-detail-root" className="space-y-6">
      
      {/* Top Banner and Navigation Bar */}
      <div id="workbook-detail-header-card" className="bg-brand-card rounded-xl border border-[#e2e2d6] p-5 md:p-6 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Back & Title Section */}
          <div className="flex items-start gap-3.5">
            <button
              id="back-to-workbooks-btn"
              onClick={onBack}
              className="p-2.5 hover:bg-neutral-100 active:bg-neutral-200 text-neutral-600 rounded-lg transition duration-200 self-center border border-[#e2e2d6]"
              title="Go Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            {isEditing ? (
              <form onSubmit={handleSaveEdit} className="flex-1 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-400 uppercase mb-1 font-mono">Workbook Name</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="px-3 py-1.5 w-full rounded-lg border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-brand-green text-sm font-semibold"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-400 uppercase mb-1 font-mono">Wage Rate (₹/day)</label>
                    <input
                      type="number"
                      value={editRate}
                      onChange={(e) => setEditRate(e.target.value)}
                      className="px-3 py-1.5 w-full rounded-lg border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-brand-green text-sm font-semibold"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 bg-brand-green text-white font-semibold rounded-lg hover:bg-brand-green-light transition text-xs flex items-center gap-1 shadow-sm"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <BilingualText tKey="saveChanges" mode={languageMode} inline />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-3.5 py-1.5 bg-neutral-100 text-neutral-600 font-semibold rounded-lg hover:bg-neutral-200 transition text-xs flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <BilingualText tKey="cancel" mode={languageMode} inline />
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <span className="text-[10px] font-bold bg-brand-green/10 text-brand-green border border-brand-green/20 px-2.5 py-0.5 rounded uppercase tracking-wider inline-block mb-1 font-mono">
                  Active Workbook / सक्रिय वर्कबुक
                </span>
                <h2 className="text-2xl font-serif font-bold text-neutral-800 tracking-tight">{workbook.name}</h2>
                
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-1 text-xs font-semibold text-neutral-500">
                  <span className="flex items-center gap-1">
                    <Landmark className="w-3.5 h-3.5 text-brand-green" />
                    <BilingualText tKey="workbookRate" mode={languageMode} inline />: 
                    <span className="font-bold text-brand-green-light font-mono">₹{workbook.dailyWageRate}/day</span>
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-300 hidden sm:inline"></span>
                  <span className="text-neutral-400">
                    {languageMode === 'hindi' ? 'कुल मज़दूर: ' : 'Total: '} 
                    <span className="font-bold text-neutral-700">{workbook.labourers.length}</span>
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Settings Options (Edit, Delete) */}
          {!isEditing && (
            <div className="flex items-center gap-2 md:self-start bg-[#fdfdfb] p-1.5 rounded-lg border border-[#e2e2d6]">
              <button
                id="edit-workbook-btn"
                onClick={() => {
                  setEditName(workbook.name);
                  setEditRate(workbook.dailyWageRate.toString());
                  setIsEditing(true);
                }}
                className="p-2 text-neutral-600 hover:text-brand-green hover:bg-neutral-100 rounded transition"
                title="Edit details"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                id="delete-workbook-btn"
                onClick={handleDelete}
                className="p-2 text-neutral-400 hover:text-red-600 hover:bg-neutral-100 rounded transition"
                title="Delete Workbook"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>

        {/* Tab Controls Navigation */}
        <div className="flex overflow-x-auto border-b border-[#e2e2d6] mt-6 -mx-5 px-5 md:mx-0 md:px-0 scrollbar-none gap-2">
          
          {/* Tab 1: Attendance */}
          <button
            id="tab-btn-attendance"
            onClick={() => setActiveTab('attendance')}
            className={`py-3 px-4 font-semibold text-xs flex items-center gap-2 border-b-2 transition-all duration-200 whitespace-nowrap ${
              activeTab === 'attendance'
                ? 'border-brand-green text-brand-green font-bold'
                : 'border-transparent text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <BilingualText tKey="attendance" mode={languageMode} inline />
          </button>

          {/* Tab 2: Salary Summary */}
          <button
            id="tab-btn-summary"
            onClick={() => setActiveTab('summary')}
            className={`py-3 px-4 font-semibold text-xs flex items-center gap-2 border-b-2 transition-all duration-200 whitespace-nowrap ${
              activeTab === 'summary'
                ? 'border-brand-green text-brand-green font-bold'
                : 'border-transparent text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <BilingualText tKey="salarySummary" mode={languageMode} inline />
          </button>

          {/* Tab 3: Payments */}
          <button
            id="tab-btn-payments"
            onClick={() => setActiveTab('payments')}
            className={`py-3 px-4 font-semibold text-xs flex items-center gap-2 border-b-2 transition-all duration-200 whitespace-nowrap ${
              activeTab === 'payments'
                ? 'border-brand-green text-brand-green font-bold'
                : 'border-transparent text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <BilingualText tKey="addPayment" mode={languageMode} inline />
          </button>

          {/* Tab 4: Labourers */}
          <button
            id="tab-btn-labourers"
            onClick={() => setActiveTab('labourers')}
            className={`py-3 px-4 font-semibold text-xs flex items-center gap-2 border-b-2 transition-all duration-200 whitespace-nowrap ${
              activeTab === 'labourers'
                ? 'border-brand-green text-brand-green font-bold'
                : 'border-transparent text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <UserSquare2 className="w-4 h-4" />
            <BilingualText tKey="labourers" mode={languageMode} inline />
          </button>

        </div>
      </div>

      {/* Main Tab View Display area */}
      <div id="tab-content-container">
        {renderTabContent()}
      </div>

    </div>
  );
}
