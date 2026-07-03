import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==================== IN-MEMORY DATABASE ====================

let vitals = [
  { id: "1", date: "2026-07-02T12:00:00Z", bloodPressure: "120/80", heartRate: 72, bloodSugar: 0.95, weight: 74.5, notes: "Mesure matinale normale" },
  { id: "2", date: "2026-07-01T08:30:00Z", bloodPressure: "122/82", heartRate: 75, bloodSugar: 0.98, weight: 74.8, notes: "Après séance de marche légère" },
  { id: "3", date: "2026-06-30T09:15:00Z", bloodPressure: "118/79", heartRate: 68, bloodSugar: 0.92, weight: 74.4, notes: "À jeun" }
];

let appointments = [
  { id: "1", doctorName: "Dr. Sophie Bernard", specialty: "Généraliste", date: "2026-07-05", time: "10:00", reason: "Suivi annuel & renouvellement ordonnance", status: "Confirmé" },
  { id: "2", doctorName: "Dr. Karim Alami", specialty: "Cardiologue", date: "2026-07-12", time: "14:30", reason: "Bilan électrocardiogramme de contrôle", status: "En attente" }
];

let prescriptions = [
  { id: "1", medicine: "Doliprane 1000mg", dosage: "1 comprimé", frequency: "3 fois par jour si douleur", duration: "5 jours", doctor: "Dr. Sophie Bernard" },
  { id: "2", medicine: "Kardegic 75mg", dosage: "1 sachet", frequency: "1 fois par jour (le matin)", duration: "À vie", doctor: "Dr. Karim Alami" }
];

let consents = [
  { id: "1", patientName: "Aminata Diallo", doctorName: "Dr. Sophie Bernard", hospitalName: "CHU Cotonou", durationHours: 24, status: "Active", btcTxid: "f3b89098ea45bc912389dcf81c20e1903faec12c01d93610cb39dff892cda192", expiryDate: new Date(Date.now() + 24 * 3600 * 1000).toISOString() },
  { id: "2", patientName: "Aminata Diallo", doctorName: "Dr. Karim Alami", hospitalName: "Clinique Mahouna", durationHours: 72, status: "Active", btcTxid: "01f37da8cb9dcf71a23e9c8bc1a39fcaee20193cf81dc20d39e8bc19dca83fae", expiryDate: new Date(Date.now() + 72 * 3600 * 1000).toISOString() }
];

let vaccinations = [
  { id: "1", childName: "Kofi Diallo", vaccineName: "BCG (Tuberculose)", batchNumber: "BCG-2026-X98", doseNumber: 1, administrationDate: "2026-03-15", doctorName: "Dr. Sophie Bernard", btcTxid: "bc789a9f2a45be212e3e5cde1c80e1203faee12c01d93610cb99df3892cda191", ipfsCid: "QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco" },
  { id: "2", childName: "Kofi Diallo", vaccineName: "VPO-1 (Poliomyélite)", batchNumber: "VPO-2026-P03", doseNumber: 1, administrationDate: "2026-04-20", doctorName: "Dr. Sophie Bernard", btcTxid: "08e2f9dcf3e4ea92bca1e73e91cc39dfee4059ba2e1d73a69ee9bc1dca83fcda", ipfsCid: "QmYwAPzAs3CLaZdfNfNfA67x8x9K5YvM6X35eP4G72z6Ua" }
];

let asicTelemetry = {
  serialNumber: "SP-SEAL-098-BJ",
  status: "NORMAL", // NORMAL, TAMPERED_ALERT
  batteryVoltage: "13.2V",
  solarPower: "42W",
  temperature: "28.5°C",
  doorSensor: "CLOSED", // CLOSED, OPENED
  lastTamperEvent: null as string | null
};

// ==================== BITCOIN WALLET & TRANSACTIONS ====================
let walletBalance = 24500; // in FCFA
let btcTransactions = [
  { id: "tx_1", type: "tontine", sender: "Koffi Diallo (Paris)", recipient: "Dossier Aminata Diallo", amountFcf: 32800, amountSats: 98400, status: "Confirmé", btcTxid: "0a1e3b5c7d9e2f4a6b8c0d2e4f6a8b0c2d4e6f8a0b2c4d6e8f0a1b3c5d7e9f2a", date: new Date(Date.now() - 3600000 * 2).toISOString() },
  { id: "tx_2", type: "medical_act", sender: "Aminata Diallo", recipient: "CHU de Cotonou", amountFcf: 12000, amountSats: 36000, status: "Confirmé", btcTxid: "1b3c5d7e9f2a0a1e3b5c7d9e2f4a6b8c0d2e4f6a8b0c2d4e6f8a0b2c4d6e8f0a", date: new Date(Date.now() - 3600000 * 5).toISOString() }
];

// ==================== GEMINI AI CONFIGURATION ====================

