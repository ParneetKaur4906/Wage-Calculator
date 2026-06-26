/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LanguageMode, Workbook } from '../types';
import { Download, Users, Landmark, Wallet, Receipt, AlertCircle, FileSpreadsheet, Sparkles, CheckCircle2 } from 'lucide-react';
import BilingualText from './BilingualText';

interface SalarySummaryProps {
  workbook: Workbook;
  languageMode: LanguageMode;
}

export default function SalarySummary({ workbook, languageMode }: SalarySummaryProps) {
  const [searchTerm, setSearchTerm] = useState('');

  // Helper to calculate statistics for a labourer
  const getLabourerSummary = (labourerId: string) => {
    const attendanceRecords = workbook.attendance[labourerId] || {};
    
    let presentCount = 0;
    let halfDayCount = 0;
    let absentCount = 0;

    Object.values(attendanceRecords).forEach(status => {
      if (status === 'present') presentCount += 1;
      else if (status === 'half_day') halfDayCount += 1;
      else if (status === 'absent') absentCount += 1;
    });

    const totalDaysWorked = presentCount + (halfDayCount * 0.5);
    const totalEarned = totalDaysWorked * workbook.dailyWageRate;

    const payments = workbook.payments[labourerId] || [];
    const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);

    const balanceDue = totalEarned - totalPaid;

    return {
      presentCount,
      halfDayCount,
      absentCount,
      totalDaysWorked,
      totalEarned,
      totalPaid,
      balanceDue
    };
  };

  // Compile totals across the whole workbook
  let totalWagesEarned = 0;
  let totalPaymentsMade = 0;
  let totalBalanceDue = 0;

  const summaryData = workbook.labourers.map(lab => {
    const stats = getLabourerSummary(lab.id);
    totalWagesEarned += stats.totalEarned;
    totalPaymentsMade += stats.totalPaid;
    totalBalanceDue += stats.balanceDue;

    return {
      labourer: lab,
      ...stats
    };
  });

  // Filter the summary list based on search term
  const filteredSummary = summaryData.filter(item =>
    item.labourer.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Export to Excel / CSV with UTF-8 BOM protection for Hindi text
  const handleExportCSV = () => {
    const headers = [
      languageMode === 'hindi' ? "मज़दूर का नाम" : "Labourer Name",
      languageMode === 'hindi' ? "उपस्थित दिन (पूरे)" : "Full Present Days",
      languageMode === 'hindi' ? "आधे दिन" : "Half Days",
      languageMode === 'hindi' ? "काम किए कुल दिन" : "Total worked Days",
      languageMode === 'hindi' ? "दैनिक मज़दूरी दर" : "Daily Wage Rate",
      languageMode === 'hindi' ? "कुल वेतन बना" : "Total Salary Earned",
      languageMode === 'hindi' ? "कुल भुगतान किया" : "Total Paid Amount",
      languageMode === 'hindi' ? "शेष बकाया" : "Balance Due"
    ];

    const rows = summaryData.map(item => [
      `"${item.labourer.name.replace(/"/g, '""')}"`,
      item.presentCount,
      item.halfDayCount,
      item.totalDaysWorked,
      workbook.dailyWageRate,
      item.totalEarned,
      item.totalPaid,
      item.balanceDue
    ]);

    // Include a summary totals row at the bottom
    rows.push([
      languageMode === 'hindi' ? "कुल योग (TOTALS)" : "TOTALS",
      "",
      "",
      "",
      "",
      totalWagesEarned,
      totalPaymentsMade,
      totalBalanceDue
    ]);

    const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    
    // Using \uFEFF BOM to ensure Excel opens Hindi characters properly
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    
    const safeFileName = workbook.name.replace(/[^a-zA-Z0-9\u0900-\u097F]/g, "_");
    link.setAttribute("download", `${safeFileName}_Salary_Report.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="salary-summary-root" className="space-y-6">
      {/* Bento Grid Stats Panel */}
      <div id="bento-stats-panel" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Labourers */}
        <div className="bg-brand-card p-4 rounded-xl border border-[#e2e2d6] shadow-[0_1px_4px_rgba(0,0,0,0.03)] flex items-center gap-3">
          <div className="p-3 bg-neutral-100 text-neutral-600 rounded-lg">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-brand-text-muted tracking-wider uppercase block">
              <BilingualText tKey="totalLabourers" mode={languageMode} inline />
            </span>
            <span className="text-xl font-serif font-bold text-neutral-800">{workbook.labourers.length}</span>
          </div>
        </div>

        {/* Total Earnings */}
        <div className="bg-brand-card p-4 rounded-xl border border-[#e2e2d6] shadow-[0_1px_4px_rgba(0,0,0,0.03)] flex items-center gap-3">
          <div className="p-3 bg-brand-green/10 text-brand-green rounded-lg">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-brand-text-muted tracking-wider uppercase block">
              <BilingualText tKey="totalEarnings" mode={languageMode} inline />
            </span>
            <span className="text-xl font-serif font-bold text-brand-green font-mono">₹{totalWagesEarned}</span>
          </div>
        </div>

        {/* Total Paid */}
        <div className="bg-brand-card p-4 rounded-xl border border-[#e2e2d6] shadow-[0_1px_4px_rgba(0,0,0,0.03)] flex items-center gap-3">
          <div className="p-3 bg-neutral-100 text-neutral-600 rounded-lg">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-brand-text-muted tracking-wider uppercase block">
              <BilingualText tKey="totalPaid" mode={languageMode} inline />
            </span>
            <span className="text-xl font-serif font-bold text-neutral-700 font-mono">₹{totalPaymentsMade}</span>
          </div>
        </div>

        {/* Remaining Balance */}
        <div className="bg-brand-card p-4 rounded-xl border border-[#e2e2d6] shadow-[0_1px_4px_rgba(0,0,0,0.03)] flex items-center gap-3">
          <div className="p-3 bg-brand-amber/10 text-brand-amber rounded-lg">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-brand-text-muted tracking-wider uppercase block">
              <BilingualText tKey="remainingBalance" mode={languageMode} inline />
            </span>
            <span className="text-xl font-serif font-bold text-brand-amber font-mono">₹{totalBalanceDue}</span>
          </div>
        </div>

      </div>

      {/* Main Ledger Table Card */}
      <div id="ledger-table-card" className="bg-brand-card rounded-xl border border-[#e2e2d6] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        
        {/* Table Header / Action Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral-100 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <BilingualText
              tKey="summaryExport"
              mode={languageMode}
              className="font-bold text-brand-green-dark text-base"
              subClassName="text-neutral-500"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
            {/* Search */}
            <input
              id="summary-search-input"
              type="text"
              placeholder={languageMode === 'hindi' ? "नाम से खोजें..." : "Search by name..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-brand-green text-xs"
            />

            {/* CSV Download Button */}
            {workbook.labourers.length > 0 && (
              <button
                id="export-csv-btn"
                onClick={handleExportCSV}
                className="px-4 py-1.5 bg-brand-green text-white rounded-lg hover:bg-brand-green-light active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 shadow-sm font-semibold"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <BilingualText tKey="exportCSV" mode={languageMode} inline />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {workbook.labourers.length === 0 ? (
          <div id="ledger-empty-state" className="text-center py-12 px-4">
            <AlertCircle className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-brand-text-muted max-w-sm mx-auto leading-relaxed">
              <BilingualText tKey="noLabourers" mode={languageMode} />
            </p>
          </div>
        ) : filteredSummary.length === 0 ? (
          <div id="ledger-search-empty-state" className="text-center py-8">
            <p className="text-xs text-brand-text-muted">
              <BilingualText tKey="noRecords" mode={languageMode} />
            </p>
          </div>
        ) : (
          <div id="ledger-table-wrapper" className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 text-[10px] font-bold text-brand-text-muted uppercase bg-neutral-50/50">
                  <th className="py-3 px-4 w-12">#</th>
                  <th className="py-3 px-4">
                    <BilingualText tKey="labourerName" mode={languageMode} inline />
                  </th>
                  <th className="py-3 px-4 text-center">
                    {languageMode === 'hindi' ? 'काम के दिन' : 'Days Worked'}
                  </th>
                  <th className="py-3 px-4 text-right">
                    <BilingualText tKey="totalEarned" mode={languageMode} inline />
                  </th>
                  <th className="py-3 px-4 text-right">
                    <BilingualText tKey="paid" mode={languageMode} inline />
                  </th>
                  <th className="py-3 px-4 text-right">
                    <BilingualText tKey="balance" mode={languageMode} inline />
                  </th>
                  <th className="py-3 px-4 text-center w-32">
                    {languageMode === 'hindi' ? 'स्थिति' : 'Status'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-sm">
                {filteredSummary.map((item, idx) => {
                  const isFullyPaid = item.balanceDue <= 0 && item.totalEarned > 0;
                  return (
                    <tr key={item.labourer.id} className="hover:bg-neutral-50/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-xs text-neutral-400">{idx + 1}</td>
                      <td className="py-3.5 px-4 font-bold text-neutral-800">{item.labourer.name}</td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex flex-col items-center">
                          <span className="font-bold text-neutral-700">{item.totalDaysWorked}</span>
                          <span className="text-[9px] text-neutral-400 font-medium">
                            ({item.presentCount} P / {item.halfDayCount} H)
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold font-mono text-neutral-700">₹{item.totalEarned}</td>
                      <td className="py-3.5 px-4 text-right font-semibold font-mono text-neutral-600">₹{item.totalPaid}</td>
                      <td className={`py-3.5 px-4 text-right font-bold font-mono ${item.balanceDue > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                        ₹{item.balanceDue}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {item.totalEarned === 0 ? (
                          <span className="px-2 py-0.5 text-[9px] font-bold bg-neutral-100 text-neutral-400 rounded-full">
                            -
                          </span>
                        ) : isFullyPaid ? (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            <BilingualText tKey="fullyPaid" mode={languageMode} inline />
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 text-[9px] font-bold bg-rose-50 text-rose-700 border border-rose-100 rounded-full">
                            <AlertCircle className="w-2.5 h-2.5" />
                            <BilingualText tKey="pending" mode={languageMode} inline />
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
