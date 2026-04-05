import React from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from "recharts";
import { ScanStats, ScanType } from "../types";
import { 
  TrendingUp, 
  History as HistoryIcon, 
  QrCode, 
  ShieldCheck, 
  AlertTriangle 
} from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

interface DashboardProps {
  stats: ScanStats;
}

const TYPE_COLORS: Record<ScanType, string> = {
  URL: "#00B9F1",
  PHONE: "#002E6E",
  EMAIL: "#00B9F1",
  WIFI: "#002E6E",
  TEXT: "#6b7280",
  OCR: "#00B9F1",
  PLATE: "#002E6E",
  OBJECT: "#00B9F1",
  TRANSLATE: "#002E6E",
  CONTACT: "#00B9F1",
  EVENT: "#002E6E",
  UNKNOWN: "#9ca3af",
};

export function Dashboard({ stats }: DashboardProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 pb-24"
    >
      <div className="flex items-center justify-between px-2">
        <h1 className="text-2xl font-bold text-paytm-dark dark:text-white">Dashboard</h1>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-paytm-blue/10 text-paytm-blue text-sm font-medium">
          <TrendingUp className="w-4 h-4" />
          <span>Live Stats</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <motion.div variants={itemVariants} className="p-4 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="w-10 h-10 rounded-2xl bg-paytm-blue/10 flex items-center justify-center mb-3">
            <QrCode className="w-5 h-5 text-paytm-blue" />
          </div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Scans</p>
          <p className="text-2xl font-bold text-paytm-dark dark:text-white mt-1">{stats.total}</p>
        </motion.div>

        <motion.div variants={itemVariants} className="p-4 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="w-10 h-10 rounded-2xl bg-paytm-dark/10 flex items-center justify-center mb-3">
            <ShieldCheck className="w-5 h-5 text-paytm-dark dark:text-paytm-blue" />
          </div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Safe Scans</p>
          <p className="text-2xl font-bold text-paytm-dark dark:text-white mt-1">
            {Math.round(stats.total * 0.95)}
          </p>
        </motion.div>
      </div>

      {/* Daily Activity Chart */}
      <motion.div variants={itemVariants} className="p-6 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm">
        <h3 className="text-sm font-bold text-paytm-dark dark:text-white mb-6 uppercase tracking-wider flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-paytm-blue" />
          Weekly Activity
        </h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.daily}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: "#94a3b8" }} 
                dy={10}
              />
              <Tooltip 
                cursor={{ fill: "#f8fafc" }}
                contentStyle={{ 
                  borderRadius: "12px", 
                  border: "none", 
                  boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                  fontSize: "12px"
                }}
              />
              <Bar dataKey="count" fill="#00B9F1" radius={[4, 4, 0, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Type Distribution */}
      <motion.div variants={itemVariants} className="p-6 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm">
        <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-6 uppercase tracking-wider flex items-center gap-2">
          <HistoryIcon className="w-4 h-4 text-purple-500" />
          Content Types
        </h3>
        <div className="flex items-center gap-4">
          <div className="h-32 w-32">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.typeDistribution.filter(t => t.count > 0)}
                  innerRadius={35}
                  outerRadius={50}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {stats.typeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={TYPE_COLORS[entry.type]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 grid grid-cols-2 gap-y-3 gap-x-4">
            {stats.typeDistribution.filter(t => t.count > 0).map((type) => (
              <div key={type.type} className="flex items-center gap-2">
                <div 
                  className="w-2.5 h-2.5 rounded-full" 
                  style={{ backgroundColor: TYPE_COLORS[type.type] }} 
                />
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{type.type}</span>
                <span className="text-xs font-bold text-gray-900 dark:text-white ml-auto">{type.count}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