let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("La clé d'API GEMINI_API_KEY est manquante dans les secrets de l'application.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// ==================== REST ENDPOINTS ====================

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// ==================== BITCOIN WALLET & TONTINE ENDPOINTS ====================
app.get("/api/payments/balance", (req, res) => {
  res.json({ balance: walletBalance });
});

app.get("/api/payments/transactions", (req, res) => {
  res.json(btcTransactions);
});

app.post("/api/payments/donate", (req, res) => {
  const { sender, amountFcf, amountSats, btcTxid } = req.body;
  if (!sender || !amountFcf || !amountSats) {
    return res.status(400).json({ error: "Champs obligatoires manquants : sender, amountFcf, amountSats" });
  }
  const txid = btcTxid || "f3b8" + Math.random().toString(16).substring(2, 10) + "ea45bc" + Math.random().toString(16).substring(2, 10);
  const newTx = {
    id: "tx_" + Date.now(),
    type: "tontine",
    sender,
    recipient: "Dossier Aminata Diallo",
    amountFcf: Number(amountFcf),
    amountSats: Number(amountSats),
    status: "Confirmé",
    btcTxid: txid,
    date: new Date().toISOString()
  };
  btcTransactions.unshift(newTx);
  walletBalance += Number(amountFcf);
  res.status(201).json({ success: true, transaction: newTx, balance: walletBalance });
});

app.post("/api/payments/pay", (req, res) => {
  const { actName, amountFcf, amountSats, recipient } = req.body;
  if (!actName || !amountFcf || !amountSats) {
    return res.status(400).json({ error: "Champs obligatoires manquants : actName, amountFcf, amountSats" });
  }
  if (walletBalance < Number(amountFcf)) {
    return res.status(400).json({ error: "Solde insuffisant dans la tontine de santé." });
  }
  const btcTxid = "op_return_" + Math.random().toString(16).substring(2, 14) + Math.random().toString(16).substring(2, 14);
  const newTx = {
    id: "tx_" + Date.now(),
    type: "medical_act",
    sender: "Aminata Diallo",
    recipient: recipient || "CHU de Cotonou",
    amountFcf: Number(amountFcf),
    amountSats: Number(amountSats),
    status: "Confirmé",
    btcTxid,
    date: new Date().toISOString()
  };
  btcTransactions.unshift(newTx);
  walletBalance -= Number(amountFcf);
  res.status(201).json({ success: true, transaction: newTx, balance: walletBalance });
});

// Vitals API
app.get("/api/vitals", (req, res) => {
  res.json(vitals);
});

app.post("/api/vitals", (req, res) => {
  const { bloodPressure, heartRate, bloodSugar, weight, notes } = req.body;
  if (!bloodPressure || !heartRate || !weight) {
    return res.status(400).json({ error: "Les champs Tension, Pouls et Poids sont requis." });
  }
  const newVital = {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    bloodPressure,
    heartRate: Number(heartRate),
    bloodSugar: bloodSugar ? Number(bloodSugar) : 0.95,
    weight: Number(weight),
    notes: notes || "Saisie patient"
  };
  vitals.unshift(newVital);
  res.status(201).json(newVital);
});

// Appointments API
app.get("/api/appointments", (req, res) => {
  res.json(appointments);
});

app.post("/api/appointments", (req, res) => {
  const { doctorName, specialty, date, time, reason } = req.body;
  if (!doctorName || !specialty || !date || !time) {
    return res.status(400).json({ error: "Le médecin, la spécialité, la date et l'heure sont requis." });
  }
  const newAppt = {
    id: Date.now().toString(),
    doctorName,
    specialty,
    date,
    time,
    reason: reason || "Consultation générale",
    status: "Confirmé"
  };
  appointments.push(newAppt);
  res.status(201).json(newAppt);
});

app.delete("/api/appointments/:id", (req, res) => {
  const { id } = req.params;
  appointments = appointments.filter(appt => appt.id !== id);
  res.json({ success: true });
});

// Prescriptions API
app.get("/api/prescriptions", (req, res) => {
  res.json(prescriptions);
});

app.post("/api/prescriptions", (req, res) => {
  const { medicine, dosage, frequency, duration, doctor } = req.body;
  if (!medicine || !dosage || !frequency) {
    return res.status(400).json({ error: "Le nom du médicament, le dosage et la fréquence sont requis." });
  }
  const newPresc = {
    id: Date.now().toString(),
    medicine,
    dosage,
    frequency,
    duration: duration || "Non spécifié",
    doctor: doctor || "Médecin traitant"
  };
  prescriptions.push(newPresc);
  res.status(201).json(newPresc);
});

// Dynamic Consent API
app.get("/api/consents", (req, res) => {
  res.json(consents);
});

app.post("/api/consents", (req, res) => {
  const { doctorName, hospitalName, durationHours } = req.body;
  if (!doctorName || !hospitalName || !durationHours) {
    return res.status(400).json({ error: "Veuillez spécifier le médecin, l'hôpital et la durée du consentement." });
  }
  const newConsent = {
    id: Date.now().toString(),
    patientName: "Aminata Diallo",
    doctorName,
    hospitalName,
    durationHours: Number(durationHours),
    status: "Active",
    btcTxid: "tx_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
    expiryDate: new Date(Date.now() + Number(durationHours) * 3600 * 1000).toISOString()
  };
  consents.unshift(newConsent);
  res.status(201).json(newConsent);
});

app.post("/api/consents/:id/revoke", (req, res) => {
  const { id } = req.params;
  consents = consents.map(c => c.id === id ? { ...c, status: "Révoyé", expiryDate: new Date().toISOString() } : c);
  res.json({ success: true });
});

// Vaccination API (Module 6)
app.get("/api/vaccinations", (req, res) => {
  res.json(vaccinations);
});

app.post("/api/vaccinations", (req, res) => {
  const { childName, vaccineName, batchNumber, doseNumber, administrationDate, doctorName } = req.body;
  if (!childName || !vaccineName || !doseNumber || !administrationDate) {
    return res.status(400).json({ error: "Le nom de l'enfant, le vaccin, la dose et la date d'administration sont requis." });
  }
  const newVaccination = {
    id: Date.now().toString(),
    childName,
    vaccineName,
    batchNumber: batchNumber || `BATCH-${Date.now().toString().substring(8)}`,
    doseNumber: Number(doseNumber),
    administrationDate,
    doctorName: doctorName || "Pédiatre de garde",
    btcTxid: "op_return_" + Math.random().toString(16).substring(2, 12) + "000000000000000000000",
    ipfsCid: "Qm" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
  };
  vaccinations.push(newVaccination);
  res.status(201).json(newVaccination);
});

// Hardware Telemetry API (Rural ASIC node)
app.get("/api/telemetry", (req, res) => {
  res.json(asicTelemetry);
});

app.post("/api/telemetry/tamper-sim", (req, res) => {
  const { action } = req.body;
  if (action === "OPEN") {
    asicTelemetry.status = "TAMPERED_ALERT";
    asicTelemetry.doorSensor = "OPENED";
    asicTelemetry.lastTamperEvent = new Date().toISOString();
  } else {
    asicTelemetry.status = "NORMAL";
    asicTelemetry.doorSensor = "CLOSED";
  }
  res.json(asicTelemetry);
});

// Gemini AI Diagnosis Proxy (Clean & Safe)
app.post("/api/gemini/diagnose", async (req, res) => {
  try {
    const { symptoms, duration, intensity, age, gender, notes } = req.body;

    if (!symptoms) {
      return res.status(400).json({ error: "Veuillez fournir une description de vos symptômes." });
    }

    const systemPrompt = `Tu es SantePlus AI, l'assistant médical virtuel souverain du Bénin (Loi N°2017-20). Ton but est de fournir un pré-diagnostic médical informatif, extrêmement clair, rigoureux, bienveillant et en français.
Consignes impératives :
1. Ajoute TOUJOURS au début un bandeau d'information indiquant qu'il s'agit d'une analyse préliminaire par l'IA de SantePlus et qu'elle ne remplace pas une vraie consultation.
2. Si les symptômes décrits évoquent une urgence critique (douleur violente à la poitrine, paralysie, détresse respiratoire aiguë), affiche en grand d'appeler immédiatement le 15, le 112 ou le service d'urgence béninois (SAMU au 112).
3. Structure ton analyse à l'aide de balises HTML esthétiques (titres <h3> ou <h4>, listes ordonnées ou à puces, badges de sévérité).
4. Explique clairement les causes potentielles.
5. Suggère 3 questions précises et structurées que le patient pourra poser directement à son médecin généraliste ou spécialiste.
6. Ne prescris aucun médicament sur ordonnance.
7. Ne fais aucune mention technique de Google ou de modèles d'IA. Reste purement un assistant e-santé clinique professionnel.`;

    const userPrompt = `Analyse des symptômes du patient :
- Description : ${symptoms}
- Durée : ${duration || "Non précisée"}
- Intensité (1-10) : ${intensity || "5"}/10
- Profil : Patient de genre ${gender || "Non spécifié"}, âgé de ${age || "Non précisé"} ans
- Antécédents mentionnés : ${notes || "Aucun"}`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.2,
      }
    });

    const answer = response.text || "Impossible de générer l'analyse automatique.";
    res.json({ analysis: answer });

  } catch (error: any) {
    console.error("Erreur Gemini AI:", error);
    res.status(500).json({ 
      error: "Le service d'analyse par l'IA SantePlus est temporairement indisponible.", 
      details: error.message 
    });
  }
});

// ==================== STATIC PRODUCTION SERVING ====================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SantePlus Backend] Serveur démarré avec succès sur le port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Échec du démarrage du serveur SantePlus:", err);
});
