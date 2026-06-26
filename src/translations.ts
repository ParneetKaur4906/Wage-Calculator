/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LanguageMode } from './types';

export interface TranslationItem {
  en: string;
  hi: string;
}

export const translationMap: { [key: string]: TranslationItem } = {
  appTitle: {
    en: "Farm Labour Attendance & Salary",
    hi: "कृषि मज़दूर हाज़िरी और वेतन प्रबंधन"
  },
  appSubtitle: {
    en: "Keep accurate daily records of work and payments offline",
    hi: "काम और भुगतान का सटीक दैनिक रिकॉर्ड ऑफलाइन रखें"
  },
  workbooks: {
    en: "Workbooks",
    hi: "वर्कबुक सूची"
  },
  createWorkbook: {
    en: "Create New Workbook",
    hi: "नया वर्कबुक बनाएं"
  },
  workbookName: {
    en: "Workbook Name (e.g. Wheat Harvest 2025)",
    hi: "वर्कबुक का नाम (जैसे: गेहूं कटाई 2025)"
  },
  dailyWageRate: {
    en: "Daily Wage Rate (₹ per day)",
    hi: "दैनिक मज़दूरी दर (₹ प्रतिदिन)"
  },
  dailyWageRateSub: {
    en: "Standard wage for 1 full day of work",
    hi: "1 पूरे दिन के काम के लिए मानक मज़दूरी"
  },
  enterRate: {
    en: "e.g. 400",
    hi: "जैसे: 400"
  },
  cancel: {
    en: "Cancel",
    hi: "रद्द करें"
  },
  create: {
    en: "Create Workbook",
    hi: "वर्कबुक बनाएं"
  },
  editWorkbook: {
    en: "Edit Workbook Details",
    hi: "वर्कबुक विवरण संपादित करें"
  },
  saveChanges: {
    en: "Save Changes",
    hi: "बदलाव सहेजें"
  },
  deleteWorkbook: {
    en: "Delete Workbook",
    hi: "वर्कबुक हटाएं"
  },
  deleteConfirm: {
    en: "Are you sure you want to delete this workbook? This will permanently delete all labourers, attendance records, and payment histories inside it. This action cannot be undone.",
    hi: "क्या आप निश्चित रूप से इस वर्कबुक को हटाना चाहते हैं? इससे इसके अंदर के सभी मज़दूरों, हाज़िरी रिकॉर्ड और भुगतान इतिहास हमेशा के लिए मिट जाएंगे। इस बदलाव को वापस नहीं लिया जा सकता।"
  },
  today: {
    en: "Today",
    hi: "आज"
  },
  selectDate: {
    en: "Select Attendance Date",
    hi: "हाज़िरी की तारीख चुनें"
  },
  labourers: {
    en: "Labourers",
    hi: "मज़दूरों की सूची"
  },
  addLabourer: {
    en: "Add New Labourer",
    hi: "नया मज़दूर जोड़ें"
  },
  labourerName: {
    en: "Labourer Full Name",
    hi: "मज़दूर का पूरा नाम"
  },
  enterLabourerName: {
    en: "e.g. Ram Singh",
    hi: "जैसे: राम सिंह"
  },
  noLabourers: {
    en: "No labourers added to this workbook yet. Please add some labourers to start tracking attendance.",
    hi: "इस वर्कबुक में अभी तक कोई मज़दूर नहीं जोड़ा गया है। हाज़िरी शुरू करने के लिए कृपया मज़दूर जोड़ें।"
  },
  attendance: {
    en: "Attendance",
    hi: "हाज़िरी दर्ज करें"
  },
  saveAttendance: {
    en: "Save Attendance",
    hi: "हाज़िरी सहेजें"
  },
  attendanceSaved: {
    en: "Attendance saved successfully!",
    hi: "हाज़िरी सफलतापूर्वक सहेजी गई!"
  },
  present: {
    en: "Present",
    hi: "उपस्थित (पूरा दिन)"
  },
  absent: {
    en: "Absent",
    hi: "अनुपस्थित"
  },
  halfDay: {
    en: "Half Day",
    hi: "आधा दिन"
  },
  salarySummary: {
    en: "Salary Summary",
    hi: "वेतन विवरण"
  },
  totalEarned: {
    en: "Total Earned",
    hi: "कुल कमाई"
  },
  paid: {
    en: "Total Paid",
    hi: "कुल भुगतान"
  },
  balance: {
    en: "Balance Due",
    hi: "शेष बकाया"
  },
  addPayment: {
    en: "Log New Payment",
    hi: "नया भुगतान दर्ज करें"
  },
  paymentHistory: {
    en: "Payment History",
    hi: "भुगतान का इतिहास"
  },
  amount: {
    en: "Amount (₹)",
    hi: "भुगतान राशि (₹)"
  },
  log: {
    en: "Record Payment",
    hi: "भुगतान दर्ज करें"
  },
  date: {
    en: "Payment Date",
    hi: "भुगतान की तारीख"
  },
  notes: {
    en: "Notes (Optional)",
    hi: "टिप्पणी (वैकल्पिक)"
  },
  notesPlaceholder: {
    en: "e.g. Advance, final settlement",
    hi: "जैसे: एडवांस, पूरा हिसाब"
  },
  summaryExport: {
    en: "Summary & Export",
    hi: "सारांश और रिपोर्ट"
  },
  exportCSV: {
    en: "Export Workbook (CSV)",
    hi: "वर्कबुक रिपोर्ट डाउनलोड करें"
  },
  quickStats: {
    en: "Quick Stats",
    hi: "त्वरित आँकड़े"
  },
  totalLabourers: {
    en: "Total Labourers",
    hi: "कुल मज़दूर"
  },
  totalEarnings: {
    en: "Total Earnings",
    hi: "कुल वेतन बना"
  },
  totalPaid: {
    en: "Total Paid",
    hi: "कुल भुगतान हुआ"
  },
  remainingBalance: {
    en: "Remaining Balance",
    hi: "कुल बकाया शेष"
  },
  workbookRate: {
    en: "Wage Rate",
    hi: "दैनिक मज़दूरी दर"
  },
  backToWorkbooks: {
    en: "Back to Workbooks",
    hi: "सभी वर्कबुक देखें"
  },
  searchLabourer: {
    en: "Search labourer by name...",
    hi: "नाम से मज़दूर खोजें..."
  },
  fullyPaid: {
    en: "Fully Paid",
    hi: "पूरा चुकाया"
  },
  pending: {
    en: "Balance Pending",
    hi: "भुगतान शेष"
  },
  noRecords: {
    en: "No records found",
    hi: "कोई रिकॉर्ड नहीं मिला"
  },
  attendanceHistory: {
    en: "Attendance History",
    hi: "हाज़िरी का इतिहास"
  },
  days: {
    en: "Days",
    hi: "दिन"
  },
  presentCount: {
    en: "Present Days",
    hi: "कुल उपस्थित दिन"
  },
  totalDays: {
    en: "Total Worked Days",
    hi: "कुल काम किए दिन"
  },
  save: {
    en: "Save",
    hi: "सहेजें"
  },
  edit: {
    en: "Edit",
    hi: "संपादित करें"
  },
  remove: {
    en: "Remove",
    hi: "हटाएं"
  },
  actions: {
    en: "Actions",
    hi: "कार्य"
  },
  add: {
    en: "Add",
    hi: "जोड़ें"
  },
  allWorkbooks: {
    en: "All Workbooks",
    hi: "सभी वर्कबुक"
  },
  selectWorkbook: {
    en: "Select a workbook to manage records",
    hi: "रिकॉर्ड प्रबंधित करने के लिए वर्कबुक चुनें"
  },
  noWorkbooks: {
    en: "No workbooks created yet. Create a workbook to start managing your farm labor attendance.",
    hi: "अभी तक कोई वर्कबुक नहीं बनाई गई है। खेती के मज़दूरों की हाज़िरी प्रबंधित करने के लिए एक वर्कबुक बनाएं।"
  },
  language: {
    en: "Language",
    hi: "भाषा"
  },
  confirmDeleteLabourer: {
    en: "Are you sure you want to remove this labourer? Their attendance and payment records will also be deleted.",
    hi: "क्या आप निश्चित रूप से इस मज़दूर को हटाना चाहते हैं? उनकी हाज़िरी और भुगतान के रिकॉर्ड भी हटा दिए जाएंगे।"
  },
  totalActive: {
    en: "Active Labourers",
    hi: "सक्रिय मज़दूर"
  },
  presents: {
    en: "Presents",
    hi: "उपस्थित"
  },
  halfDays: {
    en: "Half Days",
    hi: "आधा दिन"
  },
  absents: {
    en: "Absents",
    hi: "अनुपस्थित"
  }
};

/**
 * Hook or function to get translated text.
 * Returns either a single string for 'english' / 'hindi'
 * or a split structure { primary, sub } for 'bilingual' rendering.
 */
export function getTranslation(key: string, mode: LanguageMode): { primary: string; sub?: string } {
  const item = translationMap[key];
  if (!item) {
    return { primary: key };
  }

  if (mode === 'english') {
    return { primary: item.en };
  } else if (mode === 'hindi') {
    return { primary: item.hi };
  } else {
    // Bilingual mode: English as primary, Hindi as secondary sub-label
    return { primary: item.en, sub: item.hi };
  }
}
