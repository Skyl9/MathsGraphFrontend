import { Source } from "./source";
import { Relations } from "./Relations";
import { Tag } from "./tag";
import { NomEtranger } from "./nom_etranger";

export interface ConceptMathematicienItem {
  id: number;
  mathematicien: string;
  attribution_role: string;
  display_order: number;
}

export type FormalizationMaturityLevel =
  | "none"
  | "mathlib_linked"
  | "statement_formalized"
  | "proof_pending"
  | "proof_verified"
  | "proof_failed";

export interface ConceptFormalizationSummary {
  maturity_level: FormalizationMaturityLevel;
  mathlib_identifier: string | null;
  doc_gen4_url: string | null;
  lean_toolchain: string | null;
  mathlib_commit: string | null;
  source_sha256: string | null;
  axioms_used: string[] | null;
  verified_at: string | null;
  updated_at: string | null;
}

export interface GetConcept {
  nom: string;
  enonce: string | null;
  demonstration: string | null;
  verification: boolean;
  type: string | null;
  id: number;
  origin_year?: number | null;
  year_precision?: string | null;
  summary_intuitive?: string | null;
  historical_context?: string | null;
  mathematicien: { id: number; mathematicien: string } | null;
  mathematiciens?: ConceptMathematicienItem[];
  categorie: { id: number; category: string } | null;
  sources: Source[];
  aliases: string[];
  relations: Relations[];
  noms_etrangers: NomEtranger[];
  date_modification: string | null;
  tags: Tag[];
  formalization?: ConceptFormalizationSummary | null;
}

export interface History {
  id: number;
  concept_id: number;
  modified_by: number;
  modified_at: string;
  field_modified: string;
  old_value: unknown;
  new_value: unknown;
  version_number: number;
  global_version: number;
  is_rollback: boolean;
  note: string;
}
export interface ConceptName {
  nom: string;
  id: number;
}

export interface RecentChange {
  id: number;
  concept_id: number;
  concept_nom: string;
  username: string;
  modified_at: string;
  field_modified: string;
  is_rollback: boolean;
  old_value?: unknown;
  new_value?: unknown;
}

export interface WantedConcept {
  id: number;
  nom: string;
  categorie: string | null;
  missing_fields: string[];
}
