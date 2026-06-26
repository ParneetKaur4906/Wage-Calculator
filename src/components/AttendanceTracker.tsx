/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AttendanceStatus, LanguageMode, Workbook } from '../types';
import { Calendar, CheckCircle2, AlertCircle, Sparkles, ChevronLeft, ChevronRight, Check, MinusCircle, HelpCircle } from 'lucide-react';
import BilingualText from './BilingualText';

interface AttendanceTrackerProps {
  workbook: Workbook;
  languageMode: LanguageMode;
  onUpdateWorkbook: (updated: Workbook) => void;
}

export default function AttendanceTracker({
  workbook,
  languageMode,
  onUpdateWorkbook
}: AttendanceTrackerProps) {
  // Default date format YYYY-MM-DD
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });

  const [saveNotification, setSaveNotification] = useState<string | null>(null);

  // Clear notification after 3 seconds
  useEffect(() => {
    if (saveNotification) {
      const timer = setTimeout(() => setSaveNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [saveNotification]);

  // Adjust selected date by +/- 1 day
  const handleAdjustDate = (days: number) => {
    const current = new Date(selectedDate);
    if (isNaN(current.getTime())) return;
    current.setDate(current.getDate() + days);
    const year = current.getFullYear();
    const month = String(current.getMonth() + 1).padStart(2, '0');
    const day = String(current.getDate()).padStart(2, '0');
    setSelectedDate(`${year}-${month}-${day}`);
  };

  // Set individual attendance status
  const handleSetStatus = (labourerId: string, status: AttendanceStatus) => {
    const updatedAttendance = { ...workbook.attendance };
    
    if (!updatedAttendance[labourerId]) {
      updatedAttendance[labourerId] = {};
    }

    // Toggle behaviour: if already selected, clear it (or keep it)
    updatedAttendance[labourerId][selectedDate] = status;

    const updatedWorkbook: Workbook = {
      ...workbook,
      attendance: updatedAttendance,
      updatedAt: new Date().toISOString()
    };

    onUpdateWorkbook(updatedWorkbook);
    triggerNotification();
  };

  // Bulk mark all labourers who don't have a status on this day as Present
  const handleBulkMarkPresent = () => {
    const updatedAttendance = { ...workbook.attendance };

    workbook.labourers.forEach(lab => {
      if (!updatedAttendance[lab.id]) {
        updatedAttendance[lab.id] = {};
      }
      updatedAttendance[lab.id][selectedDate] = 'present';
    });

    const updatedWorkbook: Workbook = {
      ...workbook,
      attendance: updatedAttendance,
      updatedAt: new Date().toISOString()
    };

    onUpdateWorkbook(updatedWorkbook);
    triggerNotification();
  };

  const triggerNotification = () => {
    setSaveNotification(languageMode === 'hindi' ? "हाज़िरी सहेज ली गई है!" : "Attendance saved!");
  };

  // Helper to format the displayed date in a friendly way
  const formatFriendlyDate = (dateStr: string) => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' };
    const enFormat = d.toLocaleDateString('en-IN', options);
    
    if (languageMode === 'english') {
      return enFormat;
    }

    const weekdaysHi = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
    const monthsHi = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
    
    const hiFormat = `${weekdaysHi[d.getDay()]}, ${d.getDate()} ${monthsHi[d.getMonth()]} ${d.getFullYear()}`;
    
    if (languageMode === 'hindi') {
      return hiFormat;
    }
    
    // Bilingual
    return { en: enFormat, hi: hiFormat };
  };

  // Get recent 5 dates (excluding selected date if wanted, or just last 5 days including selected date)
  const getRecentDatesList = () => {
    const dates: string[] = [];
    const baseDate = new Date(selectedDate);
    for (let i = 4; i >= 0; i--) {
      const d = new Date(baseDate);
      d.setDate(d.getDate() - i);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      dates.push(`${year}-${month}-${day}`);
    }
    return dates;
  };

  const recentDates = getRecentDatesList();

  const friendlyDate = formatFriendlyDate(selectedDate);

  return (
    <div id="attendance-tracker-root" className="space-y-6">
      {/* Date Navigation Panel */}
      <div id="date-navigation-panel" className="bg-brand-card rounded-xl border border-[#e2e2d6] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Left: Date Picker & Nav Controls */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              id="prev-day-btn"
              onClick={() => handleAdjustDate(-1)}
              className="p-2 border border-neutral-200 hover:bg-neutral-50 active:bg-neutral-100 rounded-lg text-neutral-600 transition"
              title="Previous Day"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="relative flex-1 sm:flex-initial">
              <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-brand-green">
                <Calendar className="w-5 h-5" />
              </span>
              <input
                id="attendance-date-picker"
                type="date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="pl-10 pr-3 py-2 border border-neutral-200 hover:border-neutral-300 focus:outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green rounded-lg text-sm font-semibold text-neutral-800 w-full sm:w-48 bg-white cursor-pointer transition-all duration-200"
              />
            </div>

            <button
              id="next-day-btn"
              onClick={() => handleAdjustDate(1)}
              className="p-2 border border-neutral-200 hover:bg-neutral-50 active:bg-neutral-100 rounded-lg text-neutral-600 transition"
              title="Next Day"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Center: Friendly Date Display */}
          <div className="text-center sm:text-right">
            {typeof friendlyDate === 'string' ? (
              <h4 className="font-bold text-neutral-800 text-lg leading-tight">{friendlyDate}</h4>
            ) : (
              <div className="flex flex-col">
                <span className="font-bold text-neutral-800 text-base leading-tight">{friendlyDate.en}</span>
                <span className="text-xs text-brand-text-muted mt-0.5 font-medium">{friendlyDate.hi}</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Helpers */}
        <div className="mt-4 pt-4 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs text-brand-text-muted font-medium">
            <Sparkles className="w-4 h-4 text-brand-amber-light animate-pulse" />
            <BilingualText tKey="selectDate" mode={languageMode} inline />
          </div>

          {workbook.labourers.length > 0 && (
            <button
              id="bulk-mark-present-btn"
              onClick={handleBulkMarkPresent}
              className="px-4 py-1.5 text-xs font-semibold bg-brand-green/10 text-brand-green hover:bg-brand-green hover:text-white rounded-full transition-all duration-200 flex items-center gap-1.5 active:scale-95 shadow-sm"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Mark All Present / सभी को उपस्थित करें</span>
            </button>
          )}
        </div>
      </div>

      {/* Save Notification Floating Indicator */}
      {saveNotification && (
        <div id="save-attendance-toast" className="fixed bottom-6 right-6 z-50 bg-neutral-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-xs border border-neutral-800 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span className="font-medium">{saveNotification}</span>
        </div>
      )}

      {/* Attendance Tracker List */}
      <div id="attendance-list-container" className="bg-brand-card rounded-xl border border-[#e2e2d6] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between border-b border-[#e2e2d6]/60 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <BilingualText
              tKey="attendance"
              mode={languageMode}
              className="font-bold text-brand-green-dark text-base"
              subClassName="text-neutral-500"
            />
          </div>
          <div className="text-xs text-neutral-400 font-mono">
            {selectedDate}
          </div>
        </div>

        {workbook.labourers.length === 0 ? (
          <div id="attendance-empty-state" className="text-center py-12 px-4">
            <AlertCircle className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-brand-text-muted max-w-sm mx-auto leading-relaxed">
              <BilingualText tKey="noLabourers" mode={languageMode} />
            </p>
          </div>
        ) : (
          <div id="attendance-items-wrapper" className="space-y-4">
            {workbook.labourers.map((labourer, index) => {
              const currentStatus = workbook.attendance[labourer.id]?.[selectedDate];
              
              // Count local presence stats
              const totalDaysWorked = Object.values(workbook.attendance[labourer.id] || {}).reduce((acc, stat) => {
                if (stat === 'present') return acc + 1;
                if (stat === 'half_day') return acc + 0.5;
                return acc;
              }, 0);

              return (
                <div
                  key={labourer.id}
                  id={`attendance-row-${labourer.id}`}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 rounded-xl border border-neutral-100 bg-neutral-50/30 hover:bg-neutral-50/60 transition duration-150"
                >
                  {/* Labourer Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-neutral-400 w-5">{index + 1}</span>
                      <p className="font-bold text-neutral-800 text-sm truncate">{labourer.name}</p>
                    </div>

                    {/* Stats summary */}
                    <p className="text-xs text-neutral-500 mt-1 pl-7 font-medium">
                      {languageMode === 'hindi' ? 'कुल हाज़िरी: ' : 'Total worked: '}
                      <span className="font-bold text-brand-green">{totalDaysWorked} {languageMode === 'hindi' ? 'दिन' : 'days'}</span>
                    </p>
                  </div>

                  {/* Right Part: Current Status Toggles & Recent Timeline */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 lg:justify-end">
                    
                    {/* Mini Calendar History (Recent 5 Days) */}
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] text-neutral-400 font-semibold tracking-wider uppercase">
                        {languageMode === 'hindi' ? 'पिछले 5 दिन' : 'Last 5 Days'}
                      </span>
                      <div className="flex items-center gap-1">
                        {recentDates.map(date => {
                          const status = workbook.attendance[labourer.id]?.[date];
                          let colorClass = "bg-neutral-100 text-neutral-400 border-neutral-200";
                          let symbol = "-";
                          let titleStr = `${date}: No Record`;

                          if (status === 'present') {
                            colorClass = "bg-emerald-50 text-emerald-700 border-emerald-200 font-bold";
                            symbol = "P";
                            titleStr = `${date}: Present`;
                          } else if (status === 'absent') {
                            colorClass = "bg-rose-50 text-rose-700 border-rose-200 font-bold";
                            symbol = "A";
                            titleStr = `${date}: Absent`;
                          } else if (status === 'half_day') {
                            colorClass = "bg-amber-50 text-amber-700 border-amber-200 font-bold";
                            symbol = "H";
                            titleStr = `${date}: Half Day`;
                          }

                          return (
                            <div
                              key={date}
                              className={`w-6 h-6 rounded-md border flex items-center justify-center text-[10px] transition-all cursor-help ${colorClass} ${date === selectedDate ? 'ring-2 ring-brand-green ring-offset-1' : ''}`}
                              title={titleStr}
                            >
                              {symbol}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Quick Action Button Toggles */}
                    <div className="flex items-center gap-2">
                      {/* Present button */}
                      <button
                        id={`btn-present-${labourer.id}`}
                        onClick={() => handleSetStatus(labourer.id, 'present')}
                        className={`flex-1 sm:flex-none px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1 transition-all duration-150 ${
                          currentStatus === 'present'
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm ring-2 ring-emerald-600/10'
                            : 'bg-white text-neutral-700 border-neutral-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{languageMode === 'hindi' ? 'उपस्थित (P)' : 'Present'}</span>
                      </button>

                      {/* Half Day button */}
                      <button
                        id={`btn-half-${labourer.id}`}
                        onClick={() => handleSetStatus(labourer.id, 'half_day')}
                        className={`flex-1 sm:flex-none px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1 transition-all duration-150 ${
                          currentStatus === 'half_day'
                            ? 'bg-amber-500 text-white border-amber-500 shadow-sm ring-2 ring-amber-500/10'
                            : 'bg-white text-neutral-700 border-neutral-200 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200'
                        }`}
                      >
                        <MinusCircle className="w-3.5 h-3.5" />
                        <span>{languageMode === 'hindi' ? 'आधा दिन (H)' : 'Half Day'}</span>
                      </button>

                      {/* Absent button */}
                      <button
                        id={`btn-absent-${labourer.id}`}
                        onClick={() => handleSetStatus(labourer.id, 'absent')}
                        className={`flex-1 sm:flex-none px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1 transition-all duration-150 ${
                          currentStatus === 'absent'
                            ? 'bg-rose-600 text-white border-rose-600 shadow-sm ring-2 ring-rose-600/10'
                            : 'bg-white text-neutral-700 border-neutral-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                        }`}
                      >
                        <span className="text-sm font-bold leading-none">×</span>
                        <span>{languageMode === 'hindi' ? 'अनुपस्थित (A)' : 'Absent'}</span>
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
