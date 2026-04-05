import { GoogleGenAI, Type } from "@google/genai";
import { ScanType } from "../types";

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export async function analyzeScanContent(content: string) {
  if (!apiKey) return { category: "Uncategorized", riskScore: 0, isFraud: false, redFlags: [] };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following QR code content for security risks: "${content}".
      
      Your task:
      1. Categorize the content (e.g., Shopping, Social, Finance, Personal, Work).
      2. Perform a deep security audit. Look for:
         - Phishing indicators (typosquatting, suspicious domains like .xyz, .top, .bit).
         - Malicious URL patterns (excessive subdomains, hidden redirects, IP-based URLs).
         - Suspicious protocols or data formats.
         - Social engineering tactics in the text.
      3. Assign a riskScore from 0 (Safe) to 100 (Critical).
      4. List specific "redFlags" if any are found.
      5. Provide a clear, user-friendly "explanation" of the safety status.

      Return the result in JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            riskScore: { type: Type.NUMBER, description: "0-100 scale of danger" },
            isFraud: { type: Type.BOOLEAN, description: "True if riskScore > 60" },
            fraudReason: { type: Type.STRING, description: "Short summary of the main threat" },
            redFlags: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "List of specific suspicious elements found"
            },
            explanation: { type: Type.STRING, description: "Detailed user-friendly explanation" },
          },
          required: ["category", "riskScore", "isFraud", "explanation"],
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return { category: "Uncategorized", riskScore: 0, isFraud: false, redFlags: [], explanation: "Unable to analyze content at this time." };
  }
}

export async function identifyObject(base64Image: string) {
  if (!apiKey) return { name: "API key required.", description: "Please configure your Gemini API key.", confidence: 0 };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { text: "Identify the main object in this image. Provide a concise name, a brief description (max 2 sentences), and a confidence score (0-100). Return the result in JSON format." },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(",")[1] || base64Image,
            },
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
          },
          required: ["name", "description", "confidence"],
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Object identification failed:", error);
    return { name: "Failed to identify object.", description: "An error occurred during identification.", confidence: 0 };
  }
}

export async function translateImageText(base64Image: string, targetLanguage: string = "English") {
  if (!apiKey) return { originalText: "", translatedText: "API key required.", confidence: 0 };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { text: `Perform OCR on this image and translate the extracted text into ${targetLanguage}. Return both the original text and the translated text in JSON format.` },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(",")[1] || base64Image,
            },
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            originalText: { type: Type.STRING },
            translatedText: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
          },
          required: ["originalText", "translatedText", "confidence"],
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Translation failed:", error);
    return { originalText: "", translatedText: "Failed to translate text.", confidence: 0 };
  }
}

export async function recognizeLicensePlate(base64Image: string) {
  if (!apiKey) return { plateNumber: "API key required.", confidence: 0, vehicleType: "Unknown" };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { text: "Identify the vehicle license plate in this image. Extract the plate number, the state/country if visible, and the type of vehicle (Car, Bike, Truck). If it's an Indian plate, also identify the RTO city/district based on the first 4 characters (e.g., BR06 is Muzaffarpur, Bihar). Return the result in JSON format." },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(",")[1] || base64Image,
            },
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            plateNumber: { type: Type.STRING },
            region: { type: Type.STRING, description: "State or country of the plate" },
            rtoDetails: { type: Type.STRING, description: "City or District associated with the RTO code" },
            vehicleType: { type: Type.STRING, enum: ["Car", "Bike", "Truck", "Unknown"] },
            confidence: { type: Type.NUMBER },
          },
          required: ["plateNumber", "vehicleType", "confidence"],
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Plate recognition failed:", error);
    return { plateNumber: "Failed to recognize plate.", confidence: 0, vehicleType: "Unknown" };
  }
}

export async function performOCR(base64Image: string) {
  if (!apiKey) return { text: "OCR requires an API key.", confidence: 0 };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { text: "Perform OCR on this image. Extract all visible text accurately. Return the text and a confidence score (0-100) in JSON format." },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(",")[1] || base64Image,
            },
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
          },
          required: ["text", "confidence"],
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("OCR failed:", error);
    return { text: "Failed to recognize text.", confidence: 0 };
  }
}

export function detectScanType(content: string): ScanType {
  const lower = content.toLowerCase();
  if (lower.startsWith("http://") || lower.startsWith("https://")) return "URL";
  if (lower.startsWith("tel:")) return "PHONE";
  if (lower.startsWith("mailto:")) return "EMAIL";
  if (lower.startsWith("wifi:")) return "WIFI";
  if (content.toUpperCase().startsWith("BEGIN:VCARD")) return "CONTACT";
  if (content.toUpperCase().startsWith("BEGIN:VCALENDAR") || content.toUpperCase().startsWith("BEGIN:VEVENT")) return "EVENT";
  
  // Deep link detection patterns
  const deepLinkPatterns = [
    "spotify:", "instagram:", "fb:", "twitter:", "whatsapp:", "tg:", "viber:", "snapchat:", "youtube:"
  ];
  if (deepLinkPatterns.some(p => lower.startsWith(p))) return "URL";

  return "TEXT";
}

export function getDeepLinkInfo(url: string) {
  const lower = url.toLowerCase();
  if (lower.includes("spotify.com") || lower.startsWith("spotify:")) return { name: "Spotify", color: "text-green-500" };
  if (lower.includes("instagram.com") || lower.startsWith("instagram:")) return { name: "Instagram", color: "text-pink-500" };
  if (lower.includes("youtube.com") || lower.includes("youtu.be") || lower.startsWith("youtube:")) return { name: "YouTube", color: "text-red-500" };
  if (lower.includes("twitter.com") || lower.includes("x.com") || lower.startsWith("twitter:")) return { name: "X (Twitter)", color: "text-blue-400" };
  if (lower.includes("facebook.com") || lower.startsWith("fb:")) return { name: "Facebook", color: "text-blue-600" };
  if (lower.includes("wa.me") || lower.startsWith("whatsapp:")) return { name: "WhatsApp", color: "text-green-600" };
  return null;
}
