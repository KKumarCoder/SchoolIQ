export type AssessmentComponentDef = {
  label: string;
  max: number;
};

export type ClassMarksRule = {
  id: string;
  name: string;
  classes: string[]; // lowercase-matched class names
  ptMax: number;
  nbMax: number;
  seMax: number;
  saMax: number;
};

export type CbseReportConfig = {
  // Tab 1: Branding & Text
  logoUrl: string;
  schoolName: string;
  addressLine: string;
  affiliationLine: string;
  phoneEmailLine: string;
  reportHeading: string;
  sessionOverride: string;
  scholasticBanner: string;
  celebrationText: string;
  leftSignatureLabel: string;
  rightSignatureLabel: string;
  defaultRemarks: string;

  // Tab 2: Class Subject Profiles (key: `${className.toLowerCase()}__${sectionName.toLowerCase()}` or `${className.toLowerCase()}__all`)
  classSubjectProfiles: Record<string, string[]>;
  lockedSubjectProfiles?: Record<string, boolean>;

  // Tab 3: Co-Scholastic Indicators
  coScholasticIndicators: string[];

  // Tab 4: Term I & Term II Assessment Components + Class-Wise Rules
  term1Components: {
    pt: AssessmentComponentDef;
    nb: AssessmentComponentDef;
    se: AssessmentComponentDef;
    sa: AssessmentComponentDef;
  };
  term2Components: {
    pt: AssessmentComponentDef;
    nb: AssessmentComponentDef;
    se: AssessmentComponentDef;
    sa: AssessmentComponentDef;
  };
  classRules: ClassMarksRule[];

  updatedAt?: string;
};

export const CBSE_CONFIG_UPDATED_EVENT = "schooliq_cbse_config_updated";

export const DEFAULT_CBSE_REPORT_CONFIG: CbseReportConfig = {
  logoUrl: "",
  schoolName: "",
  addressLine: "",
  affiliationLine: "",
  phoneEmailLine: "",
  reportHeading: "Annual Progress Report",
  sessionOverride: "",
  scholasticBanner: "SCHOLASTIC REPORT",
  celebrationText: "Congratulations!",
  leftSignatureLabel: "CLASS TEACHER",
  rightSignatureLabel: "PRINCIPAL",
  defaultRemarks: "Consistent progress throughout the academic session.",

  classSubjectProfiles: {},
  lockedSubjectProfiles: {},

  coScholasticIndicators: [
    "Social Knowledge",
    "Art Education",
    "Health & Physical Education",
    "Discipline",
  ],

  term1Components: {
    pt: { label: "P.T", max: 10 },
    nb: { label: "N.B", max: 5 },
    se: { label: "S.E", max: 5 },
    sa: { label: "S.A-1", max: 80 },
  },
  term2Components: {
    pt: { label: "P.T", max: 10 },
    nb: { label: "N.B", max: 5 },
    se: { label: "S.E", max: 5 },
    sa: { label: "S.A-2", max: 80 },
  },
  classRules: [
    {
      id: "rule-default-primary",
      name: "Custom Class Rule",
      classes: ["balvatika-1st", "balvatika-2nd", "balvatika-3rd", "1st", "2nd", "3rd", "4th", "5th"],
      ptMax: 5,
      nbMax: 2,
      seMax: 3,
      saMax: 40,
    },
  ],
};

export function getCbseConfigStorageKey(schoolCode: string): string {
  return `schooliq_cbse_config_${(schoolCode || "SCHOOL").toLowerCase().replace(/[^a-z0-9_]+/g, "_")}`;
}

