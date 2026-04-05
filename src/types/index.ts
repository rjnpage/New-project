export type ScanType = "URL" | "PHONE" | "EMAIL" | "WIFI" | "TEXT" | "OCR" | "PLATE" | "OBJECT" | "TRANSLATE" | "CONTACT" | "EVENT" | "UNKNOWN";

export interface ScanResult {
  id: string;
  content: string;
  type: ScanType;
  timestamp: number;
  category?: string;
  isFraud?: boolean;
  fraudReason?: string;
  riskScore?: number;
  redFlags?: string[];
  explanation?: string;
}

export interface ScanStats {
  total: number;
  daily: { date: string; count: number }[];
  typeDistribution: { type: ScanType; count: number }[];
}

export interface AppSettings {
  darkMode: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  language: "en" | "es" | "fr" | "de";
}
