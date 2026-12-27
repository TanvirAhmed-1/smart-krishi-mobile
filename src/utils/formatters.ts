const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBnNumber(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function formatBdt(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return "৳ —";
  const rounded = Math.round(Number(amount));
  const formatted = rounded.toLocaleString("en-IN");
  return `৳ ${toBnNumber(formatted)}`;
}

export const SEASON_LABELS_BN: Record<string, string> = {
  Robi: "রবি (শীত)",
  "Kharif-1": "খরিফ-১ (গ্রীষ্ম)",
  "Kharif-2": "খরিফ-২ (বর্ষা)",
};

export const LAND_TYPE_LABELS_BN: Record<string, string> = {
  High: "উঁচু জমি",
  "Medium High": "মাঝারি উঁচু জমি",
  "Medium Low": "মাঝারি নিচু জমি",
  Low: "নিচু জমি",
};

export const UNIT_LABELS_BN: Record<string, string> = {
  decimal: "শতক",
  bigha: "বিঘা",
  acre: "একর",
  hectare: "হেক্টর",
};

export function formatWaterReqBn(val?: string | null): string {
  if (!val) return "মাঝারি (পরিমিত সেচ)";
  const map: Record<string, string> = {
    High: "বেশি (নিয়মিত সেচ প্রয়োজন)",
    "Medium-High": "মাঝারি থেকে বেশি (সম্পূরক সেচ)",
    "Medium-High (Rainfed + Supplemental)": "মাঝারি থেকে বেশি (বৃষ্টি ও সম্পূরক সেচ)",
    Medium: "মাঝারি (পরিমিত সেচ)",
    "Low-Medium": "কম থেকে মাঝারি (অল্প সেচ)",
    Low: "কম (অল্প পানিতেই চাষযোগ্য)",
  };
  return map[val.trim()] || val;
}

export function formatSalinityBn(val?: string | null): string {
  if (!val) return "কম (লবণাক্ত জমিতে ভালো হয় না)";
  const map: Record<string, string> = {
    Low: "কম (লবণাক্ত জমিতে ভালো হয় না)",
    "Low (Use BRRI dhan67/97 in saline zones)": "কম (লবণাক্ত এলাকায় ব্রি ধান৬৭/৯৭ চাষ করুন)",
    "Low-Moderate": "কম থেকে মাঝারি (হালকা লবণাক্ততা সহনশীল)",
    Moderate: "মাঝারি (লবণাক্ততা সহনশীল)",
    High: "বেশি (উচ্চ লবণাক্ততা সহনশীল)",
  };
  return map[val.trim()] || val;
}

export function weatherCodeLabelBn(code?: number): { label: string; icon: string } {
  if (code === undefined || code === null) return { label: "আবহাওয়া", icon: "partly-sunny" };
  if (code === 0) return { label: "পরিষ্কার রোদ", icon: "sunny" };
  if (code <= 3) return { label: "আংশিক মেঘলা", icon: "partly-sunny" };
  if (code <= 48) return { label: "কুয়াশাচ্ছন্ন", icon: "cloudy" };
  if (code <= 67) return { label: "বৃষ্টি", icon: "rainy" };
  if (code <= 82) return { label: "দমকা বৃষ্টি", icon: "rainy" };
  return { label: "বজ্রসহ বৃষ্টি", icon: "thunderstorm" };
}
