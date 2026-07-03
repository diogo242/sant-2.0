import React, { useState, useEffect } from "react";
import { 
  Activity, 
  Heart, 
  HeartPulse, 
  Brain, 
  Calendar, 
  Clock, 
  ClipboardList, 
  Plus, 
  Trash2, 
  User, 
  Stethoscope, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  Printer, 
  Share2, 
  TrendingUp, 
  BarChart2, 
  Presentation, 
  Users, 
  Target, 
  Info, 
  Lock, 
  FileText,
  Award,
  ExternalLink,
  ShieldCheck,
  Check,
  Zap,
  Battery,
  Sun,
  LockKeyhole,
  LockKeyholeOpen,
  ArrowRightLeft,
  Coins,
  ShieldAlert,
  Download
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { VitalRecord, AppointmentRecord, PrescriptionRecord, PitchSection, BtcTransaction } from "./types";

interface ConsentRecord {
  id: string;
  patientName: string;
  doctorName: string;
  hospitalName: string;
  durationHours: number;
  status: string;
  btcTxid: string;
  expiryDate: string;
}

interface VaccinationRecord {
  id: string;
  childName: string;
  vaccineName: string;
  batchNumber: string;
  doseNumber: number;
  administrationDate: string;
  doctorName: string;
  btcTxid: string;
  ipfsCid: string;
}

interface TelemetryData {
  serialNumber: string;
  status: string;
  batteryVoltage: string;
  solarPower: string;
  temperature: string;
  doorSensor: string;
  lastTamperEvent: string | null;
}

export default function App() {
  // Navigation & Mode Switch
  const [activeTab, setActiveTab] = useState<"overview" | "diagnose" | "vitals" | "treatments" | "consent" | "vaccination" | "security" | "payments">("overview");
  const [showAminataModal, setShowAminataModal] = useState<boolean>(false);
  const [showPrintVaccine, setShowPrintVaccine] = useState<VaccinationRecord | null>(null);

  // Payments & Bitcoin Tontine States
  const [walletBalance, setWalletBalance] = useState<number>(24500);
  const [paymentsList, setPaymentsList] = useState<BtcTransaction[]>([]);
  const [tontineSender, setTontineSender] = useState<string>("");
  const [tontineAmount, setTontineAmount] = useState<string>("10000");
  const [selectedMedicalAct, setSelectedMedicalAct] = useState<string>("consultation");
  const [activeLightningInvoice, setActiveLightningInvoice] = useState<string | null>(null);
  const [payingLightning, setPayingLightning] = useState<boolean>(false);
  const [paymentSuccess, setPaymentSuccess] = useState<boolean>(false);
  const [invoiceType, setInvoiceType] = useState<"tontine" | "medical_act" | null>(null);

  // Vitals State
  const [vitalsList, setVitalsList] = useState<VitalRecord[]>([]);
  const [newVital, setNewVital] = useState({
    bloodPressure: "120/80",
    heartRate: "72",
    bloodSugar: "0.95",
    weight: "74",
    notes: ""
  });

  // Appointments State
  const [appointmentsList, setAppointmentsList] = useState<AppointmentRecord[]>([]);
  const [newAppointment, setNewAppointment] = useState({
    doctorName: "",
    specialty: "Généraliste",
    date: "",
    time: "",
    reason: ""
  });

  // Prescriptions State
  const [prescriptionsList, setPrescriptionsList] = useState<PrescriptionRecord[]>([]);
  const [newPrescription, setNewPrescription] = useState({
    medicine: "",
    dosage: "",
    frequency: "3 fois par jour",
    duration: "",
    doctor: ""
  });

  // Consents State
  const [consentsList, setConsentsList] = useState<ConsentRecord[]>([]);
  const [newConsent, setNewConsent] = useState({
    doctorName: "",
    hospitalName: "CHU de Cotonou",
    durationHours: "24"
  });

  // Vaccinations State
  const [vaccinationsList, setVaccinationsList] = useState<VaccinationRecord[]>([]);
  const [newVaccination, setNewVaccination] = useState({
    childName: "",
    vaccineName: "BCG (Tuberculose)",
    batchNumber: "",
    doseNumber: "1",
    administrationDate: "",
    doctorName: ""
  });

  // Hardware Telemetry State
  const [telemetry, setTelemetry] = useState<TelemetryData>({
    serialNumber: "SP-SEAL-098-BJ",
    status: "NORMAL",
    batteryVoltage: "13.2V",
    solarPower: "42W",
    temperature: "28.5°C",
    doorSensor: "CLOSED",
    lastTamperEvent: null
  });

  // Diagnostics State
  const [symptoms, setSymptoms] = useState("");
  const [duration, setDuration] = useState("2 jours");
  const [intensity, setIntensity] = useState<number>(5);
  const [gender, setGender] = useState("Femme");
  const [age, setAge] = useState("34");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [aiDiagnosis, setAiDiagnosis] = useState<string | null>(null);
  const [diagnosisStep, setDiagnosisStep] = useState<string>("");

  // Daily drug checklist states
  const [treatmentIntakes, setTreatmentIntakes] = useState<Record<string, { morning: boolean; noon: boolean; evening: boolean }>>({
    "1": { morning: true, noon: false, evening: false },
    "2": { morning: true, noon: true, evening: false }
  });

  // Loading States
  const [loading, setLoading] = useState<{
    vitals: boolean;
    appointments: boolean;
    prescriptions: boolean;
    diagnose: boolean;
    consents: boolean;
    vaccinations: boolean;
    telemetry: boolean;
  }>({
    vitals: false,
    appointments: false,
    prescriptions: false,
    diagnose: false,
    consents: false,
    vaccinations: false,
    telemetry: false
  });

  // Pitch Deck Data
  const pitchSections: PitchSection[] = [
    {
      id: "problem",
      title: "La Problématique Nationale",
      subtitle: "Un système de santé fragmenté sous tension chronique",
      iconName: "HeartCrack",
      points: [
        "Aucun historique médical partagé : Un patient soigné à Cotonou n'a aucun dossier accessible à Parakou.",
        "Gaspillage critique des ressources : 35% des dépenses de santé nationales sont perdues en examens biologiques ou radios dupliqués.",
        "Danger d'erreur médicale : Absence de traçabilité des allergies médicamenteuses (pénicilline, etc.) ou antécédents cardiovasculaires."
      ],
      metric: { value: "35%", label: "De budget perdu en examens doublons" }
    },
    {
      id: "solution",
      title: "La Solution Santé Plus",
      subtitle: "L'infrastructure souveraine de carnet de santé portable",
      iconName: "Sparkles",
      points: [
        "Consentement Dynamique (24h/72h) : Le patient autorise le praticien de son choix de manière temporaire.",
        "Horodatage et intégrité Bitcoin : Preuve cryptographique absolue (OP_RETURN) garantissant l'absence de falsification.",
        "Mode Dégradé Robuste (Plan B) : Fonctionne par IPFS et HSM de l'ANAS si les régulations Bitcoin devaient changer."
      ],
      metric: { value: "100%", label: "Dossiers portables cryptés AES-256" }
    },
    {
      id: "business",
      title: "Modèle Économique Cash",
      subtitle: "Projections financières rationnelles sur 18 mois",
      iconName: "Users",
      points: [
        "Abonnement SaaS Clinique : 15 000 FCFA / mois par hôpital ou cabinet connecté (avec 50 patients inclus).",
        "Assureurs & Mutuelles partenaires : 100 FCFA payés à chaque requête d'accès d'un médecin pour accélérer le remboursement.",
        "Diaspora Tontines : 0.5% de frais de gestion sur les virements directs de santé (> 50 000 FCFA), contre 10% pour Western Union."
      ],
      metric: { value: "1.5M FCFA", label: "MRR visé à 18 mois (100 hôpitaux)" }
    },
    {
      id: "unicef",
      title: "Module 6: Carnet de Vaccination",
      subtitle: "Suivi non falsifiable pour l'enfance soutenu par l'UNICEF",
      iconName: "Award",
      points: [
        "Traçabilité vaccinale infalsifiable : Permet à l'État de piloter la couverture vaccinale en temps réel sans fraude de carnet papier.",
        "Identifiants uniques par QR Code : Délivré dès la naissance, portable et accessible universellement par le personnel habilité.",
        "Partenariat d'intégration : Subventions UNICEF et ONG pour éliminer les ruptures de suivi vaccinal en Afrique subsaharienne."
      ],
      metric: { value: "0% Fraude", label: "Garantie par Merkle Tree Bitcoin" }
    }
  ];

  // Fetch initial data
  useEffect(() => {
    fetchVitals();
    fetchAppointments();
    fetchPrescriptions();
    fetchConsents();
    fetchVaccinations();
    fetchTelemetry();
    fetchPayments();
  }, []);

  const fetchVitals = async () => {
    setLoading(p => ({ ...p, vitals: true }));
    try {
      const res = await fetch("/api/vitals");
      if (res.ok) setVitalsList(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(p => ({ ...p, vitals: false }));
    }
  };

  const fetchAppointments = async () => {
    setLoading(p => ({ ...p, appointments: true }));
    try {
      const res = await fetch("/api/appointments");
      if (res.ok) setAppointmentsList(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(p => ({ ...p, appointments: false }));
    }
  };

  const fetchPrescriptions = async () => {
    setLoading(p => ({ ...p, prescriptions: true }));
    try {
      const res = await fetch("/api/prescriptions");
      if (res.ok) setPrescriptionsList(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(p => ({ ...p, prescriptions: false }));
    }
  };

  const fetchConsents = async () => {
    setLoading(p => ({ ...p, consents: true }));
    try {
      const res = await fetch("/api/consents");
      if (res.ok) setConsentsList(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(p => ({ ...p, consents: false }));
    }
  };

  const fetchVaccinations = async () => {
    setLoading(p => ({ ...p, vaccinations: true }));
    try {
      const res = await fetch("/api/vaccinations");
      if (res.ok) setVaccinationsList(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(p => ({ ...p, vaccinations: false }));
    }
  };

  const fetchTelemetry = async () => {
    setLoading(p => ({ ...p, telemetry: true }));
    try {
      const res = await fetch("/api/telemetry");
      if (res.ok) setTelemetry(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(p => ({ ...p, telemetry: false }));
    }
  };

  const fetchPayments = async () => {
    try {
      const resBalance = await fetch("/api/payments/balance");
      if (resBalance.ok) {
        const data = await resBalance.json();
        setWalletBalance(data.balance);
      }
      const resTx = await fetch("/api/payments/transactions");
      if (resTx.ok) {
        setPaymentsList(await resTx.json());
      }
    } catch (e) {
      console.error("Error fetching payments info:", e);
    }
  };

  const handleAddVital = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/vitals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newVital)
      });
      if (res.ok) {
        await fetchVitals();
        setNewVital({ bloodPressure: "120/80", heartRate: "72", bloodSugar: "0.95", weight: "74", notes: "" });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppointment.doctorName || !newAppointment.date || !newAppointment.time) return;
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAppointment)
      });
      if (res.ok) {
        await fetchAppointments();
        setNewAppointment({ doctorName: "", specialty: "Généraliste", date: "", time: "", reason: "" });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelAppointment = async (id: string) => {
    try {
      const res = await fetch(`/api/appointments/${id}`, { method: "DELETE" });
      if (res.ok) await fetchAppointments();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddPrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrescription.medicine || !newPrescription.dosage) return;
    try {
      const res = await fetch("/api/prescriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPrescription)
      });
      if (res.ok) {
        await fetchPrescriptions();
        setNewPrescription({ medicine: "", dosage: "", frequency: "3 fois par jour", duration: "", doctor: "" });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddConsent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newConsent.doctorName) return;
    try {
      const res = await fetch("/api/consents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newConsent)
      });
      if (res.ok) {
        await fetchConsents();
        setNewConsent({ doctorName: "", hospitalName: "CHU de Cotonou", durationHours: "24" });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRevokeConsent = async (id: string) => {
    try {
      const res = await fetch(`/api/consents/${id}/revoke`, { method: "POST" });
      if (res.ok) await fetchConsents();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddVaccination = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVaccination.childName || !newVaccination.vaccineName || !newVaccination.administrationDate) return;
    try {
      const res = await fetch("/api/vaccinations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newVaccination)
      });
      if (res.ok) {
        await fetchVaccinations();
        setNewVaccination({ childName: "", vaccineName: "BCG (Tuberculose)", batchNumber: "", doseNumber: "1", administrationDate: "", doctorName: "" });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSimulateTamper = async (action: "OPEN" | "CLOSE") => {
    try {
      const res = await fetch("/api/telemetry/tamper-sim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action })
      });
      if (res.ok) {
        const data = await res.json();
        setTelemetry(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDiagnose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) return;

    setLoading(p => ({ ...p, diagnose: true }));
    setAiDiagnosis(null);

    const steps = [
      "Initialisation de l'analyse sémantique...",
      "Traitement de la symptomatologie clinique...",
      "Comparaison avec la taxonomie des maladies béninoises...",
      "Calcul de la sévérité et des drapeaux rouges...",
      "Génération de la fiche d'orientation médecin..."
    ];

    let stepIdx = 0;
    setDiagnosisStep(steps[0]);

    const interval = setInterval(() => {
      if (stepIdx < steps.length - 1) {
        stepIdx++;
        setDiagnosisStep(steps[stepIdx]);
      }
    }, 800);

    try {
      const res = await fetch("/api/gemini/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symptoms,
          duration,
          intensity,
          age,
          gender,
          notes: additionalNotes
        })
      });

      clearInterval(interval);
      if (res.ok) {
        const data = await res.json();
        setAiDiagnosis(data.analysis);
      }
    } catch {
      clearInterval(interval);
      setAiDiagnosis("<p class='text-rose-600'>Erreur de communication avec le microservice IA SantePlus.</p>");
    } finally {
      setLoading(p => ({ ...p, diagnose: false }));
    }
  };

  const [paymentError, setPaymentError] = useState<string | null>(null);

  const handleTontinePayment = async (senderName: string, amountFcf: number) => {
    try {
      setPayingLightning(true);
      setPaymentSuccess(false);
      setPaymentError(null);
      
      // Simulate Lightning Network flow
      await new Promise(resolve => setTimeout(resolve, 2200));

      const btcTxid = "f3b8" + Math.random().toString(16).substring(2, 10) + "ea45bc" + Math.random().toString(16).substring(2, 10);
      const res = await fetch("/api/payments/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: senderName || "Anonyme (Diaspora)",
          amountFcf,
          amountSats: amountFcf * 3,
          btcTxid
        })
      });
      if (res.ok) {
        await fetchPayments();
        setPaymentSuccess(true);
      } else {
        const err = await res.json();
        setPaymentError(err.error || "Échec de l'enregistrement de la tontine.");
      }
    } catch (e: any) {
      console.error(e);
      setPaymentError("Erreur réseau ou serveur.");
    } finally {
      setPayingLightning(false);
    }
  };

  const handleMedicalActPayment = async (actName: string, amountFcf: number, clinicName: string) => {
    try {
      setPayingLightning(true);
      setPaymentSuccess(false);
      setPaymentError(null);

      // Simulate Lightning Network flow
      await new Promise(resolve => setTimeout(resolve, 2000));

      const res = await fetch("/api/payments/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actName,
          amountFcf,
          amountSats: amountFcf * 3,
          recipient: clinicName
        })
      });
      if (res.ok) {
        await fetchPayments();
        setPaymentSuccess(true);
      } else {
        const errData = await res.json();
        setPaymentError(errData.error || "Erreur de paiement.");
      }
    } catch (e) {
      console.error(e);
      setPaymentError("Erreur réseau ou serveur.");
    } finally {
      setPayingLightning(false);
    }
  };

  const toggleIntake = (id: string, shift: "morning" | "noon" | "evening") => {
    setTreatmentIntakes(prev => {
      const curr = prev[id] || { morning: false, noon: false, evening: false };
      return {
        ...prev,
        [id]: { ...curr, [shift]: !curr[shift] }
      };
    });
  };

  const getAdherenceRate = () => {
    const list = prescriptionsList.length > 0 ? prescriptionsList : [{ id: "1" }, { id: "2" }];
    let totalDoses = list.length * 3;
    let takenDoses = 0;
    list.forEach(p => {
      const intakes = treatmentIntakes[p.id] || { morning: false, noon: false, evening: false };
      if (intakes.morning) takenDoses++;
      if (intakes.noon) takenDoses++;
      if (intakes.evening) takenDoses++;
    });
    return Math.round((takenDoses / totalDoses) * 100) || 0;
  };

  const getBpStatus = (bp: string) => {
    try {
      const [sysS, diaS] = bp.split("/");
      const sys = parseInt(sysS);
      const dia = parseInt(diaS);
      if (sys >= 140 || dia >= 90) return { label: "Élevée (HTA)", color: "text-rose-600 bg-rose-50 border-rose-100" };
      if (sys < 90 || dia < 60) return { label: "Basse (Hypotension)", color: "text-amber-600 bg-amber-50 border-amber-100" };
      return { label: "Normale", color: "text-emerald-600 bg-emerald-50 border-emerald-100" };
    } catch {
      return { label: "Indéfini", color: "text-slate-500 bg-slate-50 border-slate-100" };
    }
  };

  const renderPulseChart = () => {
    const list = [...vitalsList].reverse();
    if (list.length < 2) {
      return (
        <div className="h-40 flex flex-col items-center justify-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-6 text-center">
          <Activity className="w-8 h-8 text-slate-300 mb-2 animate-pulse" />
          <p className="text-xs text-slate-400">Enregistrez au moins 2 mesures de pouls pour afficher la courbe de tendance.</p>
        </div>
      );
    }

    const width = 500;
    const height = 160;
    const pad = 20;
    const hrValues = list.map(v => v.heartRate);
    const minHr = Math.min(...hrValues, 60) - 5;
    const maxHr = Math.max(...hrValues, 100) + 5;
    const hrRange = maxHr - minHr;

    const points = list.map((v, idx) => {
      const x = pad + (idx * (width - 2 * pad)) / (list.length - 1);
      const y = height - pad - ((v.heartRate - minHr) * (height - 2 * pad)) / hrRange;
      return { x, y, val: v.heartRate, date: new Date(v.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) };
    });

    const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

    return (
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Évolution physiologique</span>
            <h4 className="text-sm font-bold text-slate-900">Rythme Cardiaque Clinique (Pouls BPM)</h4>
          </div>
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> ECG Live
          </span>
        </div>
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
          <line x1={pad} y1={pad} x2={width - pad} y2={pad} stroke="#f1f5f9" strokeDasharray="3 3" />
          <line x1={pad} y1={height / 2} x2={width - pad} y2={height / 2} stroke="#f1f5f9" strokeDasharray="3 3" />
          <line x1={pad} y1={height - pad} x2={width - pad} y2={height - pad} stroke="#e2e8f0" strokeWidth="1" />
          <path d={pathD} fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
              <text x={p.x} y={p.y - 10} textAnchor="middle" className="font-mono text-[10px] font-bold fill-slate-800">{p.val}</text>
              <text x={p.x} y={height - 5} textAnchor="middle" className="text-[9px] fill-slate-400">{p.date}</text>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  return (
    <div id="santeplus-scf-app" className="w-full h-screen bg-slate-50 flex overflow-hidden font-sans text-slate-800">
      
      {/* LEFT SIDEBAR (No Telemetry logs or credit lines to keep design pure) */}
      <aside id="app-sidebar" className="w-64 bg-white border-r border-slate-200 hidden lg:flex flex-col h-full shrink-0">
        
        {/* Brand Area */}
        <div className="p-6 flex items-center gap-3 border-b border-slate-100">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200 text-white font-bold text-xl">
            S+
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-emerald-950 leading-none">
              SANTÉ PLUS
            </h1>
            <span className="text-[10px] text-emerald-600 font-bold block mt-1 tracking-wider uppercase">Souveraineté Nationale</span>
          </div>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          
          <div className="px-3 pb-2">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Souveraineté & Vision</span>
          </div>

          <button
            onClick={() => { setActiveTab("overview"); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 text-left ${
              activeTab === "overview"
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-100"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Presentation className="w-4 h-4" />
            <span>Vue d'ensemble</span>
          </button>

          <div className="px-3 pt-6 pb-2">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Espace Clinique</span>
          </div>

          <button
            onClick={() => { setActiveTab("diagnose"); }}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-left ${
              activeTab === "diagnose"
                ? "bg-emerald-50 text-emerald-700 font-semibold"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <div className="flex items-center gap-3">
              <Brain className="w-4 h-4" />
              <span>Diagnostic IA</span>
            </div>
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-600 font-mono">Gemini 3.5</span>
          </button>

          <button
            onClick={() => { setActiveTab("vitals"); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-left ${
              activeTab === "vitals"
                ? "bg-emerald-50 text-emerald-700 font-semibold"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Carnet Physiologique</span>
          </button>

          <button
            onClick={() => { setActiveTab("consent"); }}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-left ${
              activeTab === "consent"
                ? "bg-emerald-50 text-emerald-700 font-semibold"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-4 h-4" />
              <span>Consentement (24/72h)</span>
            </div>
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-mono">Loi 2017-20</span>
          </button>

          <button
            onClick={() => { setActiveTab("treatments"); }}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-left ${
              activeTab === "treatments"
                ? "bg-emerald-50 text-emerald-700 font-semibold"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <div className="flex items-center gap-3">
              <ClipboardList className="w-4 h-4" />
              <span>Suivi Traitements</span>
            </div>
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono">
              {getAdherenceRate()}%
            </span>
          </button>

          <button
            onClick={() => { setActiveTab("vaccination"); }}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-left ${
              activeTab === "vaccination"
                ? "bg-emerald-50 text-emerald-700 font-semibold"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <div className="flex items-center gap-3">
              <Award className="w-4 h-4" />
              <span>Vaccination Enfants</span>
            </div>
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 font-mono">UNICEF</span>
          </button>

          <button
            onClick={() => { setActiveTab("payments"); }}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-left ${
              activeTab === "payments"
                ? "bg-emerald-50 text-emerald-700 font-semibold"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <div className="flex items-center gap-3">
              <Coins className="w-4 h-4 text-amber-500" />
              <span>Paiements & Tontine BTC</span>
            </div>
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-mono">Lightning</span>
          </button>

          <button
            onClick={() => { setActiveTab("security"); }}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-left ${
              activeTab === "security"
                ? "bg-emerald-50 text-emerald-700 font-semibold"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <div className="flex items-center gap-3">
              <Lock className="w-4 h-4" />
              <span>Boîtier S+ Seal (Rural)</span>
            </div>
            {telemetry.status === "TAMPERED_ALERT" && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
            )}
          </button>
        </nav>

        {/* Bottom Status Widget as requested in Sleek Interface */}
        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-950 rounded-2xl p-4 text-left">
            <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest block mb-1">Infrastructures Nationales</span>
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
              <span className="text-white text-xs font-semibold">Preuves Bitcoin : ON</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-normal">Horodatages validés de la Loi N°2017-20.</p>
          </div>
        </div>
      </aside>

      {/* MAIN LAYOUT */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* HEADER */}
        <header className="h-20 bg-white border-b border-slate-200 px-6 md:px-8 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded border border-emerald-100 uppercase">
                Dossier Médical Actif
              </span>
              <span className="text-slate-300 text-xs">|</span>
              <h2 className="text-lg md:text-xl font-bold text-slate-900">
                Patient : Aminata Diallo
              </h2>
            </div>
            <p className="text-xs text-slate-500 italic mt-0.5">
              Identifiant National Souverain : BJ-983-D4
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full text-slate-600 text-xs font-semibold">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              Réseau National Synchrone
            </div>
            <div 
              onClick={() => { setActiveTab("vitals"); }}
              className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-extrabold flex items-center justify-center text-sm shadow-sm cursor-pointer hover:bg-emerald-100 transition"
              title="Accéder au carnet d'Aminata"
            >
              AD
            </div>
          </div>
        </header>

        {/* CONTAINER */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
          
          {/* HIGH-CONTRAST CONTEXT BANNER */}
          <div className="bg-slate-900 text-white p-5 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl border border-slate-800">
            <div className="text-left space-y-1">
              <div className="flex items-center gap-2">
                <span className="bg-amber-500 text-slate-950 text-[10px] uppercase font-black px-2 py-0.5 rounded shadow">
                  TONTINE BITCOIN ⚡
                </span>
                <span className="text-xs font-semibold text-amber-400">Canal Lightning Actif</span>
              </div>
              <p className="text-xs text-slate-300">
                Grâce au protocole Bitcoin, la diaspora d'Aminata Diallo finance directement ses soins cliniques en temps réel sans frais intermédiaires. Solde actuel : <strong className="text-amber-300">{walletBalance.toLocaleString()} FCFA</strong>.
              </p>
            </div>
            
            <div className="bg-white/10 p-1.5 rounded-2xl flex items-center gap-1.5 shrink-0 w-full md:w-auto">
              <button
                onClick={() => { setActiveTab("payments"); }}
                className="flex-1 md:flex-initial px-4 py-2 bg-amber-500 text-slate-950 rounded-xl text-xs font-bold transition-all duration-200 hover:bg-amber-400 shadow-lg shadow-amber-500/10"
              >
                Gérer la Tontine & Payer
              </button>
              <button
                onClick={() => { setActiveTab("overview"); }}
                className="flex-1 md:flex-initial px-4 py-2 text-white hover:bg-white/10 rounded-xl text-xs font-bold transition-all duration-200"
              >
                Voir l'Architecture
              </button>
            </div>
          </div>

          {/* DYNAMIC VIEW CONTAINER */}
          <AnimatePresence mode="wait">
            
            {/* TAB 1: OVERVIEW & VISION */}
            {activeTab === "overview" && (
              <motion.div
                key="overview-deck"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-8"
              >
                {/* 1.1 AMINATA STORYTELLING DRUM CLINICAL & DRAMA PANEL */}
                <div className="bg-gradient-to-r from-emerald-900 to-slate-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
                  <div className="relative z-10 space-y-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest bg-emerald-950/80 px-2.5 py-1 rounded-full">
                          L'Histoire d'Aminata V2 — L'Impact Réel
                        </span>
                        <h3 className="text-xl md:text-2xl font-black mt-2 leading-tight">Le drame financier évité de justesse</h3>
                      </div>
                      <button 
                        onClick={() => setShowAminataModal(true)}
                        className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Lire l'histoire complète (Sketch)
                      </button>
                    </div>

                    <p className="text-sm text-slate-300 leading-relaxed max-w-4xl">
                      Une infirmière de 34 ans se réveille à Cotonou avec des douleurs abdominales aiguës. Sans <strong>SANTÉ PLUS</strong>, elle doit repayer un bilan sanguin complet et une échographie (coût : <strong>12 000 FCFA</strong>, soit un tiers de son salaire mensuel) bien qu'elle l'ait déjà effectué 6 mois plus tôt à Parakou. Pire, le médecin ignore son allergie critique à la pénicilline. Avec SANTÉ PLUS, l'accès sécurisé est accordé pour 24 heures, le doublon d'examen est évité (0 FCFA dépensé), et l'alerte d'allergie évite un choc anaphylactique mortel.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10">
                      <div className="bg-white/5 p-4 rounded-2xl">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Avant (Fragmentation)</span>
                        <p className="text-sm font-bold text-rose-400 mt-1">12 000 FCFA perdus + Risque Vital</p>
                      </div>
                      <div className="bg-white/5 p-4 rounded-2xl">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Après (Santé Plus)</span>
                        <p className="text-sm font-bold text-emerald-400 mt-1">0 FCFA dépensé + Diagnostic sûr</p>
                      </div>
                      <div className="bg-emerald-950/60 p-4 rounded-2xl border border-emerald-500/20">
                        <span className="text-[10px] font-bold text-emerald-300 uppercase">Impact Sociétal</span>
                        <p className="text-sm font-bold text-white mt-1">Dignité familiale & vie préservée</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 1.2 BENTO GRIDS OF THE 4 PILLARS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {pitchSections.map((section) => (
                    <div 
                      key={section.id} 
                      className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-200"
                    >
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-700">
                            {section.iconName === "HeartCrack" && <Heart className="w-5 h-5 text-rose-500" />}
                            {section.iconName === "Sparkles" && <Sparkles className="w-5 h-5" />}
                            {section.iconName === "Users" && <Users className="w-5 h-5" />}
                            {section.iconName === "Award" && <Award className="w-5 h-5 text-sky-600" />}
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{section.subtitle}</span>
                            <h4 className="font-extrabold text-slate-900 text-sm">{section.title}</h4>
                          </div>
                        </div>

                        <ul className="space-y-2">
                          {section.points.map((p, idx) => (
                            <li key={idx} className="text-xs text-slate-600 leading-relaxed flex items-start gap-2">
                              <span className="text-emerald-500 font-bold mt-0.5">&bull;</span>
                              <span>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {section.metric && (
                        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center bg-slate-50 -mx-6 -mb-6 p-4 rounded-b-3xl">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{section.metric.label}</span>
                          <span className="text-xs font-black font-mono text-emerald-800 bg-emerald-100 border border-emerald-200 px-3 py-1 rounded-xl">
                            {section.metric.value}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* 1.3 DIASPORA COMPARATIVE GRAPH & TONTINE EXPLANATORY WIDGET */}
                <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Le levier de la Diaspora Béninoise : Western Union vs Tontine Santé Plus</h3>
                    <p className="text-xs text-slate-500">Optimisation drastique des frais pour assurer un financement direct de l'hôpital de destination</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                        <div className="flex justify-between text-xs font-bold text-slate-700">
                          <span> Western Union / Express Union</span>
                          <span className="text-rose-600">10% de frais moyen</span>
                        </div>
                        <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-rose-500 w-[100%]"></div>
                        </div>
                        <p className="text-[11px] text-slate-500">Fonds versés en cash non suivis, souvent détournés des besoins de santé de l'enfant ou de la mère.</p>
                      </div>

                      <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 space-y-2">
                        <div className="flex justify-between text-xs font-bold text-emerald-950">
                          <span> Tontine Santé Plus (Natif Lightning/EASYSpeand)</span>
                          <span className="text-emerald-700">0.5% de frais</span>
                        </div>
                        <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 w-[5%]"></div>
                        </div>
                        <p className="text-[11px] text-emerald-800">Fonds transférés directement sur le dossier médical de l'hôpital béninois. Traçabilité absolue assurée.</p>
                      </div>
                    </div>

                    <div className="bg-slate-950 text-white p-5 rounded-2xl flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold">
                          <Coins className="w-4 h-4" /> Bitcoin Blockchain Ledger
                        </div>
                        <h4 className="text-sm font-bold">Pourquoi Bitcoin & Lightning Network ?</h4>
                        <p className="text-xs text-slate-400 leading-normal">
                          Nous utilisons Bitcoin non pas comme un instrument spéculatif, mais comme une <strong>infrastructure publique de confiance et de règlement universel instantané</strong> à frais quasi-nuls. Chaque transaction de tontine ou d'horodatage de consentement médical est ancrée à vie dans un grand livre infalsifiable.
                        </p>
                      </div>
                      <div className="text-[10px] text-slate-500 italic mt-4 border-t border-white/5 pt-2">
                        Aucune dépendance tiers : l'hôpital reçoit des FCFA via nos passerelles régionales.
                      </div>
                    </div>
                  </div>
                </div>

              </motion.div>
            )}

            {/* TAB 2: DIAGNOSTIC IA */}
            {activeTab === "diagnose" && (
              <motion.div
                key="tab-diagnose"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-700">
                      <Brain className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">Pré-orientation Clinique SantePlus AI</h2>
                      <p className="text-xs text-slate-500">Intelligence Souveraine connectée à l'API de Gemini 3.5 pour limiter la surcharge des urgences</p>
                    </div>
                  </div>

                  <form onSubmit={handleDiagnose} className="space-y-6">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Description précise des symptômes ressentis</label>
                      <textarea
                        value={symptoms}
                        onChange={(e) => setSymptoms(e.target.value)}
                        placeholder="Ex : J'ai de violents maux de tête depuis hier soir avec de la fièvre (39°C) et un sentiment de fatigue extrême."
                        className="w-full min-h-[110px] p-3 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:outline-none transition"
                        required
                      ></textarea>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Durée d'apparition</label>
                        <select
                          value={duration}
                          onChange={(e) => setDuration(e.target.value)}
                          className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        >
                          <option value="Quelques heures">Quelques heures</option>
                          <option value="1 jour">1 jour</option>
                          <option value="2 jours">2 jours</option>
                          <option value="3 à 5 jours">3 à 5 jours</option>
                          <option value="Plus d'une semaine">Plus d'une semaine</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Gêne & intensité ressentie ({intensity}/10)</label>
                        <div className="flex items-center gap-4 py-2">
                          <input
                            type="range"
                            min="1"
                            max="10"
                            value={intensity}
                            onChange={(e) => setIntensity(Number(e.target.value))}
                            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                          />
                          <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-xl">{intensity}/10</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Âge du patient</label>
                        <input
                          type="number"
                          value={age}
                          onChange={(e) => setAge(e.target.value)}
                          className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Genre biologique</label>
                        <div className="flex gap-2">
                          {["Homme", "Femme"].map((g) => (
                            <button
                              key={g}
                              type="button"
                              onClick={() => setGender(g)}
                              className={`flex-1 py-2.5 text-xs font-bold rounded-xl border transition ${
                                gender === g
                                  ? "bg-emerald-600 border-emerald-600 text-white"
                                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                              }`}
                            >
                              {g}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Antécédents / Allergies</label>
                        <input
                          type="text"
                          value={additionalNotes}
                          onChange={(e) => setAdditionalNotes(e.target.value)}
                          placeholder="Ex: asthme, allergie pénicilline"
                          className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-start gap-2 max-w-lg">
                        <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        <p className="text-[10px] text-slate-400 italic leading-snug">
                          Conformément à la loi N°2017-20 du Bénin, ces données sont chiffrées de bout en bout et ne sont stockées sur aucun serveur tiers en clair. L'analyse est anonymisée avant soumission à l'IA.
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={loading.diagnose}
                        className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-6 py-3.5 rounded-2xl transition flex items-center justify-center gap-2 shadow disabled:opacity-50 shrink-0"
                      >
                        {loading.diagnose ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>{diagnosisStep}</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            <span>Lancer l'analyse intelligente</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>

                  {/* Diagnosis AI Output Container */}
                  <AnimatePresence>
                    {aiDiagnosis && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-8 pt-8 border-t border-slate-200 space-y-4 text-left"
                      >
                        <div className="p-6 bg-slate-50 border border-slate-200 rounded-3xl space-y-4">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            <h3 className="text-sm font-bold text-emerald-950 uppercase tracking-wider">Fiche clinique d'orientation générée</h3>
                          </div>
                          
                          <div 
                            className="text-xs text-slate-700 space-y-3 leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: aiDiagnosis }}
                          />

                          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200/50">
                            <button 
                              onClick={() => window.print()}
                              className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                            >
                              <Printer className="w-3.5 h-3.5" /> Imprimer le rapport
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {/* TAB 3: CARNET PHYSIOLOGIQUE */}
            {activeTab === "vitals" && (
              <motion.div
                key="tab-vitals"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8"
              >
                {/* Visualizer and list column */}
                <div className="lg:col-span-2 space-y-6">
                  {renderPulseChart()}

                  {/* Vitals Table */}
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">Mesures physiologiques stockées</h4>
                        <p className="text-xs text-slate-400">Carnet électronique accessible au médecin traitant</p>
                      </div>
                      <span className="text-xs text-slate-400 font-mono">Nombre d'enregistrements : {vitalsList.length}</span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 bg-slate-50/50">
                            <th className="px-6 py-3">Date</th>
                            <th className="px-6 py-3">Tension (mmHg)</th>
                            <th className="px-6 py-3">Pouls (BPM)</th>
                            <th className="px-6 py-3">Glycémie (g/L)</th>
                            <th className="px-6 py-3">Poids (kg)</th>
                            <th className="px-6 py-3">Diagnostic status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {vitalsList.map((vital) => {
                            const bpStatus = getBpStatus(vital.bloodPressure);
                            return (
                              <tr key={vital.id} className="hover:bg-slate-50 transition">
                                <td className="px-6 py-4 font-medium text-slate-500">
                                  {new Date(vital.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
                                </td>
                                <td className="px-6 py-4 font-mono font-bold text-slate-900">{vital.bloodPressure}</td>
                                <td className="px-6 py-4 font-mono font-bold text-slate-900">{vital.heartRate} BPM</td>
                                <td className="px-6 py-4 font-mono text-slate-600">{vital.bloodSugar || "0.95"} g/L</td>
                                <td className="px-6 py-4 font-mono text-slate-600">{vital.weight} kg</td>
                                <td className="px-6 py-4">
                                  <span className={`px-2.5 py-1 text-[10px] font-bold rounded-lg uppercase border ${bpStatus.color}`}>
                                    {bpStatus.label}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Adding new vitals form */}
                <div className="lg:col-span-1">
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Enregistrer de nouvelles constantes</h4>
                      <p className="text-xs text-slate-400">Entrée manuelle rapide par le patient</p>
                    </div>

                    <form onSubmit={handleAddVital} className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Tension artérielle (Systolique/Diastolique)</label>
                        <input
                          type="text"
                          value={newVital.bloodPressure}
                          onChange={(e) => setNewVital(p => ({ ...p, bloodPressure: e.target.value }))}
                          placeholder="Ex: 120/80"
                          className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono font-bold text-center"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Pouls (BPM)</label>
                          <input
                            type="number"
                            value={newVital.heartRate}
                            onChange={(e) => setNewVital(p => ({ ...p, heartRate: e.target.value }))}
                            className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono font-bold text-center"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Glycémie (g/L)</label>
                          <input
                            type="text"
                            value={newVital.bloodSugar}
                            onChange={(e) => setNewVital(p => ({ ...p, bloodSugar: e.target.value }))}
                            className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-center"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Poids corporel (Kg)</label>
                        <input
                          type="text"
                          value={newVital.weight}
                          onChange={(e) => setNewVital(p => ({ ...p, weight: e.target.value }))}
                          className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono font-bold text-center"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Notes ou symptômes associés</label>
                        <input
                          type="text"
                          value={newVital.notes}
                          onChange={(e) => setNewVital(p => ({ ...p, notes: e.target.value }))}
                          placeholder="Ex: mesuré au repos au saut du lit"
                          className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-xl transition shadow"
                      >
                        Enregistrer dans le carnet
                      </button>
                    </form>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 4: CONSENTEMENTS DYNAMIQUES */}
            {activeTab === "consent" && (
              <motion.div
                key="tab-consent"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8"
              >
                {/* Active consents list */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">Consentement Médical Dynamique (Loi N°2017-20)</h3>
                      <p className="text-xs text-slate-500">
                        Le patient garde la souveraineté totale de ses données de santé. Autorisez temporairement un praticien ou un hôpital. L'autorisation s'autodétruit et est scellée par horodatage cryptographique Bitcoin OP_RETURN.
                      </p>
                    </div>

                    <div className="space-y-4">
                      {consentsList.map((consent) => {
                        const isExpired = new Date(consent.expiryDate).getTime() < Date.now();
                        const isRevoked = consent.status === "Révoyé";
                        return (
                          <div 
                            key={consent.id} 
                            className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
                              isRevoked || isExpired
                                ? "bg-slate-50 border-slate-100 opacity-60"
                                : "bg-emerald-50/50 border-emerald-100"
                            }`}
                          >
                            <div className="space-y-1 text-left">
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-slate-950 text-sm">{consent.doctorName}</h4>
                                <span className="text-xs text-slate-400">({consent.hospitalName})</span>
                              </div>
                              <p className="text-xs text-slate-600">
                                Accès autorisé pour une durée de <strong>{consent.durationHours} heures</strong>.
                              </p>
                              <div className="pt-2 flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                                <Lock className="w-3 h-3 text-emerald-600" />
                                <span>Preuve Bitcoin : </span>
                                <a 
                                  href={`https://mempool.space/fr/testnet/tx/${consent.btcTxid}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-emerald-700 font-bold underline hover:text-emerald-900"
                                >
                                  {consent.btcTxid.substring(0, 16)}...
                                </a>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <div className="text-right">
                                <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                  isRevoked
                                    ? "bg-rose-100 text-rose-700"
                                    : isExpired
                                      ? "bg-slate-200 text-slate-700"
                                      : "bg-emerald-100 text-emerald-700"
                                }`}>
                                  {isRevoked ? "Révoyé" : isExpired ? "Expiré" : "Actif"}
                                </span>
                                {!isRevoked && !isExpired && (
                                  <span className="block text-[9px] text-slate-400 mt-1 font-mono">
                                    Expire : {new Date(consent.expiryDate).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                                  </span>
                                )}
                              </div>

                              {!isRevoked && !isExpired && (
                                <button
                                  onClick={() => handleRevokeConsent(consent.id)}
                                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl transition"
                                >
                                  Révoquer
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Grant new consent form */}
                <div className="lg:col-span-1">
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Générer une autorisation d'accès</h4>
                      <p className="text-xs text-slate-400">S'autodétruit après expiration</p>
                    </div>

                    <form onSubmit={handleAddConsent} className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Médecin bénéficiaire</label>
                        <input
                          type="text"
                          value={newConsent.doctorName}
                          onChange={(e) => setNewConsent(p => ({ ...p, doctorName: e.target.value }))}
                          placeholder="Ex: Dr. Sophie Bernard"
                          className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Établissement de santé</label>
                        <input
                          type="text"
                          value={newConsent.hospitalName}
                          onChange={(e) => setNewConsent(p => ({ ...p, hospitalName: e.target.value }))}
                          className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Durée de validité de l'accès</label>
                        <select
                          value={newConsent.durationHours}
                          onChange={(e) => setNewConsent(p => ({ ...p, durationHours: e.target.value }))}
                          className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                        >
                          <option value="24">24 Heures (Consultation simple)</option>
                          <option value="72">72 Heures (Suivi / Hospitalisation)</option>
                          <option value="1">1 Heure (Urgence ponctuelle)</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-xl transition shadow flex items-center justify-center gap-1.5"
                      >
                        <ShieldCheck className="w-4 h-4" /> Signer & horoder sur Bitcoin
                      </button>
                    </form>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 5: SUIVI TRAITEMENTS */}
            {activeTab === "treatments" && (
              <motion.div
                key="tab-treatments"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8"
              >
                {/* Active treatments & daily intake checklist */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">Checklist d'observance du traitement</h3>
                      <p className="text-xs text-slate-500">Cochez vos prises quotidiennes pour générer le score d'adhésion thérapeutique du jour.</p>
                    </div>

                    <div className="space-y-4">
                      {prescriptionsList.map((p) => {
                        const intake = treatmentIntakes[p.id] || { morning: false, noon: false, evening: false };
                        return (
                          <div key={p.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="text-left space-y-1">
                              <h4 className="font-bold text-slate-900 text-sm">{p.medicine}</h4>
                              <p className="text-xs text-slate-500">Dosage : {p.dosage} | Fréquence : {p.frequency}</p>
                              <p className="text-[10px] text-slate-400">Prescrit par : {p.doctor || "Généraliste"}</p>
                            </div>

                            {/* Intakes checkboxes */}
                            <div className="flex gap-2">
                              {([
                                { key: "morning", label: "Matin" },
                                { key: "noon", label: "Midi" },
                                { key: "evening", label: "Soir" }
                              ] as const).map((shift) => (
                                <button
                                  key={shift.key}
                                  type="button"
                                  onClick={() => toggleIntake(p.id, shift.key)}
                                  className={`px-3 py-1.5 text-xs font-bold rounded-xl border flex items-center gap-1 transition ${
                                    intake[shift.key]
                                      ? "bg-emerald-600 border-emerald-600 text-white"
                                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                                  }`}
                                >
                                  {intake[shift.key] && <Check className="w-3.5 h-3.5" />}
                                  <span>{shift.label}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Score visualization & prescribe form */}
                <div className="lg:col-span-1 space-y-6">
                  {/* Observance ring score */}
                  <div className="bg-slate-950 text-white p-6 rounded-3xl text-center space-y-4">
                    <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Observance du jour</h4>
                    <div className="inline-flex items-center justify-center relative w-24 h-24 bg-white/5 rounded-full border border-white/10">
                      <span className="text-2xl font-black font-mono text-white">{getAdherenceRate()}%</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-normal">
                      Un taux supérieur à <strong>80%</strong> garantit la stabilité thérapeutique clinique et évite les complications critiques.
                    </p>
                  </div>

                  {/* Add prescription form */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                    <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Ajouter un médicament</h4>
                    <form onSubmit={handleAddPrescription} className="space-y-4">
                      <input
                        type="text"
                        placeholder="Nom du médicament (ex: Kardegic)"
                        value={newPrescription.medicine}
                        onChange={(e) => setNewPrescription(p => ({ ...p, medicine: e.target.value }))}
                        className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Dosage (ex: 1 sachet)"
                        value={newPrescription.dosage}
                        onChange={(e) => setNewPrescription(p => ({ ...p, dosage: e.target.value }))}
                        className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Fréquence (ex: 1 fois par jour)"
                        value={newPrescription.frequency}
                        onChange={(e) => setNewPrescription(p => ({ ...p, frequency: e.target.value }))}
                        className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                        required
                      />
                      <button
                        type="submit"
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl transition"
                      >
                        Ajouter à l'ordonnance
                      </button>
                    </form>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 6: VACCINATIONS ENFANTS (MODULE 6) */}
            {activeTab === "vaccination" && (
              <motion.div
                key="tab-vaccination"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8"
              >
                {/* List of vaccinated children */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="text-left">
                        <span className="text-[10px] bg-sky-50 text-sky-700 font-bold px-2.5 py-0.5 rounded border border-sky-100 uppercase tracking-widest">
                          Module 6 UNICEF
                        </span>
                        <h3 className="font-extrabold text-slate-900 text-base mt-1.5">Registre de Vaccination Bitcoin</h3>
                        <p className="text-xs text-slate-500 mt-0.5">Carnets pédiatriques infalsifiables certifiés par horodatage OP_RETURN</p>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 bg-slate-50/50">
                            <th className="px-6 py-3">Enfant</th>
                            <th className="px-6 py-3">Vaccin / Dose</th>
                            <th className="px-6 py-3">Lot (Batch)</th>
                            <th className="px-6 py-3">Date d'Administration</th>
                            <th className="px-6 py-3">Rapports & Certificat</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {vaccinationsList.map((v) => (
                            <tr key={v.id} className="hover:bg-slate-50 transition">
                              <td className="px-6 py-4 flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-xs">
                                  {v.childName.substring(0, 2).toUpperCase()}
                                </div>
                                <span className="font-bold text-slate-800">{v.childName}</span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="font-semibold text-slate-900">{v.vaccineName}</div>
                                <span className="text-[10px] text-slate-400">Dose : {v.doseNumber}</span>
                              </td>
                              <td className="px-6 py-4 font-mono font-bold text-slate-500">{v.batchNumber}</td>
                              <td className="px-6 py-4 font-medium text-slate-600">
                                {new Date(v.administrationDate).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                              </td>
                              <td className="px-6 py-4">
                                <button
                                  onClick={() => setShowPrintVaccine(v)}
                                  className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold rounded-xl transition flex items-center gap-1"
                                >
                                  <Printer className="w-3.5 h-3.5" /> Générer
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Administration of new vaccine */}
                <div className="lg:col-span-1">
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Enregistrer une dose de vaccin</h4>
                      <p className="text-xs text-slate-400">Scellement de santé publique</p>
                    </div>

                    <form onSubmit={handleAddVaccination} className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Nom de l'enfant</label>
                        <input
                          type="text"
                          value={newVaccination.childName}
                          onChange={(e) => setNewVaccination(p => ({ ...p, childName: e.target.value }))}
                          placeholder="Ex: Kofi Diallo"
                          className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Vaccin à administrer</label>
                        <select
                          value={newVaccination.vaccineName}
                          onChange={(e) => setNewVaccination(p => ({ ...p, vaccineName: e.target.value }))}
                          className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-bold"
                        >
                          <option value="BCG (Tuberculose)">BCG (Tuberculose)</option>
                          <option value="VPO (Poliomyélite)">VPO (Poliomyélite)</option>
                          <option value="DTC (Diphtérie, Tétanos, Coqueluche)">DTC (Diphtérie, Tétanos, Coqueluche)</option>
                          <option value="ROR (Rougeole, Oreillons, Rubéole)">ROR (Rougeole, Oreillons, Rubéole)</option>
                          <option value="Fièvre Jaune">Fièvre Jaune</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Numéro de lot</label>
                          <input
                            type="text"
                            value={newVaccination.batchNumber}
                            onChange={(e) => setNewVaccination(p => ({ ...p, batchNumber: e.target.value }))}
                            placeholder="BCG-2026-X"
                            className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Numéro de dose</label>
                          <select
                            value={newVaccination.doseNumber}
                            onChange={(e) => setNewVaccination(p => ({ ...p, doseNumber: e.target.value }))}
                            className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                          >
                            <option value="1">1ère Dose</option>
                            <option value="2">2ème Dose</option>
                            <option value="3">3ème Dose (Rappel)</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Date d'administration</label>
                        <input
                          type="date"
                          value={newVaccination.administrationDate}
                          onChange={(e) => setNewVaccination(p => ({ ...p, administrationDate: e.target.value }))}
                          className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-semibold text-center"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Praticien signataire</label>
                        <input
                          type="text"
                          value={newVaccination.doctorName}
                          onChange={(e) => setNewVaccination(p => ({ ...p, doctorName: e.target.value }))}
                          placeholder="Dr. Sophie Bernard"
                          className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs py-3 rounded-xl transition shadow flex items-center justify-center gap-1"
                      >
                        <Award className="w-4 h-4" /> Signer & Transmettre UNICEF
                      </button>
                    </form>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 7: BOÎTIER SECURE (RURAL) */}
            {activeTab === "security" && (
              <motion.div
                key="tab-security"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8"
              >
                {/* Visualizer box with simulator button */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm text-left space-y-6">
                    <div>
                      <span className="text-[10px] bg-rose-50 text-rose-700 font-bold px-2.5 py-1 rounded border border-rose-100 uppercase tracking-widest">
                        Sécurité Physique active
                      </span>
                      <h3 className="font-extrabold text-slate-900 text-lg mt-2">Boîtier Santé Plus Seal — Monitoring Rural</h3>
                      <p className="text-xs text-slate-500">
                        En clinique rurale non surveillée, l'ordinateur/ASIC d'ancrage local est scellé dans un boîtier à capteur d'intrusion. Si la porte est sabotée, les clés de chiffrement locales s'auto-effacent instantanément et le réseau national est alerté.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                        <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
                          <Sun className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                          <span className="text-[10px] text-slate-400 uppercase font-bold">Charge Solaire</span>
                          <p className="text-sm font-bold text-slate-900">{telemetry.solarPower} / Panneau 50W</p>
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                        <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
                          <Battery className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                          <span className="text-[10px] text-slate-400 uppercase font-bold">Batterie Interne</span>
                          <p className="text-sm font-bold text-slate-900">{telemetry.batteryVoltage} (Lithium LiFePO4)</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 rounded-3xl bg-slate-950 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
                      <div className="text-left space-y-1">
                        <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">État d'Intégrité Matérielle</h4>
                        <p className="text-base font-black flex items-center gap-1.5">
                          {telemetry.status === "NORMAL" ? (
                            <>
                              <LockKeyhole className="w-5 h-5 text-emerald-400" />
                              <span className="text-white">BOÎTIER SCELLÉ & OPÉRATIONNEL</span>
                            </>
                          ) : (
                            <>
                              <ShieldAlert className="w-5 h-5 text-rose-500 animate-pulse" />
                              <span className="text-rose-500 font-extrabold animate-pulse">ALERTE : BOÎTIER EN CORRUPTION / SABOTAGE</span>
                            </>
                          )}
                        </p>
                        <p className="text-[11px] text-slate-400 leading-normal max-w-md">
                          En cas d'ouverture, la puce cryptographique DHF supprime les condensateurs mémoires en 10 millisecondes. Les données sont inaccessibles par le voleur.
                        </p>
                      </div>

                      {telemetry.status === "NORMAL" ? (
                        <button
                          onClick={() => handleSimulateTamper("OPEN")}
                          className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition uppercase tracking-wider shrink-0"
                        >
                          Simuler un Sabotage 🚨
                        </button>
                      ) : (
                        <button
                          onClick={() => handleSimulateTamper("CLOSE")}
                          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition uppercase tracking-wider shrink-0"
                        >
                          Réarmer le Boîtier Seal ✅
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Costs table column */}
                <div className="lg:col-span-1">
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Fiche de Coût National d'un Nœud</h4>
                      <p className="text-xs text-slate-400">Optimisé pour la durabilité rurale béninoise</p>
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between text-xs border-b border-slate-100 pb-2">
                        <span className="text-slate-600">Mini-ASIC (LV06 Lucky Miner)</span>
                        <span className="font-bold text-slate-900">60 $</span>
                      </div>
                      <div className="flex justify-between text-xs border-b border-slate-100 pb-2">
                        <span className="text-slate-600">Boîtier Santé Plus Seal</span>
                        <span className="font-bold text-slate-900">150 $</span>
                      </div>
                      <div className="flex justify-between text-xs border-b border-slate-100 pb-2">
                        <span className="text-slate-600">Panneau Solaire + Régulateur</span>
                        <span className="font-bold text-slate-900">200 $</span>
                      </div>
                      <div className="flex justify-between text-xs border-b border-slate-100 pb-2">
                        <span className="text-slate-600">Installation & Batterie</span>
                        <span className="font-bold text-slate-900">200 $</span>
                      </div>
                      <div className="flex justify-between text-xs pt-2 bg-emerald-50 p-2.5 rounded-xl border border-emerald-100">
                        <span className="font-bold text-emerald-950">Total Capex Clinique</span>
                        <span className="font-mono font-black text-emerald-800">610 $</span>
                      </div>
                      <div className="text-[10px] text-slate-400 italic leading-snug">
                        Entretien de 5 ans garanti par notre fonds de roulement tontine diaspora.
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 8: PAYMENTS & BITCOIN TONTINE */}
            {activeTab === "payments" && (
              <motion.div
                key="tab-payments"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-8 text-left"
              >
                {/* Visualizer & Payment Action Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  
                  {/* LEFT PORTION: WALLET & DEPOSIT */}
                  <div className="lg:col-span-5 space-y-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] bg-amber-50 text-amber-700 font-bold px-2.5 py-0.5 rounded border border-amber-100 uppercase tracking-widest">
                            Lightning Network
                          </span>
                          <h3 className="font-extrabold text-slate-900 text-base mt-1.5">Tontine de Santé de la Diaspora</h3>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 shadow-sm">
                          <Coins className="w-5 h-5 animate-pulse" />
                        </div>
                      </div>

                      {/* Portefeuille Balance Widget */}
                      <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
                        <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-10">
                          <Coins className="w-40 h-40" />
                        </div>
                        <div className="relative z-10 space-y-4">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-amber-100">Solde disponible de la tontine</span>
                            <div className="text-3xl font-black font-mono leading-tight mt-1">
                              {walletBalance.toLocaleString()} <span className="text-sm font-sans font-medium">FCFA</span>
                            </div>
                            <span className="text-xs font-mono text-amber-100/90 block mt-0.5">
                              ≈ {(walletBalance * 3).toLocaleString()} Sats
                            </span>
                          </div>
                          <div className="pt-3 border-t border-white/20 flex justify-between items-center text-[10px]">
                            <span className="text-amber-100">Canal Lightning ouvert avec CHU de Cotonou</span>
                            <span className="font-bold text-emerald-300">● ACTIF</span>
                          </div>
                        </div>
                      </div>

                      {/* Deposit / Donate form */}
                      <div className="space-y-4">
                        <div className="border-t border-slate-100 pt-4">
                          <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Alimenter la tontine d'Aminata</h4>
                          <p className="text-[11px] text-slate-400 mt-0.5">La diaspora ou les proches envoient des satoshis instantanément</p>
                        </div>

                        {!activeLightningInvoice ? (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-xs font-bold text-slate-600 mb-1.5">Nom du donateur (ex: Koffi Diallo, Paris)</label>
                              <input
                                type="text"
                                value={tontineSender}
                                onChange={(e) => setTontineSender(e.target.value)}
                                placeholder="Marc Diallo (Bruxelles)"
                                className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-slate-600 mb-1.5">Montant à envoyer (FCFA)</label>
                              <div className="grid grid-cols-4 gap-2 mb-3">
                                {["5000", "10000", "25000", "50000"].map((amt) => (
                                  <button
                                    key={amt}
                                    type="button"
                                    onClick={() => setTontineAmount(amt)}
                                    className={`py-1.5 text-[10px] font-bold rounded-lg border transition ${
                                      tontineAmount === amt
                                        ? "bg-amber-600 border-amber-600 text-white shadow-sm"
                                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                                    }`}
                                  >
                                    {Number(amt).toLocaleString()}
                                  </button>
                                ))}
                              </div>
                              <input
                                type="number"
                                value={tontineAmount}
                                onChange={(e) => setTontineAmount(e.target.value)}
                                placeholder="Autre montant"
                                className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono font-bold"
                              />
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                if (!tontineSender.trim()) {
                                  setPaymentError("Veuillez saisir un nom de donateur.");
                                  return;
                                }
                                if (!tontineAmount || Number(tontineAmount) <= 0) {
                                  setPaymentError("Veuillez saisir un montant valide.");
                                  return;
                                }
                                setPaymentError(null);
                                setInvoiceType("tontine");
                                const invoiceStr = "lnbc" + (Number(tontineAmount) * 3) + "u1pvjlhszpp5" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
                                setActiveLightningInvoice(invoiceStr);
                                setPaymentSuccess(false);
                              }}
                              className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs py-3 rounded-xl transition shadow flex items-center justify-center gap-1.5"
                            >
                              <Zap className="w-4 h-4 fill-slate-950" /> Générer Facture Lightning
                            </button>
                          </div>
                        ) : (
                          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-4 font-sans">
                            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider block">Facture générée avec succès</span>
                            
                            {/* Realistic mock QR Code */}
                            <div className="w-36 h-36 mx-auto bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center justify-center relative overflow-hidden">
                              <div className="grid grid-cols-6 gap-1 w-full h-full opacity-80">
                                {Array.from({ length: 36 }).map((_, i) => (
                                  <div
                                    key={i}
                                    className={`rounded-sm ${(i % 3 === 0 || i % 7 === 1 || i < 6 || i % 6 === 0) ? "bg-slate-900" : "bg-transparent"}`}
                                  ></div>
                                ))}
                              </div>
                              <div className="absolute inset-0 bg-white/20 backdrop-blur-[0.5px] flex items-center justify-center">
                                <Zap className="w-8 h-8 text-amber-500 fill-amber-500 animate-bounce" />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Adresse de paiement Lightning</span>
                              <p className="text-[10px] font-mono bg-white p-2 rounded-lg border border-slate-200 text-slate-600 break-all select-all">
                                {activeLightningInvoice}
                              </p>
                            </div>

                            {payingLightning ? (
                              <div className="py-2 flex flex-col items-center justify-center gap-2">
                                <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                                <span className="text-xs font-bold text-amber-600">Attente du règlement Lightning...</span>
                              </div>
                            ) : paymentSuccess ? (
                              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold space-y-1">
                                <p>✓ Tontine créditée avec succès !</p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveLightningInvoice(null);
                                    setPaymentSuccess(false);
                                    setTontineSender("");
                                  }}
                                  className="text-[10px] underline text-emerald-700 hover:text-emerald-900 block mx-auto mt-1"
                                >
                                  Faire une autre donation
                                </button>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await handleTontinePayment(tontineSender, Number(tontineAmount));
                                  }}
                                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl transition"
                                >
                                  Simuler le Paiement (Wallet Diaspora)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setActiveLightningInvoice(null)}
                                  className="text-xs text-slate-500 underline hover:text-slate-800 block mx-auto"
                                >
                                  Annuler la facture
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {paymentError && (
                          <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs font-bold">
                            {paymentError}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* RIGHT PORTION: PAY MEDICAL ACTS */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2.5 py-0.5 rounded border border-indigo-100 uppercase tracking-widest">
                            Règlement Instantané
                          </span>
                          <h3 className="font-extrabold text-slate-900 text-base mt-1.5">Paiement des Actes Médicaux</h3>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-sm">
                          <ClipboardList className="w-5 h-5" />
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 leading-relaxed">
                        Chaque examen médical prescrit par le CHU peut être payé de manière irrévocable en puisant dans la Tontine de santé de la patiente. Le paiement déclenche un horodatage d'ancrage sur le registre Bitcoin, éliminant tout intermédiaire ou risque de détournement de fonds.
                      </p>

                      {/* Select Act Form */}
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1.5">Sélectionner l'acte médical à régler</label>
                          <select
                            value={selectedMedicalAct}
                            onChange={(e) => setSelectedMedicalAct(e.target.value)}
                            className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
                          >
                            <option value="consultation">Consultation de suivi post-opératoire (5 000 FCFA)</option>
                            <option value="blood_test">Bilan biologique complet (12 000 FCFA)</option>
                            <option value="ultrasound">Échographie abdominale générale (18 000 FCFA)</option>
                            <option value="treatment">Achat d'antibiotiques critiques prescrits (8 000 FCFA)</option>
                          </select>
                        </div>

                        {/* Cost visual breakdown */}
                        {(() => {
                          let cost = 5000;
                          let desc = "Vérification clinique de la plaie abdominale d'Aminata Diallo";
                          let hospital = "CHU de Cotonou";
                          if (selectedMedicalAct === "blood_test") {
                            cost = 12000;
                            desc = "NFS, Ionogramme complet et marqueurs inflammatoires";
                          } else if (selectedMedicalAct === "ultrasound") {
                            cost = 18000;
                            desc = "Examen de contrôle des organes abdominaux par sonde";
                          } else if (selectedMedicalAct === "treatment") {
                            cost = 8000;
                            desc = "Délivrance de la pharmacopée nationale sécurisée";
                          }

                          return (
                            <div className="p-5 bg-indigo-50/40 rounded-2xl border border-indigo-100/60 space-y-3">
                              <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-500 font-medium">Bénéficiaire :</span>
                                <span className="text-xs font-bold text-slate-800">{hospital}</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-500 font-medium">Coût de l'acte :</span>
                                <div className="text-right">
                                  <span className="font-mono font-extrabold text-slate-900 text-base">{cost.toLocaleString()} FCFA</span>
                                  <span className="block text-[10px] text-slate-400 font-mono">≈ {(cost * 3).toLocaleString()} Sats</span>
                                </div>
                              </div>
                              <p className="text-[11px] text-slate-500 leading-normal italic border-t border-slate-200/50 pt-2 text-left">
                                {desc}
                              </p>

                              {payingLightning ? (
                                <div className="py-2 flex flex-col items-center justify-center gap-2">
                                  <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                                  <span className="text-xs font-bold text-indigo-600">Scellement de l'acte et transfert Lightning...</span>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await handleMedicalActPayment(
                                      selectedMedicalAct === "consultation" ? "Consultation" : selectedMedicalAct === "blood_test" ? "Bilan biologique" : selectedMedicalAct === "ultrasound" ? "Échographie" : "Achat d'antibiotiques",
                                      cost,
                                      hospital
                                    );
                                  }}
                                  className="w-full bg-slate-950 hover:bg-slate-900 text-white font-bold text-xs py-3 rounded-xl transition shadow-lg mt-2 flex items-center justify-center gap-1.5"
                                >
                                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Régler avec les fonds de la Tontine (Lightning)
                                </button>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </div>

                </div>

                {/* BOTTOM BLOCK: TRANSACTION LEDGER */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden text-left">
                  <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Registre Général des Mouvements de Fonds</h4>
                      <p className="text-xs text-slate-400">Scellement universel et traçabilité financière de la patiente</p>
                    </div>
                    <span className="text-xs text-slate-400 font-mono bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg">
                      Nombre de transactions : {paymentsList.length}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 bg-slate-50/50">
                          <th className="px-6 py-3">Type</th>
                          <th className="px-6 py-3">Émetteur</th>
                          <th className="px-6 py-3">Bénéficiaire</th>
                          <th className="px-6 py-3">Montant (FCFA)</th>
                          <th className="px-6 py-3">Montant (Sats)</th>
                          <th className="px-6 py-3">Horodatage / Txid Blockchain</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {paymentsList.map((tx) => (
                          <tr key={tx.id} className="hover:bg-slate-50 transition">
                            <td className="px-6 py-4">
                              <span className={`inline-block px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase border ${
                                tx.type === "tontine"
                                  ? "bg-amber-50 border-amber-100 text-amber-800"
                                  : "bg-indigo-50 border-indigo-100 text-indigo-800"
                              }`}>
                                {tx.type === "tontine" ? "Diaspora Tontine" : "Règlement Clinique"}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-slate-900 font-semibold">{tx.sender}</td>
                            <td className="px-6 py-4 text-slate-600">{tx.recipient}</td>
                            <td className="px-6 py-4 font-mono font-bold text-slate-900">+{tx.amountFcf.toLocaleString()} FCFA</td>
                            <td className="px-6 py-4 font-mono text-slate-500">≈ {tx.amountSats.toLocaleString()} Sats</td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-1 font-mono text-slate-400 text-[11px]">
                                <Lock className="w-3.5 h-3.5 text-slate-400" />
                                <a 
                                  href={`https://mempool.space/tx/${tx.btcTxid}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-emerald-700 underline font-bold hover:text-emerald-900"
                                >
                                  {tx.btcTxid.substring(0, 24)}...
                                </a>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>

      {/* HISTOIRE AMINATA POPUP MODAL */}
      <AnimatePresence>
        {showAminataModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 space-y-6 shadow-2xl border border-slate-100"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">Storytelling V2</span>
                  <h4 className="text-base font-bold text-slate-900 mt-1">L'Histoire d'Aminata & Le Sketch de l'Unité Familiale</h4>
                </div>
                <button 
                  onClick={() => setShowAminataModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center font-bold text-slate-600 text-sm"
                >
                  &times;
                </button>
              </div>

              <div className="space-y-4 text-xs text-slate-600 leading-relaxed max-h-[400px] overflow-y-auto pr-2">
                <p>
                  <strong>Aminata Diallo</strong>, 34 ans, infirmière habitant à Cotonou, ressent de soudains maux d'estomac. Sans carnet de santé portable partagé, son médecin de garde lui réclame un bilan sanguin et une échographie complète de l'abdomen pour éliminer une cholécystite.
                </p>
                <p>
                  <strong>Le Drame Financier :</strong> Ces analyses coûtent 12 000 FCFA. C'est le budget alimentaire de sa famille pour la quinzaine. Or, Aminata a effectué exactement ce bilan à la Clinique Mahouna de Parakou il y a 6 mois. SANS SantePlus, l'information est perdue, elle doit repayer. AVEC SantePlus, elle donne un consentement de 24 heures via un QR code scanné. Le docteur accède instantanément au rapport d'échographie. Économie directe : 12 000 FCFA.
                </p>
                
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 border-l-4 border-l-emerald-600 space-y-2">
                  <span className="text-[9px] font-bold text-emerald-800 uppercase tracking-wider block">Le Sketch du Couple (Finale SCF)</span>
                  <p className="italic">
                    "Un couple est à l'hôpital rural de Lokossa. Leur enfant a besoin d'une transfusion sanguine en urgence. Les groupes sanguins des parents récoltés sur des carnets de santé papiers falsifiés ou égarés ne correspondent pas au dossier de naissance de l'enfant. Le père, pris d'un affreux soupçon, accuse la mère d'infidélité. La mère s'effondre en larmes. Le divorce et le drame familial menacent sous les yeux du médecin impuissant...
                  </p>
                  <p className="italic">
                    Soudain, le médecin scanne le QR code Santé Plus de l'enfant gravé sur Bitcoin dès sa naissance. Les groupes sanguins d'origine et l'arbre de vaccination sont instantanément authentifiés sur le réseau. Les types sont corrects, l'erreur de saisie du papier est rectifiée. L'enfant reçoit la bonne poche de sang. La vie est sauvée, le malentendu est dissipé, la famille reste unie. L'horodatage Bitcoin a protégé la vérité clinique et l'amour d'un foyer."
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => setShowAminataModal(false)}
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition"
                >
                  Fermer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* VACCINATION TICKET PRINT WINDOW */}
      <AnimatePresence>
        {showPrintVaccine && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 space-y-6 shadow-2xl border border-slate-100 text-left"
            >
              <div className="text-center space-y-1">
                <div className="inline-flex p-3 rounded-full bg-sky-50 text-sky-700">
                  <Award className="w-8 h-8" />
                </div>
                <h4 className="text-base font-extrabold text-slate-900">Certificat Clinique de Vaccination</h4>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest">Registre numérique souverain du Bénin</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl space-y-3 border border-slate-200">
                <div className="flex justify-between text-xs border-b border-slate-200/50 pb-2">
                  <span className="text-slate-500">Enfant Bénéficiaire :</span>
                  <span className="font-bold text-slate-900">{showPrintVaccine.childName}</span>
                </div>
                <div className="flex justify-between text-xs border-b border-slate-200/50 pb-2">
                  <span className="text-slate-500">Vaccin Administré :</span>
                  <span className="font-bold text-slate-900">{showPrintVaccine.vaccineName}</span>
                </div>
                <div className="flex justify-between text-xs border-b border-slate-200/50 pb-2">
                  <span className="text-slate-500">Numéro de Dose :</span>
                  <span className="font-bold text-slate-900">Dose {showPrintVaccine.doseNumber}</span>
                </div>
                <div className="flex justify-between text-xs border-b border-slate-200/50 pb-2">
                  <span className="text-slate-500">Numéro de Lot (Batch) :</span>
                  <span className="font-mono font-bold text-slate-700">{showPrintVaccine.batchNumber}</span>
                </div>
                <div className="flex justify-between text-xs border-b border-slate-200/50 pb-2">
                  <span className="text-slate-500">Date d'Administration :</span>
                  <span className="font-bold text-slate-900">{new Date(showPrintVaccine.administrationDate).toLocaleDateString("fr-FR")}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Médecin Habilité :</span>
                  <span className="font-bold text-slate-900">{showPrintVaccine.doctorName || "Pédiatre de Garde"}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[9px] font-mono text-slate-400">
                  <Lock className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span className="truncate">OP_RETURN Bitcoin TxID : {showPrintVaccine.btcTxid}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[9px] font-mono text-slate-400">
                  <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">IPFS CID : {showPrintVaccine.ipfsCid}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1 shadow"
                >
                  <Printer className="w-4 h-4" /> Imprimer le reçu
                </button>
                <button
                  onClick={() => setShowPrintVaccine(null)}
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition"
                >
                  Fermer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
