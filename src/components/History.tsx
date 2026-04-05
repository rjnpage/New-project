import React from "react";
import { 
  Trash2, 
  ExternalLink, 
  Clock, 
  Search, 
  Filter, 
  Globe, 
  Phone, 
  Mail, 
  Wifi, 
  FileText,
  AlertTriangle
} from "lucide-react";
import { ScanResult, ScanType } from "../types";
import { formatDistanceToNow } from "date-fns";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";

interface HistoryProps {
  history: ScanResult[];
  onDelete: (id: string) => void;
  onClear: () => void;
  onItemClick: (scan: ScanResult) => void;
}

export function History({ history, onDelete, onClear, onItemClick }: HistoryProps) {
  const [search, setSearch] = React.useState("");

  const filtered = history.filter((s) => 
    s.content.toLowerCase().includes(search.toLowerCase()) ||
    s.category?.toLowerCase().includes(search.toLowerCase())
  );

  const getIcon = (type: ScanType) => {
    switch (type) {
      case "URL": return <Globe className="w-5 h-5 text-paytm-blue" />;
      case "PHONE": return <Phone className="w-5 h-5 text-paytm-dark" />;
      case "EMAIL": return <Mail className="w-5 h-5 text-paytm-blue" />;
      case "WIFI": return <Wifi className="w-5 h-5 text-paytm-dark" />;
      default: return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between px-2">
        <h1 className="text-2xl font-bold text-paytm-dark dark:text-white">History</h1>
        <button 
          onClick={() => {
            if (confirm("Are you sure you want to clear all history?")) onClear();
          }}
          className="p-2 rounded-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search history..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm focus:ring-2 focus:ring-paytm-blue/20 focus:border-paytm-blue transition-all outline-none text-gray-900 dark:text-white"
        />
      </div>

      {/* History List */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {filtered.length > 0 ? (
            filtered.map((scan) => (
              <motion.div
                key={scan.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group relative p-4 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all cursor-pointer active:scale-[0.98]"
                onClick={() => onItemClick(scan)}
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-paytm-blue/5 dark:bg-gray-900 flex items-center justify-center shrink-0">
                    {getIcon(scan.type)}
                  </div>
                  
                  <div className="flex-1 min-w-0 pr-8">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-paytm-blue">
                        {scan.type}
                      </span>
                      {scan.isFraud && (
                        <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-red-600 dark:text-red-400">
                          <AlertTriangle className="w-3 h-3" />
                          Fraud
                        </span>
                      )}
                      {scan.category && (
                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                          • {scan.category}
                        </span>
                      )}
                    </div>
                    
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate mb-1">
                      {scan.content}
                    </p>
                    
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                      <Clock className="w-3 h-3" />
                      <span>{formatDistanceToNow(scan.timestamp, { addSuffix: true })}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => onDelete(scan.id)}
                    className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="py-20 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No history found</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
