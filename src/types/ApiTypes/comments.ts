export type CommentField =
  | "general"
  | "nom"
  | "type"
  | "enonce"
  | "category"
  | "mathematicien"
  | "demonstration"
  | "summary_intuitive"
  | "historical_context"
  | "alias"
  | "source"
  | "relation"
  | "tag"
  | "Historique"
  | "foreign_names"
  | "lean_statement"
  | "lean_proof";

export type Comment = {
  id: number;
  concept_id: number;
  user_id: string | number | null;
  content: string;
  parent_id: number | null;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
  is_resolved: boolean;
  resolved_by?: string | null;
  resolved_at?: string | null;
  field: CommentField | string;
  username: string | null;
};

export interface RecentComment {
  id: number;
  concept_id: number;
  concept_nom: string | null;
  username: string | null;
  content: string;
  created_at: string;
  is_resolved?: boolean;
  field: CommentField | string;
}
