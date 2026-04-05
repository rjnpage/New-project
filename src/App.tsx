import React, { useState, useEffect } from "react";
import { Layout } from "./components/Layout";
import { Dashboard } from "./components/Dashboard";
import { History } from "./components/History";
import { Settings } from "./components/Settings";
import { Scanner } from "./components/Scanner";
import { ResultModal } from "./components/ResultModal";
import { useHistory } from "./hooks/useHistory";
import { AppSettings, ScanType } from "./types";
import { AnimatePresence, motion } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "history" | "settings">("dashboard");
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{ 
    content: string; 
    type?: ScanType;
    initialAnalysis?: any;
  } | null>(null);
  const [settings, setSettings] = useState<AppSettings>({
    darkMode: window.matchMedia("(prefers-color-scheme: dark)").matches,
    soundEnabled: true,
    vibrationEnabled: true,
    language: "en",
  });

  const { history, saveScan, deleteScan, clearHistory, getStats } = useHistory();

  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [settings.darkMode]);

  const handleScan = (content: string, type?: ScanType) => {
    setScanResult({ content, type });
    setIsScanning(false);
    
    if (settings.soundEnabled) {
      const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3");
      audio.play().catch(() => {});
    }
    
    if (settings.vibrationEnabled && "vibrate" in navigator) {
      navigator.vibrate(200);
    }
  };

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onScanClick={() => setIsScanning(true)}
    >
      <AnimatePresence mode="wait">
        {activeTab === "dashboard" && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <Dashboard stats={getStats()} />
          </motion.div>
        )}
        {activeTab === "history" && (
          <motion.div
            key="history"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <History 
              history={history} 
              onDelete={deleteScan} 
              onClear={clearHistory} 
              onItemClick={(scan) => setScanResult({ 
                content: scan.content, 
                type: scan.type,
                initialAnalysis: {
                  category: scan.category || "Unknown",
                  isFraud: scan.isFraud || false,
                  fraudReason: scan.fraudReason,
                  riskScore: scan.riskScore,
                  redFlags: scan.redFlags,
                  explanation: scan.explanation
                }
              })}
            />
          </motion.div>
        )}
        {activeTab === "settings" && (
          <motion.div
            key="settings"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <Settings 
              settings={settings} 
              onUpdate={updateSettings} 
              onClearHistory={clearHistory}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isScanning && (
          <Scanner 
            onScan={handleScan} 
            onClose={() => setIsScanning(false)} 
          />
        )}
        {scanResult && (
          <ResultModal
            content={scanResult.content}
            forcedType={scanResult.type}
            initialAnalysis={scanResult.initialAnalysis}
            onSave={saveScan}
            onClose={() => setScanResult(null)}
          />
        )}
      </AnimatePresence>
    </Layout>
  );
}
