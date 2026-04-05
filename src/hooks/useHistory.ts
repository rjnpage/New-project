import { useState, useEffect } from "react";
import { ScanResult, ScanStats, ScanType } from "../types";
import { format, startOfDay, subDays, isSameDay } from "date-fns";

const HISTORY_KEY = "qr_scanner_history";

export function useHistory() {
  const [history, setHistory] = useState<ScanResult[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(HISTORY_KEY);
    if (stored) {
      try {
        setHistory(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const saveScan = (scan: Omit<ScanResult, "id" | "timestamp">) => {
    const newScan: ScanResult = {
      ...scan,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    const updated = [newScan, ...history];
    setHistory(updated);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return newScan;
  };

  const deleteScan = (id: string) => {
    const updated = history.filter((s) => s.id !== id);
    setHistory(updated);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  const getStats = (): ScanStats => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), i);
      return {
        date: format(date, "MMM dd"),
        count: history.filter((s) => isSameDay(new Date(s.timestamp), date)).length,
      };
    }).reverse();

    const typeCounts: Record<ScanType, number> = {
      URL: 0,
      PHONE: 0,
      EMAIL: 0,
      WIFI: 0,
      TEXT: 0,
      OCR: 0,
      PLATE: 0,
      OBJECT: 0,
      TRANSLATE: 0,
      CONTACT: 0,
      EVENT: 0,
      UNKNOWN: 0,
    };

    history.forEach((s) => {
      typeCounts[s.type] = (typeCounts[s.type] || 0) + 1;
    });

    const typeDistribution = Object.entries(typeCounts).map(([type, count]) => ({
      type: type as ScanType,
      count,
    }));

    return {
      total: history.length,
      daily: last7Days,
      typeDistribution,
    };
  };

  return { history, saveScan, deleteScan, clearHistory, getStats };
}