export function loadCbseReportConfig(schoolCode: string): CbseReportConfig {
  if (typeof window === "undefined") return DEFAULT_CBSE_REPORT_CONFIG;
  try {
    const raw = localStorage.getItem(getCbseConfigStorageKey(schoolCode));
    if (!raw) return DEFAULT_CBSE_REPORT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<CbseReportConfig>;
    return {
      ...DEFAULT_CBSE_REPORT_CONFIG,
      ...parsed,
      term1Components: {
        pt: parsed.term1Components?.pt || DEFAULT_CBSE_REPORT_CONFIG.term1Components.pt,
        nb: parsed.term1Components?.nb || DEFAULT_CBSE_REPORT_CONFIG.term1Components.nb,
        se: parsed.term1Components?.se || DEFAULT_CBSE_REPORT_CONFIG.term1Components.se,
        sa: parsed.term1Components?.sa || DEFAULT_CBSE_REPORT_CONFIG.term1Components.sa,
      },
      term2Components: {
        pt: parsed.term2Components?.pt || DEFAULT_CBSE_REPORT_CONFIG.term2Components.pt,
        nb: parsed.term2Components?.nb || DEFAULT_CBSE_REPORT_CONFIG.term2Components.nb,
        se: parsed.term2Components?.se || DEFAULT_CBSE_REPORT_CONFIG.term2Components.se,
        sa: parsed.term2Components?.sa || DEFAULT_CBSE_REPORT_CONFIG.term2Components.sa,
      },
      coScholasticIndicators:
        Array.isArray(parsed.coScholasticIndicators) && parsed.coScholasticIndicators.length > 0
          ? parsed.coScholasticIndicators
          : DEFAULT_CBSE_REPORT_CONFIG.coScholasticIndicators,
      classSubjectProfiles: parsed.classSubjectProfiles || {},
      lockedSubjectProfiles: parsed.lockedSubjectProfiles || {},
      classRules: Array.isArray(parsed.classRules)
        ? parsed.classRules
        : DEFAULT_CBSE_REPORT_CONFIG.classRules,
    };
  } catch {
    return DEFAULT_CBSE_REPORT_CONFIG;
  }
}

export function saveCbseReportConfig(schoolCode: string, config: CbseReportConfig): void {
  if (typeof window === "undefined") return;
  const payload: CbseReportConfig = {
    ...config,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(getCbseConfigStorageKey(schoolCode), JSON.stringify(payload));
  window.dispatchEvent(new CustomEvent(CBSE_CONFIG_UPDATED_EVENT, { detail: { schoolCode } }));
}

export function getSubjectProfileKey(className: string, sectionName: string): string {
  const c = (className || "").trim().toLowerCase();
  const s = (sectionName || "ALL").trim().toLowerCase();
  return `${c}__${s}`;
}

export function resolveSubjectsForClass(
  config: CbseReportConfig,
  className: string,
  sectionName: string
): string[] | null {
  const secKey = getSubjectProfileKey(className, sectionName || "ALL");
  if (config.classSubjectProfiles[secKey]?.length) {
    return config.classSubjectProfiles[secKey];
  }
  const allKey = getSubjectProfileKey(className, "ALL");
  if (config.classSubjectProfiles[allKey]?.length) {
    return config.classSubjectProfiles[allKey];
  }
  return null;
}

export function resolveTermLimitsForClass(
  config: CbseReportConfig,
  className: string,
  term: "term1" | "term2"
): {
  pt: AssessmentComponentDef;
  nb: AssessmentComponentDef;
  se: AssessmentComponentDef;
  sa: AssessmentComponentDef;
  termMax: number;
} {
  const base = term === "term1" ? config.term1Components : config.term2Components;
  const clsLower = (className || "").trim().toLowerCase();
  const rule = config.classRules.find((r) =>
    r.classes.some((rc) => rc.trim().toLowerCase() === clsLower)
  );
  if (rule) {
    const pt = { label: base.pt.label, max: Number(rule.ptMax) || 0 };
    const nb = { label: base.nb.label, max: Number(rule.nbMax) || 0 };
    const se = { label: base.se.label, max: Number(rule.seMax) || 0 };
    const sa = { label: base.sa.label, max: Number(rule.saMax) || 0 };
    return { pt, nb, se, sa, termMax: pt.max + nb.max + se.max + sa.max };
  }
  return {
    pt: base.pt,
    nb: base.nb,
    se: base.se,
    sa: base.sa,
    termMax: base.pt.max + base.nb.max + base.se.max + base.sa.max,
  };
}
