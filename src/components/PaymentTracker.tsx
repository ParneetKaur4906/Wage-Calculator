/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LanguageMode, PaymentRecord, Workbook } from '../types';
import { IndianRupee, Calendar, Plus, Trash2, ChevronDown, ChevronUp, CheckCircle, AlertTriangle, MessageSquare, History } from 'lucide-react';
import BilingualText from './BilingualText';

interface PaymentTrackerProps {
  workbook: Workbook;
  languageMode: LanguageMode;
  onUpdateWorkbook: (updated: Workbook) => void;
}

export default function PaymentTracker({
  workbook,
  languageMode,
  onUpdateWorkbook
}: PaymentTrackerProps) {
  const [expandedLabourerId, setExpandedLabourerId] = useState<string | null>(null);
  
  // Form states for the expanded payment log
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [paymentDate, setPaymentDate] = useState<string>(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });
  const [paymentNotes, setPaymentNotes] = useState<string>('');

  // Toggle expanding a labourer's payment history
  const handleToggleExpand = (labourerId: string) => {
    if (expandedLabourerId === labourerId) {
      setExpandedLabourerId(null);
    } else {
      setExpandedLabourerId(labourerId);
      // Reset form states
      setPaymentAmount('');
      setPaymentNotes('');
    }
  };

  // Log a new payment for a labourer
  const handleAddPayment = (e: React.FormEvent, labourerId: string) => {
    e.preventDefault();
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) return;

    const newPayment: PaymentRecord = {
      id: 'pay_' + Date.now().toString(36),
      date: paymentDate,
      amount,
      notes: paymentNotes.trim() || undefined
    };

    const currentPayments = workbook.payments[labourerId] || [];
    const updatedPayments = {
      ...workbook.payments,
      [labourerId]: [...currentPayments, newPayment]
    };

    const updatedWorkbook: Workbook = {
      ...workbook,
      payments: updatedPayments,
      updatedAt: new Date().toISOString()
    };

    onUpdateWorkbook(updatedWorkbook);
    setPaymentAmount('');
    setPaymentNotes('');
  };

  // Delete a logged payment record
  const handleDeletePayment = (labourerId: string, paymentId: string) => {
    const confirmMessage = languageMode === 'hindi'
      ? "क्या आप निश्चित रूप से इस भुगतान रिकॉर्ड को हटाना चाहते हैं?"
      : "Are you sure you want to delete this payment record?";

    if (window.confirm(confirmMessage)) {
      const currentPayments = workbook.payments[labourerId] || [];
      const updatedLabourerPayments = currentPayments.filter(p => p.id !== paymentId);

      const updatedPayments = {
        ...workbook.payments,
        [labourerId]: updatedLabourerPayments
      };

      const updatedWorkbook: Workbook = {
        ...workbook,
        payments: updatedPayments,
        updatedAt: new Date().toISOString()
      };

      onUpdateWorkbook(updatedWorkbook);
    }
  };

  // Helper to calculate earnings for a single labourer
  const calculateLabourerStats = (labourerId: string) => {
    // 1 for present, 0.5 for half day
    const attendanceRecords = workbook.attendance[labourerId] || {};
    let totalDays = 0;
    Object.values(attendanceRecords).forEach(status => {
      if (status === 'present') totalDays += 1;
      else if (status === 'half_day') totalDays += 0.5;
    });

    const totalEarned = totalDays * workbook.dailyWageRate;
    
    const paymentsList = workbook.payments[labourerId] || [];
    const totalPaid = paymentsList.reduce((sum, p) => sum + p.amount, 0);
    
    const balanceDue = totalEarned - totalPaid;

    return {
      totalDays,
      totalEarned,
      totalPaid,
      balanceDue
    };
  };

  return (
    <div id="payment-tracker-root" className="space-y-6">
      <div id="payment-tracker-main-card" className="bg-brand-card rounded-xl border border-[#e2e2d6] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        
        {/* Header Title */}
        <div className="flex items-center justify-between border-b border-[#e2e2d6]/60 pb-4 mb-4">
          <BilingualText
            tKey="addPayment"
            mode={languageMode}
            className="font-bold text-brand-green-dark text-base"
            subClassName="text-neutral-500"
          />
          <div className="flex items-center gap-1.5 text-xs font-semibold bg-neutral-100 px-3 py-1 rounded-full text-brand-text-muted">
            <BilingualText tKey="workbookRate" mode={languageMode} inline />:
            <span className="font-mono text-brand-green">₹{workbook.dailyWageRate}</span>
          </div>
        </div>

        {workbook.labourers.length === 0 ? (
          <div id="payments-empty-state" className="text-center py-12 px-4">
            <IndianRupee className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-brand-text-muted max-w-sm mx-auto leading-relaxed">
              <BilingualText tKey="noLabourers" mode={languageMode} />
            </p>
          </div>
        ) : (
          <div id="payment-rows-container" className="space-y-3">
            {workbook.labourers.map((lab, index) => {
              const { totalDays, totalEarned, totalPaid, balanceDue } = calculateLabourerStats(lab.id);
              const isExpanded = expandedLabourerId === lab.id;

              // Check payment status
              const isFullyPaid = balanceDue <= 0 && totalEarned > 0;
              const hasBalance = balanceDue > 0;

              return (
                <div
                  key={lab.id}
                  id={`payment-row-${lab.id}`}
                  className={`rounded-xl border transition-all duration-300 overflow-hidden ${
                    isExpanded 
                      ? 'border-brand-green/50 bg-[#fdfdfb] shadow-sm' 
                      : 'border-[#e2e2d6] bg-neutral-50/10 hover:bg-neutral-50/30'
                  }`}
                >
                  {/* Row Summary Trigger Header */}
                  <div
                    id={`payment-row-trigger-${lab.id}`}
                    onClick={() => handleToggleExpand(lab.id)}
                    className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer select-none"
                  >
                    {/* Left: Name and Basic Info */}
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-neutral-100 flex items-center justify-center text-xs font-mono text-neutral-400">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-bold text-neutral-800 text-sm leading-tight">{lab.name}</h4>
                        <span className="text-[10px] text-neutral-400 font-medium">
                          {totalDays} {languageMode === 'hindi' ? 'काम के दिन' : 'work days'}
                        </span>
                      </div>
                    </div>

                    {/* Middle: Earnings Summary */}
                    <div className="grid grid-cols-3 gap-2 md:gap-6 text-center md:text-left">
                      <div>
                        <span className="text-[9px] font-bold text-neutral-400 tracking-wider uppercase block">
                          {languageMode === 'hindi' ? 'कुल वेतन' : 'Earned'}
                        </span>
                        <span className="text-xs font-bold text-neutral-700 font-mono">₹{totalEarned}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-neutral-400 tracking-wider uppercase block">
                          {languageMode === 'hindi' ? 'भुगतान' : 'Paid'}
                        </span>
                        <span className="text-xs font-bold text-neutral-600 font-mono">₹{totalPaid}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-neutral-400 tracking-wider uppercase block">
                          {languageMode === 'hindi' ? 'बकाया' : 'Balance'}
                        </span>
                        <span className={`text-xs font-extrabold font-mono ${balanceDue > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                          ₹{balanceDue}
                        </span>
                      </div>
                    </div>

                    {/* Right: Payment Status Badge & Expand Control */}
                    <div className="flex items-center justify-between md:justify-end gap-3 mt-2 md:mt-0 pt-2 md:pt-0 border-t border-dashed border-neutral-200 md:border-none">
                      {totalEarned === 0 ? (
                        <span className="px-2 py-0.5 text-[10px] font-bold bg-neutral-100 text-neutral-500 rounded-full">
                          {languageMode === 'hindi' ? 'कोई काम नहीं' : 'No days'}
                        </span>
                      ) : isFullyPaid ? (
                        <span className="px-2.5 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          <BilingualText tKey="fullyPaid" mode={languageMode} inline />
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 rounded-full flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          <BilingualText tKey="pending" mode={languageMode} inline />
                        </span>
                      )}

                      <div className="text-neutral-400">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>

                  {/* Expanded payment area */}
                  {isExpanded && (
                    <div className="border-t border-neutral-100 bg-white p-5 space-y-6">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        
                        {/* Column 1: Record New Payment Form */}
                        <div className="space-y-4">
                          <h5 className="text-xs font-bold text-brand-green-dark border-b border-neutral-100 pb-2 flex items-center gap-1.5 uppercase">
                            <Plus className="w-4 h-4" />
                            <BilingualText tKey="addPayment" mode={languageMode} inline />
                          </h5>

                          <form onSubmit={(e) => handleAddPayment(e, lab.id)} className="space-y-3.5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {/* Amount Input */}
                              <div>
                                <label className="block text-[10px] font-bold text-brand-text-muted uppercase mb-1">
                                  <BilingualText tKey="amount" mode={languageMode} inline />
                                </label>
                                <div className="relative">
                                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-neutral-400 text-xs font-semibold">
                                    ₹
                                  </span>
                                  <input
                                    type="number"
                                    placeholder={languageMode === 'hindi' ? "उदा. 1000" : "e.g. 1000"}
                                    value={paymentAmount}
                                    onChange={(e) => setPaymentAmount(e.target.value)}
                                    min="1"
                                    step="any"
                                    className="w-full pl-7 pr-3 py-1.5 rounded-lg border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-brand-green text-xs"
                                    required
                                  />
                                </div>
                              </div>

                              {/* Date Picker */}
                              <div>
                                <label className="block text-[10px] font-bold text-brand-text-muted uppercase mb-1">
                                  <BilingualText tKey="date" mode={languageMode} inline />
                                </label>
                                <div className="relative">
                                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-neutral-400">
                                    <Calendar className="w-3.5 h-3.5" />
                                  </span>
                                  <input
                                    type="date"
                                    value={paymentDate}
                                    onChange={(e) => setPaymentDate(e.target.value)}
                                    className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-brand-green text-xs"
                                    required
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Optional Notes */}
                            <div>
                              <label className="block text-[10px] font-bold text-brand-text-muted uppercase mb-1">
                                <BilingualText tKey="notes" mode={languageMode} inline />
                              </label>
                              <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-neutral-400">
                                  <MessageSquare className="w-3.5 h-3.5" />
                                </span>
                                <input
                                  type="text"
                                  placeholder={languageMode === 'hindi' ? "जैसे: एडवांस, पूरा हिसाब" : "e.g. Advance, final settlement"}
                                  value={paymentNotes}
                                  onChange={(e) => setPaymentNotes(e.target.value)}
                                  className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-brand-green text-xs"
                                />
                              </div>
                            </div>

                            <button
                              type="submit"
                              className="w-full py-2 bg-brand-green text-white font-semibold rounded-lg hover:bg-brand-green-light active:scale-[0.99] transition-all text-xs flex items-center justify-center gap-1 shadow-sm"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <BilingualText tKey="log" mode={languageMode} inline />
                            </button>
                          </form>
                        </div>

                        {/* Column 2: Payment History List */}
                        <div className="space-y-4">
                          <h5 className="text-xs font-bold text-neutral-700 border-b border-neutral-100 pb-2 flex items-center gap-1.5 uppercase">
                            <History className="w-4 h-4 text-neutral-500" />
                            <BilingualText tKey="paymentHistory" mode={languageMode} inline />
                          </h5>

                          {(!workbook.payments[lab.id] || workbook.payments[lab.id].length === 0) ? (
                            <div className="text-center py-6 text-neutral-400 border border-dashed border-neutral-100 rounded-lg">
                              <p className="text-xs font-medium">
                                {languageMode === 'hindi' ? 'कोई भुगतान रिकॉर्ड नहीं मिला।' : 'No payment records found.'}
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                              {workbook.payments[lab.id].slice().reverse().map((pay) => (
                                <div
                                  key={pay.id}
                                  className="flex items-center justify-between p-3 border border-neutral-100 rounded-lg bg-neutral-50/50 hover:bg-neutral-50 transition"
                                >
                                  <div className="flex flex-col">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-xs font-bold text-brand-green-dark font-mono">₹{pay.amount}</span>
                                      <span className="text-[10px] text-neutral-400 font-medium flex items-center gap-0.5">
                                        <Calendar className="w-2.5 h-2.5" />
                                        {pay.date}
                                      </span>
                                    </div>
                                    {pay.notes && (
                                      <p className="text-[10px] text-brand-text-muted mt-0.5 bg-neutral-100 px-1.5 py-0.5 rounded self-start font-medium italic">
                                        {pay.notes}
                                      </p>
                                    )}
                                  </div>

                                  <button
                                    onClick={() => handleDeletePayment(lab.id, pay.id)}
                                    className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                                    title="Delete payment entry"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
