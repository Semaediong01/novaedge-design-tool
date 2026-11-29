// lib/content-fields.ts — the store wording that can be edited (in Admin -> Store wording, or right on the store pages)
import type { SiteContent } from "@/lib/types";

export type TextKey = Exclude<keyof SiteContent, "announcements">;
export const TEXT_FIELDS: Record<TextKey, { label: string; max: number; multiline?: boolean; required?: boolean }> = {
  hero_eyebrow: { label: "Hero small heading", max: 40 },
  hero_title: { label: "Hero title", max: 60, required: true },
  hero_accent: { label: "Hero accent line", max: 60 },
  hero_sub: { label: "Hero text", max: 240, multiline: true },
  footer_tagline: { label: "Footer tagline", max: 140 },
  contact_email: { label: "Contact email", max: 120 },
  contact_phone: { label: "Contact phone", max: 30 },
  instagram: { label: "Instagram", max: 100 },
  signup_title: { label: "Email sign-up heading", max: 70, required: true },
  signup_text: { label: "Email sign-up text", max: 200, multiline: true },
  why_title: { label: "Home page 'why us' heading", max: 60 },
  why_1_title: { label: "Reason 1 heading", max: 50 },
  why_1_text: { label: "Reason 1 text", max: 160, multiline: true },
  why_2_title: { label: "Reason 2 heading", max: 50 },
  why_2_text: { label: "Reason 2 text", max: 160, multiline: true },
  why_3_title: { label: "Reason 3 heading", max: 50 },
  why_3_text: { label: "Reason 3 text", max: 160, multiline: true },
  pdp_note_1: { label: "Product page note 1", max: 80 },
  pdp_note_2: { label: "Product page note 2", max: 80 },
  pdp_note_3: { label: "Product page note 3", max: 80 },
};
export const TEXT_KEYS = Object.keys(TEXT_FIELDS) as TextKey[];
