/** Local prototype storage for officer profile, saved standards, tender stats and tracker metadata. */

const emit = () => {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("praman:update"));
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, v: unknown) {
  localStorage.setItem(key, JSON.stringify(v));
  emit();
}

export function subscribePraman(fn: () => void) {
  window.addEventListener("praman:update", fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener("praman:update", fn);
    window.removeEventListener("storage", fn);
  };
}

/* ---------- Officer profile ---------- */

export const LANGUAGES = [
  "English", "Hindi", "Marathi", "Bengali", "Tamil", "Telugu",
  "Gujarati", "Kannada", "Malayalam", "Punjabi", "Odia", "Assamese",
];

export type Officer = {
  name: string;
  organization: string;
  department: string;
  designation: string;
  email: string;
  phone: string;
  location: string;
  language: string;
  categories: string;
  avatar?: string;
  isDemo?: boolean;
};

export const DEMO_OFFICER: Officer = {
  name: "Ananya Deshpande",
  organization: "Central Public Works Department",
  department: "Stores & Procurement Division",
  designation: "Assistant Procurement Officer",
  email: "ananya.deshpande@demo.gov.in",
  phone: "+91 98XXX 12345",
  location: "Pune, Maharashtra",
  language: "English",
  categories: "PPE, Construction Materials, Electrical Appliances",
  isDemo: true,
};

export const loadOfficer = (): Officer => read("praman.officer", DEMO_OFFICER);
export const saveOfficer = (o: Officer) => write("praman.officer", { ...o, isDemo: false });

/* ---------- Saved standards ---------- */

export type SavedStandard = {
  number: string;
  title: string;
  version: string;
  status: string;
  product: string;
  industry: string;
  category: string;
  certification: string;
  savedAt: string;
};

export const listSavedStandards = (): SavedStandard[] => read("praman.savedStandards", []);
export function toggleSavedStandard(s: SavedStandard) {
  const all = listSavedStandards();
  const exists = all.some((x) => x.number === s.number && x.product === s.product);
  write(
    "praman.savedStandards",
    exists ? all.filter((x) => !(x.number === s.number && x.product === s.product)) : [s, ...all],
  );
}
export const isSaved = (number: string, product: string) =>
  listSavedStandards().some((x) => x.number === number && x.product === product);

/* ---------- Tender stats & context ---------- */

export type TenderRecord = { title: string; analyzedAt: string; requirements: number };
export const listTenders = (): TenderRecord[] => read("praman.tenders", []);
export const recordTender = (t: TenderRecord) => write("praman.tenders", [t, ...listTenders()].slice(0, 50));

/* ---------- Tracker metadata ---------- */

export type TrackMeta = { owner?: string; due?: string; priority?: "High" | "Medium" | "Low"; notes?: string; verification?: string };
export const loadTrackMeta = (): Record<string, TrackMeta> => read("praman.trackMeta", {});
export function setTrackMeta(key: string, patch: TrackMeta) {
  const all = loadTrackMeta();
  write("praman.trackMeta", { ...all, [key]: { ...all[key], ...patch } });
}
