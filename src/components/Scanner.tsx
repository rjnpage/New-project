import React, { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, Flashlight, Image as ImageIcon, X, Type as TypeIcon, Loader2, Car, Box, Languages, Search } from "lucide-react";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { performOCR, recognizeLicensePlate, identifyObject, translateImageText } from "../services/gemini";

interface ScannerProps {
  onScan: (decodedText: string, type?: any) => void;
  onClose: () => void;
}

export function Scanner({ onScan, onClose }: ScannerProps) {
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOCRLoading, setIsOCRLoading] = useState(false);
  const [isPlateLoading, setIsPlateLoading] = useState(false);
  const [isObjectLoading, setIsObjectLoading] = useState(false);
  const [isTranslateLoading, setIsTranslateLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showFallback, setShowFallback] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerId = "qr-reader";

  useEffect(() => {
    const startScanner = async () => {
      try {
        const html5QrCode = new Html5Qrcode(containerId);
        scannerRef.current = html5QrCode;

        const config = { fps: 10, qrbox: { width: 250, height: 250 } };

        await html5QrCode.start(
          { facingMode: "environment" },
          config,
          (decodedText) => {
            onScan(decodedText);
            html5QrCode.stop();
          },
          (errorMessage) => {
            // Ignore scan errors
          }
        );
      } catch (err) {
        console.error("Failed to start scanner:", err);
        setError("Could not access camera. Please check permissions.");
      }
    };

    startScanner();

    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, [onScan]);

  const toggleFlash = async () => {
    if (!scannerRef.current || !scannerRef.current.isScanning) {
      console.warn("Scanner is not running. Cannot toggle flash.");
      return;
    }
    
    try {
      await (scannerRef.current as any).applyVideoConstraints({
        torch: !isFlashOn
      });
      setIsFlashOn(!isFlashOn);
    } catch (err) {
      console.error("Flash toggle failed:", err);
      try {
        const track = (scannerRef.current as any).getRunningTrack?.();
        if (track && "applyConstraints" in track) {
          const capabilities = track.getCapabilities() as any;
          if (capabilities.torch) {
            await track.applyConstraints({
              advanced: [{ torch: !isFlashOn } as any],
            });
            setIsFlashOn(!isFlashOn);
          } else {
            alert("Flashlight not supported on this device.");
          }
        }
      } catch (fallbackErr) {
        console.error("Flash toggle fallback failed:", fallbackErr);
      }
    }
  };

  const captureFrame = async () => {
    const video = document.querySelector(`#${containerId} video`) as HTMLVideoElement;
    if (!video) throw new Error("Video element not found");

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context not found");
    
    ctx.drawImage(video, 0, 0);
    return canvas.toDataURL("image/jpeg", 0.8);
  };

  const handleOCR = async () => {
    if (!scannerRef.current?.isScanning) return;
    
    setIsOCRLoading(true);
    try {
      const base64Image = await captureFrame();
      const result = await performOCR(base64Image);
      if (result.text) {
        onScan(result.text, "OCR");
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
      }
    } catch (err) {
      console.error("OCR capture failed:", err);
      alert("Failed to capture text. Please try again.");
    } finally {
      setIsOCRLoading(false);
    }
  };

  const handlePlateRecognition = async () => {
    if (!scannerRef.current?.isScanning) return;
    
    setIsPlateLoading(true);
    try {
      const base64Image = await captureFrame();
      const result = await recognizeLicensePlate(base64Image);
      if (result.plateNumber) {
        const formattedText = `Vehicle: ${result.vehicleType}\nPlate: ${result.plateNumber}${result.region ? `\nRegion: ${result.region}` : ""}${result.rtoDetails ? `\nRTO: ${result.rtoDetails}` : ""}`;
        onScan(formattedText, "PLATE");
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
      }
    } catch (err) {
      console.error("Plate recognition failed:", err);
      alert("Failed to recognize plate. Please try again.");
    } finally {
      setIsPlateLoading(false);
    }
  };

  const handleObjectIdentification = async () => {
    if (!scannerRef.current?.isScanning) return;
    
    setIsObjectLoading(true);
    try {
      const base64Image = await captureFrame();
      const result = await identifyObject(base64Image);
      if (result.name) {
        const formattedText = `Object: ${result.name}\nDescription: ${result.description}`;
        onScan(formattedText, "OBJECT");
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
      }
    } catch (err) {
      console.error("Object identification failed:", err);
      alert("Failed to identify object. Please try again.");
    } finally {
      setIsObjectLoading(false);
    }
  };

  const handleTranslation = async () => {
    if (!scannerRef.current?.isScanning) return;
    
    setIsTranslateLoading(true);
    try {
      const base64Image = await captureFrame();
      const result = await translateImageText(base64Image);
      if (result.translatedText) {
        const formattedText = `Original: ${result.originalText}\nTranslated: ${result.translatedText}`;
        onScan(formattedText, "TRANSLATE");
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
      }
    } catch (err) {
      console.error("Translation failed:", err);
      alert("Failed to translate text. Please try again.");
    } finally {
      setIsTranslateLoading(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setShowFallback(false);
    setError(null);

    try {
      // Stop ongoing camera scan if active
      if (scannerRef.current?.isScanning) {
        await scannerRef.current.stop();
      }

      const html5QrCode = scannerRef.current || new Html5Qrcode(containerId);
      const decodedText = await html5QrCode.scanFile(file, true);
      onScan(decodedText);
    } catch (err) {
      console.error("File scan failed:", err);
      setShowFallback(true);
      setError("No QR code found. Try AI recognition instead?");
    }
  };

  const handleFallbackAI = async (mode: "OCR" | "PLATE" | "OBJECT" | "TRANSLATE") => {
    if (!selectedFile) return;

    const setLoading = {
      OCR: setIsOCRLoading,
      PLATE: setIsPlateLoading,
      OBJECT: setIsObjectLoading,
      TRANSLATE: setIsTranslateLoading,
    }[mode];

    setLoading(true);
    try {
      const base64Image = await fileToBase64(selectedFile);
      
      let result;
      if (mode === "OCR") {
        result = await performOCR(base64Image);
        if (result.text) onScan(result.text, "OCR");
      } else if (mode === "PLATE") {
        result = await recognizeLicensePlate(base64Image);
        if (result.plateNumber) {
          const formattedText = `Vehicle: ${result.vehicleType}\nPlate: ${result.plateNumber}${result.region ? `\nRegion: ${result.region}` : ""}${result.rtoDetails ? `\nRTO: ${result.rtoDetails}` : ""}`;
          onScan(formattedText, "PLATE");
        }
      } else if (mode === "OBJECT") {
        result = await identifyObject(base64Image);
        if (result.name) {
          const formattedText = `Object: ${result.name}\nDescription: ${result.description}`;
          onScan(formattedText, "OBJECT");
        }
      } else if (mode === "TRANSLATE") {
        result = await translateImageText(base64Image);
        if (result.translatedText) {
          const formattedText = `Original: ${result.originalText}\nTranslated: ${result.translatedText}`;
          onScan(formattedText, "TRANSLATE");
        }
      }
    } catch (err) {
      console.error(`${mode} fallback failed:`, err);
      alert(`Failed to process image with AI. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center"
    >
      <div className="absolute top-6 right-6 z-10">
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="relative w-full max-w-md aspect-square overflow-hidden bg-gray-900">
        <div id={containerId} className="w-full h-full" />
        
        {/* Scanning Overlay */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-64 h-64 relative">
            {/* Pulsating Outer Glow */}
            <motion.div
              animate={{ opacity: [0.1, 0.3, 0.1], scale: [1, 1.05, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -inset-4 border border-paytm-blue/20 rounded-[2.5rem] bg-paytm-blue/5"
            />

            {/* Main Frame */}
            <div className="absolute inset-0 border border-white/10 rounded-2xl overflow-hidden">
              {/* Subtle Grid Background */}
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#00B9F1_1px,transparent_1px)] [background-size:16px_16px]" />
              
              {/* Scanning Laser Line */}
              <motion.div
                animate={{ top: ["-5%", "105%"] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute left-0 right-0 h-8 z-10"
              >
                <div className="w-full h-[2px] bg-paytm-blue shadow-[0_0_15px_rgba(0,185,241,1)]" />
                <div className="w-full h-full bg-gradient-to-b from-paytm-blue/20 to-transparent" />
              </motion.div>
            </div>

            {/* Animated Corners */}
            {[
              "top-0 left-0 border-t-4 border-l-4 rounded-tl-xl",
              "top-0 right-0 border-t-4 border-r-4 rounded-tr-xl",
              "bottom-0 left-0 border-b-4 border-l-4 rounded-bl-xl",
              "bottom-0 right-0 border-b-4 border-r-4 rounded-br-xl",
            ].map((style, i) => (
              <motion.div
                key={i}
                animate={{ 
                  scale: [1, 1.1, 1],
                  borderColor: ["#00B9F1", "#60a5fa", "#00B9F1"]
                }}
                transition={{ 
                  duration: 2, 
                  repeat: Infinity, 
                  ease: "easeInOut",
                  delay: i * 0.2 
                }}
                className={cn("absolute w-10 h-10 border-paytm-blue z-20", style)}
              />
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex flex-col items-center gap-3 px-6">
          <p className={cn("text-sm text-center", showFallback ? "text-paytm-blue font-bold" : "text-red-400")}>
            {error}
          </p>
          {showFallback && (
            <div className="flex flex-wrap justify-center gap-2">
              <button
                onClick={() => handleFallbackAI("OCR")}
                className="px-4 py-2 rounded-xl bg-paytm-blue text-white text-xs font-bold flex items-center gap-2"
              >
                <TypeIcon className="w-4 h-4" />
                OCR
              </button>
              <button
                onClick={() => handleFallbackAI("PLATE")}
                className="px-4 py-2 rounded-xl bg-paytm-dark text-white text-xs font-bold flex items-center gap-2"
              >
                <Car className="w-4 h-4" />
                Plate
              </button>
              <button
                onClick={() => handleFallbackAI("OBJECT")}
                className="px-4 py-2 rounded-xl bg-paytm-blue text-white text-xs font-bold flex items-center gap-2"
              >
                <Box className="w-4 h-4" />
                Object
              </button>
              <button
                onClick={() => handleFallbackAI("TRANSLATE")}
                className="px-4 py-2 rounded-xl bg-paytm-dark text-white text-xs font-bold flex items-center gap-2"
              >
                <Languages className="w-4 h-4" />
                Translate
              </button>
            </div>
          )}
        </div>
      )}

      <div className="mt-12 flex items-center gap-3 sm:gap-4">
        <button
          onClick={toggleFlash}
          className={cn(
            "p-3 sm:p-4 rounded-full transition-all duration-300",
            isFlashOn ? "bg-yellow-400 text-black" : "bg-white/10 text-white hover:bg-white/20"
          )}
          title="Toggle Flash"
        >
          <Flashlight className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        <button
          onClick={handleOCR}
          disabled={isOCRLoading || isPlateLoading || isObjectLoading || isTranslateLoading}
          className={cn(
            "p-3 sm:p-4 rounded-full transition-all duration-300",
            isOCRLoading ? "bg-paytm-blue text-white animate-pulse" : "bg-white/10 text-white hover:bg-white/20"
          )}
          title="Text Recognition"
        >
          {isOCRLoading ? <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" /> : <TypeIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
        </button>

        <button
          onClick={handlePlateRecognition}
          disabled={isOCRLoading || isPlateLoading || isObjectLoading || isTranslateLoading}
          className={cn(
            "p-3 sm:p-4 rounded-full transition-all duration-300",
            isPlateLoading ? "bg-paytm-dark text-white animate-pulse" : "bg-white/10 text-white hover:bg-white/20"
          )}
          title="Plate Recognition"
        >
          {isPlateLoading ? <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" /> : <Car className="w-5 h-5 sm:w-6 sm:h-6" />}
        </button>

        <button
          onClick={handleObjectIdentification}
          disabled={isOCRLoading || isPlateLoading || isObjectLoading || isTranslateLoading}
          className={cn(
            "p-3 sm:p-4 rounded-full transition-all duration-300",
            isObjectLoading ? "bg-paytm-blue text-white animate-pulse" : "bg-white/10 text-white hover:bg-white/20"
          )}
          title="Identify Object"
        >
          {isObjectLoading ? <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" /> : <Box className="w-5 h-5 sm:w-6 sm:h-6" />}
        </button>

        <button
          onClick={handleTranslation}
          disabled={isOCRLoading || isPlateLoading || isObjectLoading || isTranslateLoading}
          className={cn(
            "p-3 sm:p-4 rounded-full transition-all duration-300",
            isTranslateLoading ? "bg-paytm-dark text-white animate-pulse" : "bg-white/10 text-white hover:bg-white/20"
          )}
          title="Translate Text"
        >
          {isTranslateLoading ? <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" /> : <Languages className="w-5 h-5 sm:w-6 sm:h-6" />}
        </button>

        <label className="p-3 sm:p-4 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all duration-300 cursor-pointer" title="Scan from Gallery">
          <ImageIcon className="w-5 h-5 sm:w-6 sm:h-6" />
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileSelect}
          />
        </label>
      </div>

      <p className="mt-8 text-white/60 text-xs sm:text-sm font-medium tracking-wide text-center px-4">
        {isOCRLoading ? "Recognizing text..." : 
         isPlateLoading ? "Identifying plate..." : 
         isObjectLoading ? "Identifying object..." :
         isTranslateLoading ? "Translating text..." :
         "Align QR code or tap icons for AI recognition"}
      </p>
    </motion.div>
  );
}
