import React from "react";
import { 
  LayoutDashboard, 
  History as HistoryIcon, 
  Settings as SettingsIcon, 
  QrCode,
  Scan
} from "lucide-react";
import { cn } from "../lib/utils";
import { motion } from "motion/react";

interface LayoutProps {
  activeTab: "dashboard" | "history" | "settings";
  onTabChange: (tab: "dashboard" | "history" | "settings") => void;
  onScanClick: () => void;
  children: React.ReactNode;
}

export function Layout({ activeTab, onTabChange, onScanClick, children }: LayoutProps) {
  const NavItem = ({ 
    tab, 
    icon: Icon, 
    label 
  }: { 
    tab: "dashboard" | "history" | "settings", 
    icon: any, 
    label: string 
  }) => (
    <button
      onClick={() => onTabChange(tab)}
      className={cn(
        "flex flex-col items-center gap-1 p-2 transition-all duration-300 relative",
        activeTab === tab ? "text-paytm-blue" : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
      )}
    >
      <Icon className={cn("w-6 h-6", activeTab === tab ? "scale-110" : "scale-100")} />
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
      {activeTab === tab && (
        <motion.div
          layoutId="nav-indicator"
          className="absolute -top-1 w-1 h-1 rounded-full bg-paytm-blue"
        />
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-paytm-light dark:bg-gray-950 text-gray-900 dark:text-white transition-colors duration-300">
      <main className="max-w-lg mx-auto px-4 pt-8 pb-32">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-t border-gray-100 dark:border-gray-800 px-6 pb-8 pt-4">
        <div className="max-w-lg mx-auto flex items-center justify-between relative">
          <NavItem tab="dashboard" icon={LayoutDashboard} label="Home" />
          <NavItem tab="history" icon={HistoryIcon} label="History" />
          
          {/* Floating Scan Button */}
          <div className="absolute left-1/2 -top-12 -translate-x-1/2">
            <button
              onClick={onScanClick}
              className="w-16 h-16 rounded-3xl bg-paytm-blue text-white flex items-center justify-center shadow-xl shadow-paytm-blue/30 hover:bg-paytm-dark hover:scale-105 active:scale-95 transition-all duration-300 group"
            >
              <Scan className="w-8 h-8 group-hover:rotate-12 transition-transform" />
            </button>
          </div>

          <div className="w-16" /> {/* Spacer for floating button */}
          
          <NavItem tab="settings" icon={SettingsIcon} label="Settings" />
        </div>
      </nav>
    </div>
  );
}
