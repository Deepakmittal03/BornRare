import type { CardThemeId, ExportDimensionPreset } from "@/types/bornrare";

export interface CardThemeConfig {
  id: CardThemeId;
  name: string;
  description: string;
  backgroundGradient: string;
  borderColor: string;
  textPrimary: string;
  textMuted: string;
  statBg: string;
  statBorder: string;
  accentDefault: string;
  isDark: boolean;
}

export const CARD_THEMES: Record<CardThemeId, CardThemeConfig> = {
  "cosmic-purple": {
    id: "cosmic-purple",
    name: "Cosmic Purple",
    description: "Deep nebula indigo with violet and cyan cosmic glow",
    backgroundGradient: "linear-gradient(135deg, #090818 0%, #171033 52%, #0B192E 100%)",
    borderColor: "rgba(139, 92, 246, 0.45)",
    textPrimary: "#F8FAFC",
    textMuted: "#A5B4FC",
    statBg: "rgba(255, 255, 255, 0.05)",
    statBorder: "rgba(255, 255, 255, 0.12)",
    accentDefault: "#8B5CF6",
    isDark: true,
  },
  "luxury-gold": {
    id: "luxury-gold",
    name: "Luxury Black & Gold",
    description: "Obsidian matte canvas with champagne gold accents",
    backgroundGradient: "linear-gradient(135deg, #070709 0%, #17130D 52%, #0B0A08 100%)",
    borderColor: "rgba(251, 191, 36, 0.48)",
    textPrimary: "#FEFCE8",
    textMuted: "#D4AF37",
    statBg: "rgba(251, 191, 36, 0.06)",
    statBorder: "rgba(251, 191, 36, 0.24)",
    accentDefault: "#FBBF24",
    isDark: true,
  },
  "minimal-white": {
    id: "minimal-white",
    name: "Minimal White",
    description: "Editorial light gallery card with crisp slate typography",
    backgroundGradient: "linear-gradient(135deg, #FFFFFF 0%, #F8FAFC 55%, #EEF2FF 100%)",
    borderColor: "rgba(148, 163, 184, 0.55)",
    textPrimary: "#0F172A",
    textMuted: "#475569",
    statBg: "rgba(15, 23, 42, 0.035)",
    statBorder: "rgba(15, 23, 42, 0.1)",
    accentDefault: "#3B82F6",
    isDark: false,
  },
  "cyberpunk-neon": {
    id: "cyberpunk-neon",
    name: "Cyberpunk Neon",
    description: "Electric magenta and cyan grid aesthetic",
    backgroundGradient: "linear-gradient(135deg, #090414 0%, #1D0B2E 52%, #061A29 100%)",
    borderColor: "rgba(236, 72, 153, 0.58)",
    textPrimary: "#F8FAFC",
    textMuted: "#67E8F9",
    statBg: "rgba(236, 72, 153, 0.08)",
    statBorder: "rgba(34, 211, 238, 0.3)",
    accentDefault: "#EC4899",
    isDark: true,
  },
  "aurora-gradient": {
    id: "aurora-gradient",
    name: "Aurora Gradient",
    description: "Polar emerald, teal, and violet atmospheric ribbons",
    backgroundGradient: "linear-gradient(135deg, #06181D 0%, #0E2B36 50%, #1C1436 100%)",
    borderColor: "rgba(52, 211, 153, 0.45)",
    textPrimary: "#ECFEFF",
    textMuted: "#99F6E4",
    statBg: "rgba(52, 211, 153, 0.07)",
    statBorder: "rgba(45, 212, 191, 0.25)",
    accentDefault: "#22C55E",
    isDark: true,
  },
  "ocean-blue": {
    id: "ocean-blue",
    name: "Ocean Blue",
    description: "Abyssal cobalt paired with bioluminescent aqua",
    backgroundGradient: "linear-gradient(135deg, #041022 0%, #0B2447 52%, #0A3758 100%)",
    borderColor: "rgba(56, 189, 248, 0.45)",
    textPrimary: "#F0F9FF",
    textMuted: "#7DD3FC",
    statBg: "rgba(56, 189, 248, 0.08)",
    statBorder: "rgba(125, 211, 252, 0.24)",
    accentDefault: "#22D3EE",
    isDark: true,
  },
  "retro-vintage": {
    id: "retro-vintage",
    name: "Retro Vintage",
    description: "Warm cream paper, burnt amber, and espresso ink",
    backgroundGradient: "linear-gradient(135deg, #FBF4E4 0%, #F3E5CA 54%, #EAD4B0 100%)",
    borderColor: "rgba(180, 83, 9, 0.4)",
    textPrimary: "#292018",
    textMuted: "#785A3C",
    statBg: "rgba(41, 32, 24, 0.045)",
    statBorder: "rgba(146, 64, 14, 0.2)",
    accentDefault: "#D97706",
    isDark: false,
  },
  holographic: {
    id: "holographic",
    name: "Holographic Edition",
    description: "Iridescent prism foil sheen with refractive highlights",
    backgroundGradient:
      "radial-gradient(circle at 15% 15%, rgba(34,211,238,0.28), transparent 45%), radial-gradient(circle at 85% 85%, rgba(236,72,153,0.28), transparent 45%), linear-gradient(135deg, #131129 0%, #1F163D 50%, #0F1F33 100%)",
    borderColor: "rgba(103, 232, 249, 0.5)",
    textPrimary: "#F8FAFC",
    textMuted: "#CBD5E1",
    statBg: "rgba(255, 255, 255, 0.08)",
    statBorder: "rgba(255, 255, 255, 0.2)",
    accentDefault: "#A78BFA",
    isDark: true,
  },
  "birthday-special": {
    id: "birthday-special",
    name: "Birthday Special",
    description: "Exclusive solar-confetti edition unlocked on your birthday",
    backgroundGradient: "linear-gradient(135deg, #1E0E33 0%, #341147 52%, #19193D 100%)",
    borderColor: "rgba(251, 191, 36, 0.68)",
    textPrimary: "#FFFBEB",
    textMuted: "#FDE68A",
    statBg: "rgba(251, 191, 36, 0.12)",
    statBorder: "rgba(251, 191, 36, 0.35)",
    accentDefault: "#FBBF24",
    isDark: true,
  },
};

export const EXPORT_DIMENSION_PRESETS: Record<
  ExportDimensionPreset,
  { label: string; width: number; height: number; aspectNote: string }
> = {
  "instagram-story": {
    label: "Instagram Story",
    width: 1080,
    height: 1920,
    aspectNote: "9:16 vertical",
  },
  "instagram-square": {
    label: "Instagram Square",
    width: 1080,
    height: 1080,
    aspectNote: "1:1 square",
  },
  "instagram-portrait": {
    label: "Instagram Portrait",
    width: 1080,
    height: 1350,
    aspectNote: "4:5 portrait",
  },
  linkedin: {
    label: "LinkedIn",
    width: 1200,
    height: 627,
    aspectNote: "1.91:1 feed",
  },
  "x-post": {
    label: "X (Twitter)",
    width: 1600,
    height: 900,
    aspectNote: "16:9 landscape",
  },
  universal: {
    label: "Universal Card",
    width: 1080,
    height: 1080,
    aspectNote: "1:1 high-res",
  },
};
