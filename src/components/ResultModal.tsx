import React, { useEffect, useState } from "react";
import { 
  ExternalLink, 
  Phone, 
  Mail, 
  Wifi, 
  Copy, 
  Share2, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Tag, 
  X,
  Globe,
  Type as TypeIcon,
  Car,
  Box,
  Languages,
  User,
  Calendar,
  Shield,
  MapPin,
  Lock
} from "lucide-react";
import { ScanResult, ScanType } from "../types";
import { analyzeScanContent, detectScanType, getDeepLinkInfo } from "../services/gemini";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";

interface ResultModalProps {
  content: string;
  forcedType?: ScanType;
  initialAnalysis?: {
    category: string;
    isFraud: boolean;
    fraudReason?: string;
    riskScore?: number;
    redFlags?: string[];
    explanation?: string;
  };
  onSave: (scan: Omit<ScanResult, "id" | "timestamp">) => void;
  onClose: () => void;
}

export function ResultModal({ content, forcedType, initialAnalysis, onSave, onClose }: ResultModalProps) {
  const [analysis, setAnalysis] = useState<{
    category: string;
    isFraud: boolean;
    fraudReason?: string;
    riskScore?: number;
    redFlags?: string[];
    explanation?: string;
  } | null>(initialAnalysis || null);
  const [loading, setLoading] = useState(!initialAnalysis);
  const [copied, setCopied] = useState(false);

  const type = forcedType || detectScanType(content);
  const deepLink = type === "URL" ? getDeepLinkInfo(content) : null;

  useEffect(() => {
    if (initialAnalysis) return;

    const runAnalysis = async () => {
      setLoading(true);
      // Skip deep security audit for OCR/PLATE text
      let result;
      if (type === "OCR") {
        result = { category: "Document/Text", isFraud: false, riskScore: 0, explanation: "Text recognized from image." };
      } else if (type === "PLATE") {
        result = { category: "Vehicle/Plate", isFraud: false, riskScore: 0, explanation: "Vehicle license plate identified." };
      } else if (type === "OBJECT") {
        result = { category: "Object Identification", isFraud: false, riskScore: 0, explanation: "Object identified in image." };
      } else if (type === "TRANSLATE") {
        result = { category: "Translation", isFraud: false, riskScore: 0, explanation: "Text translated from image." };
      } else {
        result = await analyzeScanContent(content);
      }
      
      setAnalysis(result);
      setLoading(false);
      onSave({ content, type, ...result });
    };
    runAnalysis();
  }, [content, type]);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Scan Result",
          text: content,
          url: type === "URL" ? content : undefined,
        });
      } catch (err) {
        console.error("Share failed:", err);
      }
    } else {
      alert("Sharing not supported on this browser.");
    }
  };

  const getActionIcon = (type: ScanType) => {
    switch (type) {
      case "URL": return <Globe className="w-5 h-5" />;
      case "PHONE": return <Phone className="w-5 h-5" />;
      case "EMAIL": return <Mail className="w-5 h-5" />;
      case "WIFI": return <Wifi className="w-5 h-5" />;
      case "OCR": return <TypeIcon className="w-5 h-5" />;
      case "PLATE": return <Car className="w-5 h-5" />;
      case "OBJECT": return <Box className="w-5 h-5" />;
      case "TRANSLATE": return <Languages className="w-5 h-5" />;
      case "CONTACT": return <User className="w-5 h-5" />;
      case "EVENT": return <Calendar className="w-5 h-5" />;
      default: return <ExternalLink className="w-5 h-5" />;
    }
  };

  const handleAction = () => {
    switch (type) {
      case "URL": window.open(content, "_blank"); break;
      case "PHONE": window.location.href = content; break;
      case "EMAIL": window.location.href = content; break;
      case "WIFI": alert("WiFi connection requires manual setup on most devices."); break;
      case "CONTACT":
      case "EVENT":
      case "PLATE":
      case "OBJECT":
      case "TRANSLATE":
        handleCopy(); 
        break;
      default: handleCopy(); break;
    }
  };

  const getRiskColor = (score: number = 0) => {
    if (score < 30) return "text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20";
    if (score < 70) return "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20";
    return "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20";
  };

  const renderPlateInfo = () => {
    if (type !== "PLATE") return null;
    
    // Parse the formatted string: "Vehicle: [type]\nPlate: [number]\nRegion: [region]"
    const lines = content.split("\n");
    const vehicle = lines.find(l => l.startsWith("Vehicle:"))?.replace("Vehicle: ", "") || "Unknown";
    const plate = lines.find(l => l.startsWith("Plate:"))?.replace("Plate: ", "") || "Unknown";
    const region = lines.find(l => l.startsWith("Region:"))?.replace("Region: ", "") || "";
    const rto = lines.find(l => l.startsWith("RTO:"))?.replace("RTO: ", "") || "";

    return (
      <div className="mt-4 flex flex-col items-center gap-4">
        <div className="relative w-full max-w-[280px] aspect-[2/1] bg-white border-4 border-gray-800 rounded-xl flex flex-col items-center justify-center shadow-lg overflow-hidden">
          {region && (
            <div className="absolute top-1 w-full text-center text-[10px] font-bold text-blue-800 uppercase tracking-widest border-b border-gray-100 pb-0.5">
              {region}
            </div>
          )}
          <div className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tighter font-mono uppercase">
            {plate}
          </div>
          <div className="absolute bottom-1 right-2 text-[8px] font-bold text-gray-400 uppercase">
            {vehicle}
          </div>
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Car className="w-4 h-4" />
            <span>{vehicle} identified</span>
          </div>
          {rto && (
            <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-3 py-1 rounded-full">
              <MapPin className="w-3 h-3" />
              <span>{rto}</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderObjectInfo = () => {
    if (type !== "OBJECT") return null;
    
    const lines = content.split("\n");
    const name = lines.find(l => l.startsWith("Object:"))?.replace("Object: ", "") || "Unknown Item";
    const description = lines.find(l => l.startsWith("Description:"))?.replace("Description: ", "") || "";

    return (
      <div className="mt-4 space-y-4">
        <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/30 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-800/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
            <Box className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-emerald-900 dark:text-emerald-100 mb-2">{name}</h3>
          <p className="text-sm text-emerald-700 dark:text-emerald-300 leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    );
  };

  const renderTranslateInfo = () => {
    if (type !== "TRANSLATE") return null;
    
    const lines = content.split("\n");
    const original = lines.find(l => l.startsWith("Original:"))?.replace("Original: ", "") || "";
    const translated = lines.find(l => l.startsWith("Translated:"))?.replace("Translated: ", "") || "";

    return (
      <div className="mt-4 space-y-4">
        <div className="space-y-2">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Original Text</p>
          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400 italic">
            {original}
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest px-1">Translated Text</p>
          <div className="p-5 rounded-2xl bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-800/30 text-lg font-medium text-indigo-900 dark:text-indigo-100 leading-relaxed">
            {translated}
          </div>
        </div>
      </div>
    );
  };

  const renderWifiInfo = () => {
    if (type !== "WIFI") return null;
    
    // WIFI:S:SSID;T:WPA;P:PASSWORD;;
    const ssid = content.match(/S:([^;]+)/)?.[1] || "Unknown";
    const security = content.match(/T:([^;]+)/)?.[1] || "None";
    const password = content.match(/P:([^;]+)/)?.[1] || "";

    return (
      <div className="mt-4 space-y-4">
        <div className="p-6 rounded-2xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/30">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-800/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Wifi className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">{ssid}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Wi-Fi Network</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Security</p>
              <div className="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                <Lock className="w-3.5 h-3.5" />
                {security}
              </div>
            </div>
            {password && (
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Password</p>
                <div className="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  <Shield className="w-3.5 h-3.5" />
                  ••••••••
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderContactInfo = () => {
    if (type !== "CONTACT") return null;
    
    // BEGIN:VCARD ... FN:Name ... TEL:Number ... EMAIL:Email ... END:VCARD
    const name = content.match(/FN:([^;\r\n]+)/)?.[1] || content.match(/N:([^;\r\n]+)/)?.[1] || "Unknown Contact";
    const phone = content.match(/TEL:([^;\r\n]+)/)?.[1] || "";
    const email = content.match(/EMAIL:([^;\r\n]+)/)?.[1] || "";
    const org = content.match(/ORG:([^;\r\n]+)/)?.[1] || "";

    return (
      <div className="mt-4 space-y-4">
        <div className="p-6 rounded-2xl bg-green-50 dark:bg-green-900/10 border border-green-100 dark:border-green-800/30">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-full bg-green-100 dark:bg-green-800/40 flex items-center justify-center text-green-600 dark:text-green-400">
              <User className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">{name}</h3>
              {org && <p className="text-sm text-gray-500 dark:text-gray-400">{org}</p>}
            </div>
          </div>
          
          <div className="space-y-3">
            {phone && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                <Phone className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{phone}</span>
              </div>
            )}
            {email && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                <Mail className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{email}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderEventInfo = () => {
    if (type !== "EVENT") return null;
    
    // BEGIN:VCALENDAR ... SUMMARY:Event ... DTSTART:20231027T100000Z ... LOCATION:Place ... END:VCALENDAR
    const summary = content.match(/SUMMARY:([^;\r\n]+)/)?.[1] || "Unknown Event";
    const location = content.match(/LOCATION:([^;\r\n]+)/)?.[1] || "";
    const dtstart = content.match(/DTSTART:([^;\r\n]+)/)?.[1] || "";
    
    // Format date if possible
    let dateStr = dtstart;
    if (dtstart.length >= 8) {
      const year = dtstart.substring(0, 4);
      const month = dtstart.substring(4, 6);
      const day = dtstart.substring(6, 8);
      dateStr = `${year}-${month}-${day}`;
    }

    return (
      <div className="mt-4 space-y-4">
        <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/30">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-800/40 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Calendar className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">{summary}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Calendar Event</p>
            </div>
          </div>
          
          <div className="space-y-3">
            {dateStr && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                <Clock className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{dateStr}</span>
              </div>
            )}
            {location && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                <MapPin className="w-4 h-4 text-red-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{location}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
      >
        <div className="p-6 overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-paytm-dark dark:text-white">
                {type === "OCR" ? "Text Recognition" : 
                 type === "PLATE" ? "Plate Recognition" : 
                 type === "OBJECT" ? "Object Identified" :
                 type === "TRANSLATE" ? "Translation" : "Scan Result"}
              </h2>
              {deepLink && (
                <span className={cn("px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-[10px] font-bold uppercase tracking-wider", deepLink.color)}>
                  {deepLink.name}
                </span>
              )}
            </div>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>

          {/* AI Analysis Section */}
          <div className="mb-6 space-y-4">
            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
              {loading ? (
                <div className="space-y-3 animate-pulse">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-paytm-blue/20 rounded-full" />
                    <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded" />
                  </div>
                  <div className="h-16 w-full bg-gray-100 dark:bg-gray-800 rounded-xl" />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                      <Tag className="w-4 h-4" />
                      <span>Category:</span>
                      <span className="text-paytm-blue font-bold">{analysis?.category}</span>
                    </div>
                    {type !== "OCR" && (
                      <div className={cn(
                        "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                        getRiskColor(analysis?.riskScore)
                      )}>
                        {analysis?.isFraud ? <AlertTriangle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        <span>Risk: {analysis?.riskScore}%</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed italic">
                      "{analysis?.explanation}"
                    </p>
                    
                    {analysis?.redFlags && analysis.redFlags.length > 0 && (
                      <div className="pt-2 space-y-1.5">
                        <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest">Red Flags Detected:</p>
                        <ul className="space-y-1">
                          {analysis.redFlags.map((flag, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-red-600 dark:text-red-400">
                              <span className="mt-1 w-1 h-1 rounded-full bg-red-500 shrink-0" />
                              {flag}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Content Section */}
          <div className="mb-8">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">
              {type === "OCR" ? "Recognized Text" : 
               type === "PLATE" ? "Plate Details" : 
               type === "OBJECT" ? "Object Details" :
               type === "TRANSLATE" ? "Translation Details" : 
               type === "WIFI" ? "Network Details" :
               type === "CONTACT" ? "Contact Details" :
               type === "EVENT" ? "Event Details" : "Raw Content"}
            </p>
            {type === "PLATE" ? (
              renderPlateInfo()
            ) : type === "OBJECT" ? (
              renderObjectInfo()
            ) : type === "TRANSLATE" ? (
              renderTranslateInfo()
            ) : type === "WIFI" ? (
              renderWifiInfo()
            ) : type === "CONTACT" ? (
              renderContactInfo()
            ) : type === "EVENT" ? (
              renderEventInfo()
            ) : (
              <div className="p-4 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 break-all font-mono text-xs leading-relaxed border border-gray-200 dark:border-gray-700 whitespace-pre-wrap">
                {content}
              </div>
            )}
          </div>

          {/* Actions Grid */}
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={handleAction}
              className="flex items-center justify-center gap-2 p-4 rounded-2xl bg-paytm-blue text-white font-bold hover:bg-paytm-dark transition-all active:scale-95 shadow-lg shadow-paytm-blue/20"
            >
              {getActionIcon(type)}
              <span>
                {type === "URL" ? (deepLink ? `Open ${deepLink.name}` : "Open Link") : 
                 type === "PHONE" ? "Call" : 
                 type === "EMAIL" ? "Compose" : 
                 type === "OCR" ? "Copy Text" : 
                 type === "PLATE" ? "Copy Plate" : 
                 type === "OBJECT" ? "Copy Info" :
                 type === "TRANSLATE" ? "Copy Translation" : 
                 type === "WIFI" ? "Copy SSID" :
                 type === "CONTACT" ? "Copy Contact" :
                 type === "EVENT" ? "Copy Event" : "Action"}
              </span>
            </button>
            
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={handleCopy}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 p-3 rounded-2xl border transition-all active:scale-95",
                  copied 
                    ? "bg-green-50 border-green-200 text-green-600" 
                    : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                )}
              >
                <Copy className="w-5 h-5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">{copied ? "Copied" : "Copy"}</span>
              </button>

              <button
                onClick={handleShare}
                className="flex flex-col items-center justify-center gap-1 p-3 rounded-2xl border bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all active:scale-95"
              >
                <Share2 className="w-5 h-5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Share</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
