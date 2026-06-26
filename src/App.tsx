/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Workbook, LanguageMode, Labourer } from './types';
import WorkbookList from './components/WorkbookList';
import WorkbookDetail from './components/WorkbookDetail';
import BilingualText from './components/BilingualText';
import { Sprout, Globe, Laptop, HelpCircle, HeartHandshake } from 'lucide-react';

// Key for local storage persistence
const STORAGE_KEY = 'agristeward_workbooks_v1';
const LANG_STORAGE_KEY = 'agristeward_lang_v1';

// Initial high-fidelity seed data so the user can experience the app immediately
const SEED_WORKBOOKS: Workbook[] = [
  {
    id: 'wb_seed_1',
    name: "Wheat Harvesting Season 2026",
    dailyWageRate: 450,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    labourers: [
      { id: 'lab_1', name: "Ram Singh", createdAt: new Date().toISOString() },
      { id: 'lab_2', name: "Suresh Kumar", createdAt: new Date().toISOString() },
      { id: 'lab_3', name: "Manpreet Singh", createdAt: new Date().toISOString() },
      { id: 'lab_4', name: "Shalu Devi", createdAt: new Date().toISOString() }
    ],
    attendance: {
      'lab_1': {
        '2026-06-22': 'present',
        '2026-06-23': 'present',
        '2026-06-24': 'half_day',
        '2026-06-25': 'present',
        '2026-06-26': 'present'
      },
      'lab_2': {
        '2026-06-22': 'present',
        '2026-06-23': 'absent',
        '2026-06-24': 'present',
        '2026-06-25': 'present',
        '2026-06-26': 'present'
      },
      'lab_3': {
        '2026-06-22': 'present',
        '2026-06-23': 'present',
        '2026-06-24': 'present',
        '2026-06-25': 'present',
        '2026-06-26': 'half_day'
      },
      'lab_4': {
        '2026-06-22': 'absent',
        '2026-06-23': 'half_day',
        '2026-06-24': 'half_day',
        '2026-06-25': 'present',
        '2026-06-26': 'present'
      }
    },
    payments: {
      'lab_1': [
        { id: 'p_1_1', date: '2026-06-24', amount: 1000, notes: 'Advance payment' }
      ],
      'lab_2': [
        { id: 'p_2_1', date: '2026-06-25', amount: 1500, notes: 'Sowing completion' }
      ],
      'lab_3': [],
      'lab_4': [
        { id: 'p_4_1', date: '2026-06-24', amount: 500, notes: 'Advance' }
      ]
    }
  },
  {
    id: 'wb_seed_2',
    name: "Summer Tomato Harvest",
    dailyWageRate: 400,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    labourers: [
      { id: 'lab_5', name: "Rajesh Gupta", createdAt: new Date().toISOString() },
      { id: 'lab_6', name: "Kamala Bai", createdAt: new Date().toISOString() },
      { id: 'lab_7', name: "Jeetendra Yadav", createdAt: new Date().toISOString() }
    ],
    attendance: {
      'lab_5': {
        '2026-06-24': 'present',
        '2026-06-25': 'present',
        '2026-06-26': 'present'
      },
      'lab_6': {
        '2026-06-24': 'present',
        '2026-06-25': 'half_day',
        '2026-06-26': 'present'
      },
      'lab_7': {
        '2026-06-24': 'absent',
        '2026-06-25': 'present',
        '2026-06-26': 'present'
      }
    },
    payments: {
      'lab_5': [
        { id: 'p_5_1', date: '2026-06-26', amount: 1200, notes: 'First week clear' }
      ],
      'lab_6': [],
      'lab_7': []
    }
  }
];

