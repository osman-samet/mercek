export type AppTab = "scan" | "history" | "guide" | "about";
export type AppScreen = "home" | "preview" | "analyzing" | "result";
export type DetailLevel = "kisa" | "normal" | "detayli";

export interface CapturedPhoto {
  dataUrl: string;
  base64: string;
  mimeType: string;
}

export interface AnalysisResult {
  name: string;
  whatIsIt: string;
  purpose: string;
  howItWorks: string;
}

export interface ScanRecord {
  id: string;
  thumbnail: string;
  result: AnalysisResult;
  createdAt: number;
}

export interface AppPreferences {
  detailLevel: DetailLevel;
  autoSave: boolean;
}
