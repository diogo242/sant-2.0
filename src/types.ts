/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VitalRecord {
  id: string;
  date: string;
  bloodPressure: string;
  heartRate: number;
  bloodSugar?: number;
  weight: number;
  notes?: string;
}

export interface AppointmentRecord {
  id: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  reason?: string;
  status: "Confirmé" | "En attente" | "Annulé";
}

export interface PrescriptionRecord {
  id: string;
  medicine: string;
  dosage: string;
  frequency: string;
  duration?: string;
  doctor?: string;
}

export interface PitchSection {
  id: string;
  title: string;
  subtitle: string;
  iconName: string;
  points: string[];
  metric?: {
    value: string;
    label: string;
  };
}

export interface BtcTransaction {
  id: string;
  type: "tontine" | "medical_act";
  sender: string;
  recipient: string;
  amountFcf: number;
  amountSats: number;
  status: string;
  btcTxid: string;
  date: string;
}
