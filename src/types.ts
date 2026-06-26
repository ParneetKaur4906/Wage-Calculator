/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Labourer {
  id: string;
  name: string;
  createdAt: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'half_day';

export interface PaymentRecord {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number;
  notes?: string;
}

export interface Workbook {
  id: string;
  name: string;
  dailyWageRate: number; // Rate per day e.g. 400
  createdAt: string;
  updatedAt: string;
  labourers: Labourer[];
  // Mapping of labourerId -> (date as YYYY-MM-DD) -> 'present' | 'absent' | 'half_day'
  attendance: { [labourerId: string]: { [date: string]: AttendanceStatus } };
  // Mapping of labourerId -> array of payments
  payments: { [labourerId: string]: PaymentRecord[] };
}

export type LanguageMode = 'english' | 'hindi' | 'bilingual';
