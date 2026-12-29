/**
 * Superseded: guide pages now use src/components/structure/guide-views.tsx
 * with DISEASE_TOPICS and WATER_QUALITY_TOPICS directly. Kept so no file is
 * removed; nothing imports this.
 */
import { DISEASE_TOPICS, WATER_QUALITY_TOPICS } from "@/data/shrimp-structure";

export const DISEASE_GUIDE = { basePath: "/disease-guide", topics: DISEASE_TOPICS };
export const WATER_QUALITY_GUIDE = { basePath: "/water-quality", topics: WATER_QUALITY_TOPICS };
