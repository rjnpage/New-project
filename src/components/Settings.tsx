import React from "react";
import { 
  Moon, 
  Sun, 
  Volume2, 
  VolumeX, 
  Vibrate, 
  Globe, 
  Trash2, 
  Shield, 
  Info, 
  ChevronRight,
  Bell,
  Lock
} from "lucide-react";
import { AppSettings } from "../types";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

interface SettingsProps {
  settings: AppSettings;
  onUpdate: (settings: Partial<AppSettings>) => void;
  onClearHistory: () => void;
}

export function Settings({ settings, onUpdate, onClearHistory }: SettingsProps) {
  const SettingItem = ({ 
    icon: Icon, 
    label, 
    description, 
    children,
    danger
  }: { 
    icon: any, 
    label: string, 
    description?: string, 
    children?: React.ReactNode,
    danger?: boolean
  }) => (
    <div className="flex items-center justify-between p-4 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm">
      <div className="flex items-center gap-4">
        <div className={cn(
          "w-10 h-10 rounded-2xl flex items-center justify-center",
          danger ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400" : "bg-paytm-blue/10 text-paytm-blue"
        )}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className={cn("text-sm font-bold", danger ? "text-red-600 dark:text-red-400" : "text-paytm-dark dark:text-white")}>{label}</p>
          {description && <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>}
        </div>
      </div>
      {children}
    </div>
  );

  const Toggle = ({ enabled, onToggle }: { enabled: boolean, onToggle: () => void }) => (
    <button
      onClick={onToggle}
      className={cn(
        "w-12 h-6 rounded-full transition-all duration-300 relative",
        enabled ? "bg-paytm-blue" : "bg-gray-200 dark:bg-gray-700"
      )}
    >
      <div className={cn(
        "absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 shadow-sm",
        enabled ? "left-7" : "left-1"
      )} />
    </button>
  );

  return (
    <div className="space-y-6 pb-24">
      <div className="px-2">
        <h1 className="text-2xl font-bold text-paytm-dark dark:text-white">Settings</h1>
      </div>

      <div className="space-y-4">
        <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4">Appearance</h3>
        <SettingItem 
          icon={settings.darkMode ? Moon : Sun} 
          label="Dark Mode" 
          description="Switch between light and dark themes"
        >
          <Toggle 
            enabled={settings.darkMode} 
            onToggle={() => onUpdate({ darkMode: !settings.darkMode })} 
          />
        </SettingItem>

        <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 mt-6">Preferences</h3>
        <SettingItem 
          icon={settings.soundEnabled ? Volume2 : VolumeX} 
          label="Sound Effects" 
          description="Play sound on successful scan"
        >
          <Toggle 
            enabled={settings.soundEnabled} 
            onToggle={() => onUpdate({ soundEnabled: !settings.soundEnabled })} 
          />
        </SettingItem>

        <SettingItem 
          icon={Vibrate} 
          label="Vibration" 
          description="Vibrate on successful scan"
        >
          <Toggle 
            enabled={settings.vibrationEnabled} 
            onToggle={() => onUpdate({ vibrationEnabled: !settings.vibrationEnabled })} 
          />
        </SettingItem>

        <SettingItem 
          icon={Globe} 
          label="Language" 
          description="Choose your preferred language"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-paytm-blue">
            <span>English</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </SettingItem>

        <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 mt-6">Privacy & Security</h3>
        <SettingItem 
          icon={Lock} 
          label="Local Storage Encryption" 
          description="Scan history is encrypted locally"
        >
          <div className="px-2 py-1 rounded bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-[10px] font-bold">
            ACTIVE
          </div>
        </SettingItem>

        <SettingItem 
          icon={Trash2} 
          label="Clear All History" 
          description="Permanently delete all scan data"
          danger
        >
          <button 
            onClick={() => {
              if (confirm("Are you sure you want to clear all history?")) onClearHistory();
            }}
            className="p-2 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 transition-colors"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </SettingItem>

        <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 mt-6">About</h3>
        <SettingItem 
          icon={Info} 
          label="Smart QR Scanner Pro" 
          description="Version 1.0.0 (Build 2026)"
        >
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </SettingItem>
      </div>

      <div className="p-8 text-center">
        <p className="text-xs text-gray-400 font-medium">Made with ❤️ for a safer web</p>
      </div>
    </div>
  );
}
