"use client";

import { useCallback } from "react";
import { useLanguage } from "@/context/language-context";
import { uiLabel } from "@/data/ui-labels";

/** `ui(label)` from the reference prototype: interface labels in the reader's language. */
export function useUi() {
  const { language } = useLanguage();
  return useCallback((label: string) => uiLabel(language, label), [language]);
}
