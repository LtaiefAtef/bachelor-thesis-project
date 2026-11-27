import { ReportData } from "@/context/AccidentReportContext";
import { claimRecord } from "@/context/UserContext";
import { IMessage } from "@stomp/stompjs";
import { RefObject } from "react";

//  INSURANCE COMPANIES AND PLATE TYPES DATA
export const insuranceList = [
  { label: "Please choose your insurance", value: "" },
  { label: "Al Baraka Insurances", value: "Al Baraka Insurances" },
  { label: "ASTREE Insurances", value: "ASTREE Insurances" },
  { label: "At-Takafulia Insurances", value: "At-Takafulia Insurances" },
  { label: "BH Insurance", value: "BH Insurance" },
  { label: "BIAT Insurances", value: "BIAT Insurances" },
  { label: "BNA Insurances", value: "BNA Insurances" },
  { label: "CARTE Insurances", value: "CARTE Insurances" },
  { label: "COMAR Insurances", value: "COMAR Insurances" },
  { label: "CTAMA Insurances", value: "CTAMA Insurances" },
  { label: "GAT Insurances", value: "GAT Insurances" },
  { label: "LLOYD Insurances", value: "LLOYD Insurances" },
  { label: "MAE Insurances", value: "MAE Insurances" },
  { label: "MAGHREBIA Insurances", value: "MAGHREBIA Insurances" },
  { label: "STAR Insurances", value: "STAR Insurances" },
  { label: "Zitouna Takaful Insurances", value: "Zitouna Takaful Insurances" },
];

export const plateTypeList = [
  { label: "Type", value: "" },
  { label: "TUN (Tunisie)", value: "TUN" },
  { label: "PAT (Personnel administratif et technique)", value: "PAT" },
  { label: "CMD (Chef de mission diplomatique)", value: "CMD" },
  { label: "CD (Corps diplomatique)", value: "CD" },
  { label: "MD (Mission diplomatique)", value: "MD" },
  { label: "RS (Regime suspensif)", value: "RS" },
  { label: "TRAC (Tracteur agricole)", value: "TRAC" },
  { label: "REM (Remorque)", value: "REM" },
  { label: "ONU (Organisation nation unies)", value: "ONU" },
  { label: "ONG (Organisation non gouvernementale)", value: "ONG" },
  { label: "AA (Appareil agricole)", value: "AA" },
  { label: "ES (Engin spécial)", value: "ES" },
  { label: "MOTO", value: "MOTO" },
  { label: "IT (Immatriculation temporaire)", value: "IT" },
  { label: "MC (Mission consulaire)", value: "MC" },
  { label: "CC (Corps consulaire)", value: "CC" },
  { label: "WW (Véhicule de l'essai)", value: "WW" },
  { label: "- (Véhicule de l'état)", value: "-" },
  { label: "Autre", value: "Autre" }
];
export const languages = [
  { label: "English", value: "en" },
  { label: "Français", value: "fr" },
  { label: "العربية", value: "ar" },
];
export interface Contract {
  id: string
  contractNumber: string
  insuranceCompany: string
  client: string
  type: 'Auto' | 'Habitation' | 'Santé'
  status: 'En cours' | 'Expiré' | 'Suspendu'
  pack: string
  paymentMethod: string
  startDate: string
  endDate: string
  netPremium: string
  fees: string
  taxes: string
  fg: string
  totalPremium: string
  brand?: string
  registration?: string
  marketValue?: string
  drivingLicenseNumber?: string
  accident_date?: string
}

// --- Interface ---
export interface SharedAccidentReportContextType {
    defaultSession: SessionData;
    sessionData: SessionData;
    loadingSession: boolean;
    inSession : RefObject<boolean>;
    sessionDataRef : RefObject<SessionData>;
    updateSession:(value :any) => void;
    toggleLoadingSession:() => void;
    connectWS:(code :string) => void;
    sendMessage:(sessionId :string, msg :IMessage) => void;
    createSession(user :string | null): Promise<SessionData | null>;
    joinSession(code :string, user :string):Promise<SessionData  | null>;
    updateBackendSession(sharedData : any) : Promise<SessionData | null>;
    setSessionData:(value : any) => void;
    resetSession:() => void;
}
export type GenerationResponse = {
  job_ids: string[];
  status: string;
}
// --- Session Data Type ---
export type SessionData = {
    code: string;
    createdAt: Date;
    createdBy: string;
    participants: string[] | [];
    sharedData: {
      user1Progress: number;
      user2Progress: number;
      redirect: boolean
      sender: string,
      triggerHostAction: boolean,
      triggerGuestAction: boolean,
      reportDataRef: RefObject<ReportData>;
    };
    sender:string;
    action:string;
    sharedReport: string[] | null;
    updatedAt: Date;
    status: "WAITING" | "ACTIVE" | "CLOSED";
    logs: string[] | null;
    error: string[] | null;
}
// --- Session ---
export interface Session {
  id: string;
  code: string;
  createdBy: string;
  participants: any;
  sharedData: any;
  status: "WAITING" | "ACTIVE" | "CLOSED";
  createdAt: string;
  updatedAt: string;
}
// --- Session Progress ---
export interface SessionState{
    user1Progress:number;
    user2Progress:number;
    redirect : boolean;
    sender: string;
    triggerHostAction:boolean;
    triggerGuestAction:boolean;
    report:ReportData
}
export interface User {
  username:string;
  firstName:string;
  lastName:string;
  phone:string;
  email:string;
  password:string;
  myClaims:claimRecord[];
  notifications : Notification[];
}
export interface Notification {
    title: string;
    message: string;
    timestamp: string;
}

export interface NotificationRequest{
  notifications : Notification[] | undefined;
  username : string | undefined;
}