export default function App() {
  // Load initial workbooks from localStorage or use Seed data
  const [workbooks, setWorkbooks] = useState<Workbook[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error("Failed to load workbooks from localStorage", e);
    }
    return SEED_WORKBOOKS;
  });

  // Active workbook ID
  const [selectedWorkbookId, setSelectedWorkbookId] = useState<string | null>(null);

  // Language Mode state: defaults to bilingual
  const [languageMode, setLanguageMode] = useState<LanguageMode>(() => {
    try {
      const stored = localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === 'english' || stored === 'hindi' || stored === 'bilingual') {
        return stored;
      }
    } catch (e) {}
    return 'bilingual';
  });

  // Persist workbooks changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workbooks));
    } catch (e) {
      console.error("Failed to save workbooks to localStorage", e);
    }
  }, [workbooks]);

  // Persist language choices
  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, languageMode);
    } catch (e) {}
  }, [languageMode]);

  // Find the currently active workbook
  const activeWorkbook = workbooks.find(wb => wb.id === selectedWorkbookId);

  // Handler to create a new workbook
  const handleCreateWorkbook = (name: string, dailyWageRate: number) => {
    const newWb: Workbook = {
      id: 'wb_' + Date.now().toString(36),
      name,
      dailyWageRate,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      labourers: [],
      attendance: {},
      payments: {}
    };

    setWorkbooks(prev => [newWb, ...prev]);
    setSelectedWorkbookId(newWb.id);
  };

  // Handler to update workbook data
  const handleUpdateWorkbook = (updatedWb: Workbook) => {
    setWorkbooks(prev => prev.map(wb => wb.id === updatedWb.id ? updatedWb : wb));
  };

  // Handler to delete workbook data
  const handleDeleteWorkbook = (id: string) => {
    setWorkbooks(prev => prev.filter(wb => wb.id !== id));
    setSelectedWorkbookId(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg transition-colors duration-300">
      
      {/* Dynamic Header */}
      <header className="bg-brand-card border-b border-neutral-200/80 sticky top-0 z-40 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          
          {/* Logo Brand Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-green flex items-center justify-center text-white shadow-md shadow-brand-green/20 animate-pulse-slow">
              <Sprout className="w-5 h-5" />
            </div>
            <div className="flex flex-col text-left">
              <h1 className="font-extrabold text-neutral-800 text-sm sm:text-base tracking-tight leading-tight">
                <BilingualText tKey="appTitle" mode={languageMode} />
              </h1>
            </div>
          </div>

          {/* Right: Language Mode Toggle Selection */}
          <div className="flex items-center gap-1.5 bg-neutral-100 p-1.5 rounded-full border border-neutral-200/50">
            <button
              id="lang-btn-english"
              onClick={() => setLanguageMode('english')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 flex items-center gap-1 ${
                languageMode === 'english'
                  ? 'bg-brand-green text-white shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <span>EN</span>
            </button>
            <button
              id="lang-btn-hindi"
              onClick={() => setLanguageMode('hindi')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 flex items-center gap-1 ${
                languageMode === 'hindi'
                  ? 'bg-brand-green text-white shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <span>हिन्दी</span>
            </button>
            <button
              id="lang-btn-bilingual"
              onClick={() => setLanguageMode('bilingual')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 flex items-center gap-1 ${
                languageMode === 'bilingual'
                  ? 'bg-brand-green text-white shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Both (द्विभाषी)</span>
              <span className="sm:hidden">Mix</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeWorkbook ? (
          <WorkbookDetail
            workbook={activeWorkbook}
            languageMode={languageMode}
            onBack={() => setSelectedWorkbookId(null)}
            onUpdateWorkbook={handleUpdateWorkbook}
            onDeleteWorkbook={handleDeleteWorkbook}
          />
        ) : (
          <WorkbookList
            workbooks={workbooks}
            languageMode={languageMode}
            onCreateWorkbook={handleCreateWorkbook}
            onSelectWorkbook={setSelectedWorkbookId}
          />
        )}
      </main>

      {/* Modern Friendly Footer */}
      <footer className="bg-white border-t border-neutral-200/60 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-neutral-400">
          <div className="flex items-center gap-1.5">
            <HeartHandshake className="w-4 h-4 text-brand-green-light" />
            <span>
              {languageMode === 'hindi' 
                ? "कृषि प्रगति और किसान समृद्धि के लिए समर्पित - 100% सुरक्षित ऑफलाइन" 
                : "Dedicated to farm progress & farmer prosperity - 100% secure offline storage"}
            </span>
          </div>
          <p className="font-mono text-[10px]">
            © {new Date().getFullYear()} Agri-Steward.
          </p>
        </div>
      </footer>

    </div>
  );
}
