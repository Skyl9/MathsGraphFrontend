export type NotificationEventType =
  | "concept_updated"
  | "comment_added"
  | "comment_reply"
  | "comment_resolved"
  | "draft_submitted"
  | "draft_approved"
  | "draft_rejected"
  | "formalization_verified"
  | "formalization_failed"
  | "system";

export interface Notification {
  id: number;
  user_id: string;
  message: string;
  is_read: boolean;
  created_at: string;
  concept_id: number | null;
  event_type?: NotificationEventType;
  actor_id?: string | null;
  metadata?: Record<string, unknown> | null;
}
