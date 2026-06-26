/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LanguageMode, Workbook } from '../types';
import { PlusCircle, Landmark, FolderPlus, HelpCircle, Users, Sprout, TrendingUp, Calendar, ArrowRight, IndianRupee } from 'lucide-react';
import BilingualText from './BilingualText';

interface WorkbookListProps {
  workbooks: Workbook[];
  languageMode: LanguageMode;
  onCreateWorkbook: (name: string, rate: number) => void;
  onSelectWorkbook: (id: string) => void;
}

export default function WorkbookList({
  workbooks,
  languageMode,
  onCreateWorkbook,
  onSelectWorkbook
}: WorkbookListProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [name, setName] = useState('');
  const [dailyRate, setDailyRate] = useState('400'); // Standard rate of 400 INR as default

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rate = parseFloat(dailyRate);
    if (!name.trim() || isNaN(rate) || rate <= 0) return;

    onCreateWorkbook(name.trim(), rate);
    setName('');
    setDailyRate('400');
    setShowCreateForm(false);
  };

  // Calculate global summary metrics across all workbooks for the dashboard
  const getGlobalMetrics = () => {
    let globalLabourersCount = 0;
    let globalUnpaidBalance = 0;

    workbooks.forEach(wb => {
      globalLabourersCount += wb.labourers.length;

      // For each labourer in the workbook, calculate unpaid balances
      wb.labourers.forEach(lab => {
        // Attendance days count
        const attendance = wb.attendance[lab.id] || {};
        let workedDays = 0;
        Object.values(attendance).forEach(status => {
          if (status === 'present') workedDays += 1;
          else if (status === 'half_day') workedDays += 0.5;
        });

        const earned = workedDays * wb.dailyWageRate;
        const payments = wb.payments[lab.id] || [];
        const paid = payments.reduce((sum, p) => sum + p.amount, 0);

        globalUnpaidBalance += (earned - paid);
      });
    });

    return {
      totalWorkbooks: workbooks.length,
      globalLabourers: globalLabourersCount,
      globalUnpaid: globalUnpaidBalance
    };
  };

  const { totalWorkbooks, globalLabourers, globalUnpaid } = getGlobalMetrics();

  // Helper to find specific workbook statistics
  const getWorkbookSummaryStats = (wb: Workbook) => {
    let totalEarned = 0;
    let totalPaid = 0;

    wb.labourers.forEach(lab => {
      const attendance = wb.attendance[lab.id] || {};
      let workedDays = 0;
      Object.values(attendance).forEach(status => {
        if (status === 'present') workedDays += 1;
        else if (status === 'half_day') workedDays += 0.5;
      });

      const earned = workedDays * wb.dailyWageRate;
      const payments = wb.payments[lab.id] || [];
      const paid = payments.reduce((sum, p) => sum + p.amount, 0);

      totalEarned += earned;
      totalPaid += paid;
    });

    return {
      earned: totalEarned,
      paid: totalPaid,
      pending: totalEarned - totalPaid
    };
  };

  return (
    <div id="workbook-list-root" className="space-y-6">
      
      {/* Global Bento Stats Row */}
      <div id="global-stats-row" className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        {/* Metric 1: Total Books */}
        <div className="bg-brand-card p-6 rounded-xl border border-[#e2e2d6] shadow-[0_1px_4px_rgba(0,0,0,0.03)] flex items-center gap-4 relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-y-4 translate-x-4 text-brand-green/5 pointer-events-none">
            <Sprout className="w-28 h-28 stroke-[1]" />
          </div>
          <div className="p-3 bg-brand-green/10 text-brand-green rounded-lg">
            <Sprout className="w-5 h-5" />
          </div>
          <div className="z-10">
            <span className="text-[10px] font-semibold text-brand-text-muted tracking-wider uppercase block mb-1">
              {languageMode === 'hindi' ? 'सक्रिय सीज़न / वर्कबुक्स' : 'Active Farm Seasons'}
            </span>
            <span className="text-3xl font-serif font-bold text-brand-green-dark">{totalWorkbooks}</span>
          </div>
        </div>

        {/* Metric 2: Global Labour Count */}
        <div className="bg-brand-card p-6 rounded-xl border border-[#e2e2d6] shadow-[0_1px_4px_rgba(0,0,0,0.03)] flex items-center gap-4 relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-y-4 translate-x-4 text-brand-text-muted/5 pointer-events-none">
            <Users className="w-28 h-28 stroke-[1]" />
          </div>
          <div className="p-3 bg-neutral-100 text-[#3d3d3d] rounded-lg">
            <Users className="w-5 h-5" />
          </div>
          <div className="z-10">
            <span className="text-[10px] font-semibold text-brand-text-muted tracking-wider uppercase block mb-1">
              {languageMode === 'hindi' ? 'कुल पंजीकृत मज़दूर' : 'Total Registered Labor'}
            </span>
            <span className="text-3xl font-serif font-bold text-neutral-800">{globalLabourers}</span>
          </div>
        </div>

        {/* Metric 3: Total Outstanding Unpaid Balances */}
        <div className="bg-brand-card p-6 rounded-xl border border-[#e2e2d6] shadow-[0_1px_4px_rgba(0,0,0,0.03)] flex items-center gap-4 relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-y-4 translate-x-4 text-brand-amber/5 pointer-events-none">
            <TrendingUp className="w-28 h-28 stroke-[1]" />
          </div>
          <div className="p-3 bg-brand-amber/10 text-brand-amber rounded-lg">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="z-10">
            <span className="text-[10px] font-semibold text-brand-text-muted tracking-wider uppercase block mb-1">
              {languageMode === 'hindi' ? 'कुल बकाया भुगतान' : 'Total Unpaid Balances'}
            </span>
            <span className="text-3xl font-serif font-bold text-brand-amber font-mono">₹{globalUnpaid}</span>
          </div>
        </div>

      </div>

      {/* Main Container Header with Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <BilingualText
            tKey="workbooks"
            mode={languageMode}
            className="text-lg font-extrabold text-brand-green-dark"
            subClassName="text-neutral-500"
          />
        </div>

        {!showCreateForm && (
          <button
            id="open-create-workbook-form-btn"
            onClick={() => setShowCreateForm(true)}
            className="px-5 py-2.5 rounded-full bg-brand-green hover:bg-brand-green-light active:scale-[0.98] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all duration-200 shadow-sm"
          >
            <FolderPlus className="w-4 h-4" />
            <BilingualText tKey="createWorkbook" mode={languageMode} inline />
          </button>
        )}
      </div>

      {/* Workbook Creation Card Inline */}
      {showCreateForm && (
        <div id="create-workbook-card" className="bg-brand-card rounded-2xl border border-brand-green/30 p-5 md:p-6 shadow-md bg-gradient-to-br from-white to-brand-green/[0.01]">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-brand-green/10 text-brand-green rounded-md">
                  <FolderPlus className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-neutral-800 text-sm">
                  <BilingualText tKey="createWorkbook" mode={languageMode} inline />
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="text-neutral-400 hover:text-neutral-600 p-1 rounded-full hover:bg-neutral-100 transition"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Season Name input */}
              <div>
                <label htmlFor="wb-name-input" className="block text-xs font-semibold text-brand-text-muted mb-1">
                  <BilingualText tKey="workbookName" mode={languageMode} inline />
                </label>
                <input
                  id="wb-name-input"
                  type="text"
                  placeholder={languageMode === 'hindi' ? "जैसे: धान कटाई 2026" : "e.g. Wheat Harvest 2026"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green text-sm transition-colors duration-200"
                  required
                />
              </div>

              {/* Daily Wage input */}
              <div>
                <label htmlFor="wb-wage-input" className="block text-xs font-semibold text-brand-text-muted mb-1">
                  <BilingualText tKey="dailyWageRate" mode={languageMode} inline />
                  <span className="text-[10px] block opacity-70 mt-0.5">
                    <BilingualText tKey="dailyWageRateSub" mode={languageMode} inline />
                  </span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-neutral-400 text-xs font-bold font-mono">
                    ₹
                  </span>
                  <input
                    id="wb-wage-input"
                    type="number"
                    value={dailyRate}
                    onChange={(e) => setDailyRate(e.target.value)}
                    min="1"
                    className="w-full pl-7 pr-4 py-2 rounded-lg border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green text-sm transition-colors duration-200 font-mono"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-neutral-100">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 text-xs font-semibold text-neutral-500 hover:text-neutral-700 bg-neutral-100 rounded-lg transition"
              >
                <BilingualText tKey="cancel" mode={languageMode} inline />
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-brand-green hover:bg-brand-green-light rounded-lg transition shadow-sm"
              >
                <BilingualText tKey="create" mode={languageMode} inline />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid of Workbooks */}
      {workbooks.length === 0 ? (
        <div id="no-workbooks-empty-state" className="bg-brand-card rounded-2xl border border-neutral-200/80 p-10 text-center shadow-sm">
          <Landmark className="w-14 h-14 text-neutral-300 mx-auto mb-4" />
          <h4 className="text-base font-bold text-neutral-800 mb-1">
            {languageMode === 'hindi' ? 'कोई वर्कबुक उपलब्ध नहीं है' : 'No Workbooks Found'}
          </h4>
          <p className="text-sm text-brand-text-muted max-w-sm mx-auto mb-6 leading-relaxed font-medium">
            <BilingualText tKey="noWorkbooks" mode={languageMode} />
          </p>
          {!showCreateForm && (
            <button
              id="empty-state-create-btn"
              onClick={() => setShowCreateForm(true)}
              className="px-6 py-2.5 bg-brand-green hover:bg-brand-green-light text-white font-semibold rounded-full text-xs shadow-sm transition"
            >
              + Create First Workbook / पहला वर्कबुक बनाएं
            </button>
          )}
        </div>
      ) : (
        <div id="workbooks-grid" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {workbooks.map(wb => {
            const { earned, paid, pending } = getWorkbookSummaryStats(wb);
            const dateObj = new Date(wb.createdAt);
            const formattedDate = dateObj.toLocaleDateString(languageMode === 'hindi' ? 'hi-IN' : 'en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            });

            return (
              <div
                key={wb.id}
                id={`workbook-card-${wb.id}`}
                onClick={() => onSelectWorkbook(wb.id)}
                className="bg-brand-card rounded-xl border border-[#e2e2d6] p-6 hover:border-brand-green/50 hover:shadow-[0_4px_12px_rgba(90,90,64,0.06)] cursor-pointer transition-all duration-300 flex flex-col justify-between group h-full relative"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 border-b border-neutral-100 pb-3 mb-3">
                    <div>
                      <h4 className="font-serif font-bold text-neutral-800 text-lg tracking-tight leading-snug group-hover:text-brand-green transition-colors">
                        {wb.name}
                      </h4>
                      <p className="text-[10px] text-brand-text-muted font-medium flex items-center gap-1 mt-1 font-mono">
                        <Calendar className="w-3 h-3 text-brand-green-light" />
                        {formattedDate}
                      </p>
                    </div>
                    <div className="bg-brand-green/5 text-brand-green px-2.5 py-1 rounded border border-brand-green/10 text-xs font-bold font-mono whitespace-nowrap">
                      ₹{wb.dailyWageRate}/day
                    </div>
                  </div>

                  {/* Summary Indicators */}
                  <div className="grid grid-cols-2 gap-3.5 mb-4 py-1.5">
                    <div>
                      <span className="text-[9px] font-bold text-brand-text-muted tracking-wider uppercase block mb-0.5">
                        {languageMode === 'hindi' ? 'मज़दूर headcount' : 'Labor Count'}
                      </span>
                      <span className="text-sm font-semibold text-neutral-700">{wb.labourers.length} {languageMode === 'hindi' ? 'सक्रिय' : 'active'}</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-brand-text-muted tracking-wider uppercase block mb-0.5">
                        {languageMode === 'hindi' ? 'बकाया भुगतान' : 'Pending Payment'}
                      </span>
                      <span className={`text-sm font-bold font-mono ${pending > 0 ? 'text-brand-amber' : 'text-emerald-700'}`}>
                        ₹{pending}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-neutral-100 pt-3 text-xs font-semibold text-brand-green">
                  <span>
                    {languageMode === 'hindi' ? 'विवरण प्रबंधित करें' : 'Manage Records'}
                  </span>
                  <div className="p-1 bg-neutral-100 text-neutral-600 group-hover:bg-brand-green group-hover:text-white rounded transition-colors duration-300">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
