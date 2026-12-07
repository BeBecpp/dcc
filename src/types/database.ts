// AUTO-GENERATED from the live Supabase schema (project agnvtuaklsaezoncynqr)
// via `generate_typescript_types`. Regenerate after every migration.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

type PublicationStatus = Database["public"]["Enums"]["publication_status"]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      ai_public_knowledge: {
        Row: { content: string; created_at: string; id: string; search: unknown; source_url: string; status: PublicationStatus; title: string; updated_at: string; updated_by: string | null }
        Insert: { content: string; created_at?: string; id?: string; search?: never; source_url: string; status?: PublicationStatus; title: string; updated_at?: string; updated_by?: string | null }
        Update: { content?: string; created_at?: string; id?: string; search?: never; source_url?: string; status?: PublicationStatus; title?: string; updated_at?: string; updated_by?: string | null }
        Relationships: []
      }
      announcements: {
        Row: { active: boolean; created_at: string; created_by: string | null; ends_at: string | null; id: string; level: string; link_url: string | null; message: string; starts_at: string }
        Insert: { active?: boolean; created_at?: string; created_by?: string | null; ends_at?: string | null; id?: string; level?: string; link_url?: string | null; message: string; starts_at?: string }
        Update: { active?: boolean; created_at?: string; created_by?: string | null; ends_at?: string | null; id?: string; level?: string; link_url?: string | null; message?: string; starts_at?: string }
        Relationships: []
      }
      audit_logs: {
        Row: { action: string; actor_id: string | null; created_at: string; entity_id: string | null; entity_type: string; id: number; metadata: NonNullable<Json> }
        Insert: { action: string; actor_id?: string | null; created_at?: string; entity_id?: string | null; entity_type: string; id?: never; metadata?: NonNullable<Json> }
        Update: { action?: string; actor_id?: string | null; created_at?: string; entity_id?: string | null; entity_type?: string; id?: never; metadata?: NonNullable<Json> }
        Relationships: []
      }
      concern_access_grants: {
        Row: { concern_id: string; granted_at: string; granted_by: string | null; id: number; user_id: string }
        Insert: { concern_id: string; granted_at?: string; granted_by?: string | null; id?: never; user_id: string }
        Update: { concern_id?: string; granted_at?: string; granted_by?: string | null; id?: never; user_id?: string }
        Relationships: [{ foreignKeyName: "concern_access_grants_concern_id_fkey"; columns: ["concern_id"]; isOneToOne: false; referencedRelation: "restricted_concerns"; referencedColumns: ["id"] }]
      }
      concern_notes: {
        Row: { author_id: string | null; concern_id: string; created_at: string; id: number; note: string }
        Insert: { author_id?: string | null; concern_id: string; created_at?: string; id?: never; note: string }
        Update: { author_id?: string | null; concern_id?: string; created_at?: string; id?: never; note?: string }
        Relationships: [{ foreignKeyName: "concern_notes_concern_id_fkey"; columns: ["concern_id"]; isOneToOne: false; referencedRelation: "restricted_concerns"; referencedColumns: ["id"] }]
      }
      event_registrations: {
        Row: { cancelled_at: string | null; created_at: string; event_id: string; id: string; status: Database["public"]["Enums"]["registration_status"]; user_id: string }
        Insert: { cancelled_at?: string | null; created_at?: string; event_id: string; id?: string; status: Database["public"]["Enums"]["registration_status"]; user_id: string }
        Update: { cancelled_at?: string | null; created_at?: string; event_id?: string; id?: string; status?: Database["public"]["Enums"]["registration_status"]; user_id?: string }
        Relationships: [{ foreignKeyName: "event_registrations_event_id_fkey"; columns: ["event_id"]; isOneToOne: false; referencedRelation: "events"; referencedColumns: ["id"] }]
      }
      events: {
        Row: { body_html: string; capacity: number | null; cover_media_id: string | null; created_at: string; created_by: string | null; ends_at: string | null; id: string; location_name: string | null; publish_at: string | null; registration_deadline: string | null; registration_enabled: boolean; registration_opens_at: string | null; slug: string; soum_id: string | null; starts_at: string; status: PublicationStatus; summary: string | null; title: string; updated_at: string; waitlist_enabled: boolean }
        Insert: { body_html?: string; capacity?: number | null; cover_media_id?: string | null; created_at?: string; created_by?: string | null; ends_at?: string | null; id?: string; location_name?: string | null; publish_at?: string | null; registration_deadline?: string | null; registration_enabled?: boolean; registration_opens_at?: string | null; slug: string; soum_id?: string | null; starts_at: string; status?: PublicationStatus; summary?: string | null; title: string; updated_at?: string; waitlist_enabled?: boolean }
        Update: { body_html?: string; capacity?: number | null; cover_media_id?: string | null; created_at?: string; created_by?: string | null; ends_at?: string | null; id?: string; location_name?: string | null; publish_at?: string | null; registration_deadline?: string | null; registration_enabled?: boolean; registration_opens_at?: string | null; slug?: string; soum_id?: string | null; starts_at?: string; status?: PublicationStatus; summary?: string | null; title?: string; updated_at?: string; waitlist_enabled?: boolean }
        Relationships: [
          { foreignKeyName: "events_cover_media_id_fkey"; columns: ["cover_media_id"]; isOneToOne: false; referencedRelation: "media_assets"; referencedColumns: ["id"] },
          { foreignKeyName: "events_soum_id_fkey"; columns: ["soum_id"]; isOneToOne: false; referencedRelation: "soums"; referencedColumns: ["id"] },
        ]
      }
      feature_flags: {
        Row: { description: string; enabled: boolean; key: string; locked: boolean; updated_at: string; updated_by: string | null }
        Insert: { description: string; enabled?: boolean; key: string; locked?: boolean; updated_at?: string; updated_by?: string | null }
        Update: { description?: string; enabled?: boolean; key?: string; locked?: boolean; updated_at?: string; updated_by?: string | null }
        Relationships: []
      }
      feedback: {
        Row: { category: string; contact_method: string | null; contact_value: string | null; created_at: string; handled_by: string | null; id: string; internal_note: string | null; message: string; public_response: string | null; soum_id: string | null; status: Database["public"]["Enums"]["feedback_status"]; tracking_hash: string; updated_at: string; user_id: string | null }
        Insert: { category: string; contact_method?: string | null; contact_value?: string | null; created_at?: string; handled_by?: string | null; id?: string; internal_note?: string | null; message: string; public_response?: string | null; soum_id?: string | null; status?: Database["public"]["Enums"]["feedback_status"]; tracking_hash: string; updated_at?: string; user_id?: string | null }
        Update: { category?: string; contact_method?: string | null; contact_value?: string | null; created_at?: string; handled_by?: string | null; id?: string; internal_note?: string | null; message?: string; public_response?: string | null; soum_id?: string | null; status?: Database["public"]["Enums"]["feedback_status"]; tracking_hash?: string; updated_at?: string; user_id?: string | null }
        Relationships: [{ foreignKeyName: "feedback_soum_id_fkey"; columns: ["soum_id"]; isOneToOne: false; referencedRelation: "soums"; referencedColumns: ["id"] }]
      }
      feedback_attachments: {
        Row: { created_at: string; feedback_id: string; id: string; mime_type: string; object_path: string; scan_status: string; size_bytes: number }
        Insert: { created_at?: string; feedback_id: string; id?: string; mime_type: string; object_path: string; scan_status?: string; size_bytes: number }
        Update: { created_at?: string; feedback_id?: string; id?: string; mime_type?: string; object_path?: string; scan_status?: string; size_bytes?: number }
        Relationships: [{ foreignKeyName: "feedback_attachments_feedback_id_fkey"; columns: ["feedback_id"]; isOneToOne: false; referencedRelation: "feedback"; referencedColumns: ["id"] }]
      }
      media_assets: {
        Row: { alt: string; consent_id: string | null; contains_children: boolean; created_at: string; credit: string | null; height: number | null; id: string; path: string; uploaded_by: string | null; width: number | null }
        Insert: { alt: string; consent_id?: string | null; contains_children?: boolean; created_at?: string; credit?: string | null; height?: number | null; id?: string; path: string; uploaded_by?: string | null; width?: number | null }
        Update: { alt?: string; consent_id?: string | null; contains_children?: boolean; created_at?: string; credit?: string | null; height?: number | null; id?: string; path?: string; uploaded_by?: string | null; width?: number | null }
        Relationships: [{ foreignKeyName: "media_assets_consent_id_fkey"; columns: ["consent_id"]; isOneToOne: false; referencedRelation: "publication_consents"; referencedColumns: ["id"] }]
      }
      membership_applications: {
        Row: { age_band: Database["public"]["Enums"]["age_band"]; applicant_message: string | null; consent_version: string; contact_method: string; contact_value: string | null; created_at: string; decided_at: string | null; display_name: string; guardian_consent: boolean; id: string; interests: string[]; motivation: string; reviewer_id: string | null; school: string | null; soum_id: string; status: Database["public"]["Enums"]["application_status"]; updated_at: string; user_id: string }
        Insert: { age_band: Database["public"]["Enums"]["age_band"]; applicant_message?: string | null; consent_version: string; contact_method: string; contact_value?: string | null; created_at?: string; decided_at?: string | null; display_name: string; guardian_consent: boolean; id?: string; interests?: string[]; motivation: string; reviewer_id?: string | null; school?: string | null; soum_id: string; status?: Database["public"]["Enums"]["application_status"]; updated_at?: string; user_id: string }
        Update: { age_band?: Database["public"]["Enums"]["age_band"]; applicant_message?: string | null; consent_version?: string; contact_method?: string; contact_value?: string | null; created_at?: string; decided_at?: string | null; display_name?: string; guardian_consent?: boolean; id?: string; interests?: string[]; motivation?: string; reviewer_id?: string | null; school?: string | null; soum_id?: string; status?: Database["public"]["Enums"]["application_status"]; updated_at?: string; user_id?: string }
        Relationships: [{ foreignKeyName: "membership_applications_soum_id_fkey"; columns: ["soum_id"]; isOneToOne: false; referencedRelation: "soums"; referencedColumns: ["id"] }]
      }
      membership_review_notes: {
        Row: { application_id: string; author_id: string | null; created_at: string; id: number; note: string }
        Insert: { application_id: string; author_id?: string | null; created_at?: string; id?: never; note: string }
        Update: { application_id?: string; author_id?: string | null; created_at?: string; id?: never; note?: string }
        Relationships: [{ foreignKeyName: "membership_review_notes_application_id_fkey"; columns: ["application_id"]; isOneToOne: false; referencedRelation: "membership_applications"; referencedColumns: ["id"] }]
      }
      memberships: {
        Row: { active: boolean; application_id: string | null; created_at: string; ended_at: string | null; id: string; since: string; soum_id: string | null; term: string | null; user_id: string }
        Insert: { active?: boolean; application_id?: string | null; created_at?: string; ended_at?: string | null; id?: string; since?: string; soum_id: string; user_id: string }
        Update: { active?: boolean; application_id?: string | null; created_at?: string; ended_at?: string | null; id?: string; since?: string; soum_id?: string; user_id?: string }
        Relationships: [
          { foreignKeyName: "memberships_application_id_fkey"; columns: ["application_id"]; isOneToOne: false; referencedRelation: "membership_applications"; referencedColumns: ["id"] },
          { foreignKeyName: "memberships_soum_id_fkey"; columns: ["soum_id"]; isOneToOne: false; referencedRelation: "soums"; referencedColumns: ["id"] },
        ]
      }
      news_categories: {
        Row: { id: string; name: string; slug: string; sort_order: number }
        Insert: { id?: string; name: string; slug: string; sort_order?: number }
        Update: { id?: string; name?: string; slug?: string; sort_order?: number }
        Relationships: []
      }
      news_posts: {
        Row: { approved_at: string | null; approved_by: string | null; author_display: string | null; author_id: string | null; body_html: string; body_json: Json | null; category_id: string | null; cover_media_id: string | null; created_at: string; excerpt: string | null; featured: boolean; gallery: string[]; id: string; publish_at: string | null; search: unknown; seo_description: string | null; seo_title: string | null; slug: string; soum_id: string | null; status: PublicationStatus; tags: string[]; title: string; updated_at: string }
        Insert: { approved_at?: string | null; approved_by?: string | null; author_display?: string | null; author_id?: string | null; body_html?: string; body_json?: Json | null; category_id?: string | null; cover_media_id?: string | null; created_at?: string; excerpt?: string | null; featured?: boolean; gallery?: string[]; id?: string; publish_at?: string | null; search?: never; seo_description?: string | null; seo_title?: string | null; slug: string; soum_id?: string | null; status?: PublicationStatus; tags?: string[]; title: string; updated_at?: string }
        Update: { approved_at?: string | null; approved_by?: string | null; author_display?: string | null; author_id?: string | null; body_html?: string; body_json?: Json | null; category_id?: string | null; cover_media_id?: string | null; created_at?: string; excerpt?: string | null; featured?: boolean; gallery?: string[]; id?: string; publish_at?: string | null; search?: never; seo_description?: string | null; seo_title?: string | null; slug?: string; soum_id?: string | null; status?: PublicationStatus; tags?: string[]; title?: string; updated_at?: string }
        Relationships: [
          { foreignKeyName: "news_posts_category_id_fkey"; columns: ["category_id"]; isOneToOne: false; referencedRelation: "news_categories"; referencedColumns: ["id"] },
          { foreignKeyName: "news_posts_cover_media_id_fkey"; columns: ["cover_media_id"]; isOneToOne: false; referencedRelation: "media_assets"; referencedColumns: ["id"] },
          { foreignKeyName: "news_posts_soum_id_fkey"; columns: ["soum_id"]; isOneToOne: false; referencedRelation: "soums"; referencedColumns: ["id"] },
        ]
      }
      news_revisions: {
        Row: { body_html: string; created_at: string; edited_by: string | null; excerpt: string | null; id: number; post_id: string; status: PublicationStatus; title: string }
        Insert: { body_html: string; created_at?: string; edited_by?: string | null; excerpt?: string | null; id?: never; post_id: string; status: PublicationStatus; title: string }
        Update: { body_html?: string; created_at?: string; edited_by?: string | null; excerpt?: string | null; id?: never; post_id?: string; status?: PublicationStatus; title?: string }
        Relationships: [{ foreignKeyName: "news_revisions_post_id_fkey"; columns: ["post_id"]; isOneToOne: false; referencedRelation: "news_posts"; referencedColumns: ["id"] }]
      }
      notifications: {
        Row: { body: string | null; created_at: string; id: string; link: string | null; read_at: string | null; title: string; user_id: string }
        Insert: { body?: string | null; created_at?: string; id?: string; link?: string | null; read_at?: string | null; title: string; user_id: string }
        Update: { body?: string | null; created_at?: string; id?: string; link?: string | null; read_at?: string | null; title?: string; user_id?: string }
        Relationships: []
      }
      opportunities: {
        Row: { age_bands: Database["public"]["Enums"]["age_band"][]; body_html: string; created_at: string; created_by: string | null; deadline: string | null; id: string; kind: Database["public"]["Enums"]["opportunity_kind"]; publish_at: string | null; slug: string; soum_id: string | null; status: PublicationStatus; summary: string | null; title: string; updated_at: string }
        Insert: { age_bands?: Database["public"]["Enums"]["age_band"][]; body_html?: string; created_at?: string; created_by?: string | null; deadline?: string | null; id?: string; kind?: Database["public"]["Enums"]["opportunity_kind"]; publish_at?: string | null; slug: string; soum_id?: string | null; status?: PublicationStatus; summary?: string | null; title: string; updated_at?: string }
        Update: { age_bands?: Database["public"]["Enums"]["age_band"][]; body_html?: string; created_at?: string; created_by?: string | null; deadline?: string | null; id?: string; kind?: Database["public"]["Enums"]["opportunity_kind"]; publish_at?: string | null; slug?: string; soum_id?: string | null; status?: PublicationStatus; summary?: string | null; title?: string; updated_at?: string }
        Relationships: [{ foreignKeyName: "opportunities_soum_id_fkey"; columns: ["soum_id"]; isOneToOne: false; referencedRelation: "soums"; referencedColumns: ["id"] }]
      }
      partners: {
        Row: { approved: boolean; created_at: string; id: string; logo_path: string | null; name: string; sort_order: number; url: string | null }
        Insert: { approved?: boolean; created_at?: string; id?: string; logo_path?: string | null; name: string; sort_order?: number; url?: string | null }
        Update: { approved?: boolean; created_at?: string; id?: string; logo_path?: string | null; name?: string; sort_order?: number; url?: string | null }
        Relationships: []
      }
      profiles: {
        Row: { age_band: Database["public"]["Enums"]["age_band"] | null; created_at: string; deletion_requested_at: string | null; display_name: string | null; id: string; notify_email: boolean; soum_id: string | null; updated_at: string }
        Insert: { age_band?: Database["public"]["Enums"]["age_band"] | null; created_at?: string; deletion_requested_at?: string | null; display_name?: string | null; id: string; notify_email?: boolean; soum_id?: string | null; updated_at?: string }
        Update: { age_band?: Database["public"]["Enums"]["age_band"] | null; created_at?: string; deletion_requested_at?: string | null; display_name?: string | null; id?: string; notify_email?: boolean; soum_id?: string | null; updated_at?: string }
        Relationships: [{ foreignKeyName: "profiles_soum_id_fkey"; columns: ["soum_id"]; isOneToOne: false; referencedRelation: "soums"; referencedColumns: ["id"] }]
      }
      projects: {
        Row: { body_html: string; cover_media_id: string | null; created_at: string; created_by: string | null; featured: boolean; id: string; publish_at: string | null; slug: string; soum_id: string | null; status: PublicationStatus; summary: string | null; title: string; updated_at: string; year: number | null }
        Insert: { body_html?: string; cover_media_id?: string | null; created_at?: string; created_by?: string | null; featured?: boolean; id?: string; publish_at?: string | null; slug: string; soum_id?: string | null; status?: PublicationStatus; summary?: string | null; title: string; updated_at?: string; year?: number | null }
        Update: { body_html?: string; cover_media_id?: string | null; created_at?: string; created_by?: string | null; featured?: boolean; id?: string; publish_at?: string | null; slug?: string; soum_id?: string | null; status?: PublicationStatus; summary?: string | null; title?: string; updated_at?: string; year?: number | null }
        Relationships: [
          { foreignKeyName: "projects_cover_media_id_fkey"; columns: ["cover_media_id"]; isOneToOne: false; referencedRelation: "media_assets"; referencedColumns: ["id"] },
          { foreignKeyName: "projects_soum_id_fkey"; columns: ["soum_id"]; isOneToOne: false; referencedRelation: "soums"; referencedColumns: ["id"] },
        ]
      }
      publication_consents: {
        Row: { created_at: string; created_by: string | null; document_reference: string | null; expires_at: string | null; id: string; obtained_at: string; obtained_from: string; revoked_at: string | null; scope: string; title: string; updated_at: string }
        Insert: { created_at?: string; created_by?: string | null; document_reference?: string | null; expires_at?: string | null; id?: string; obtained_at: string; obtained_from: string; revoked_at?: string | null; scope: string; title: string; updated_at?: string }
        Update: { created_at?: string; created_by?: string | null; document_reference?: string | null; expires_at?: string | null; id?: string; obtained_at?: string; obtained_from?: string; revoked_at?: string | null; scope?: string; title?: string; updated_at?: string }
        Relationships: []
      }
      resources: {
        Row: { category: string; created_at: string; created_by: string | null; description: string | null; external_url: string | null; file_path: string | null; id: string; is_transparency: boolean; publish_at: string | null; status: PublicationStatus; title: string; updated_at: string }
        Insert: { category?: string; created_at?: string; created_by?: string | null; description?: string | null; external_url?: string | null; file_path?: string | null; id?: string; is_transparency?: boolean; publish_at?: string | null; status?: PublicationStatus; title: string; updated_at?: string }
        Update: { category?: string; created_at?: string; created_by?: string | null; description?: string | null; external_url?: string | null; file_path?: string | null; id?: string; is_transparency?: boolean; publish_at?: string | null; status?: PublicationStatus; title?: string; updated_at?: string }
        Relationships: []
      }
      restricted_concerns: {
        Row: { concern_type: string; contact_value: string | null; created_at: string; description: string; id: string; reference_hash: string; reporter_role: string | null; status: Database["public"]["Enums"]["concern_status"]; updated_at: string }
        Insert: { concern_type: string; contact_value?: string | null; created_at?: string; description: string; id?: string; reference_hash: string; reporter_role?: string | null; status?: Database["public"]["Enums"]["concern_status"]; updated_at?: string }
        Update: { concern_type?: string; contact_value?: string | null; created_at?: string; description?: string; id?: string; reference_hash?: string; reporter_role?: string | null; status?: Database["public"]["Enums"]["concern_status"]; updated_at?: string }
        Relationships: []
      }
      site_settings: {
        Row: { is_public: boolean; key: string; updated_at: string; updated_by: string | null; value: NonNullable<Json> }
        Insert: { is_public?: boolean; key: string; updated_at?: string; updated_by?: string | null; value: NonNullable<Json> }
        Update: { is_public?: boolean; key?: string; updated_at?: string; updated_by?: string | null; value?: NonNullable<Json> }
        Relationships: []
      }
      soums: {
        Row: { area_km2: number | null; content_verified: boolean; council_name: string; created_at: string; facebook_url: string | null; id: string; intro: string | null; leadership: NonNullable<Json>; name: string; public_email: string | null; public_phone: string | null; slug: string; sort_order: number; stats: NonNullable<Json>; updated_at: string }
        Insert: { area_km2?: number | null; content_verified?: boolean; council_name: string; created_at?: string; facebook_url?: string | null; id?: string; intro?: string | null; leadership?: NonNullable<Json>; name: string; public_email?: string | null; public_phone?: string | null; slug: string; sort_order?: number; stats?: NonNullable<Json>; updated_at?: string }
        Update: { area_km2?: number | null; content_verified?: boolean; council_name?: string; created_at?: string; facebook_url?: string | null; id?: string; intro?: string | null; leadership?: NonNullable<Json>; name?: string; public_email?: string | null; public_phone?: string | null; slug?: string; sort_order?: number; stats?: NonNullable<Json>; updated_at?: string }
        Relationships: []
      }
      user_roles: {
        Row: { granted_at: string; granted_by: string | null; id: number; role: Database["public"]["Enums"]["app_role"]; user_id: string }
        Insert: { granted_at?: string; granted_by?: string | null; id?: never; role: Database["public"]["Enums"]["app_role"]; user_id: string }
        Update: { granted_at?: string; granted_by?: string | null; id?: never; role?: Database["public"]["Enums"]["app_role"]; user_id?: string }
        Relationships: []
      }
      user_soum_scopes: {
        Row: { granted_at: string; granted_by: string | null; id: number; soum_id: string; user_id: string }
        Insert: { granted_at?: string; granted_by?: string | null; id?: never; soum_id: string; user_id: string }
        Update: { granted_at?: string; granted_by?: string | null; id?: never; soum_id?: string; user_id?: string }
        Relationships: [{ foreignKeyName: "user_soum_scopes_soum_id_fkey"; columns: ["soum_id"]; isOneToOne: false; referencedRelation: "soums"; referencedColumns: ["id"] }]
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      admin_create_account: { Args: { p_age_band: Database["public"]["Enums"]["age_band"]; p_display_name: string; p_email: string; p_soum_slug: string; p_temp_password: string }; Returns: string }
      admin_reset_password: { Args: { p_temp_password: string; p_user: string }; Returns: undefined }
      register_member: { Args: { p_age_band: Database["public"]["Enums"]["age_band"]; p_display_name: string; p_email: string; p_password: string; p_secret: string; p_soum_slug: string }; Returns: string }
      admin_list_users: { Args: { p_search?: string | null; p_limit?: number; p_offset?: number }; Returns: { id: string; email: string; display_name: string | null; roles: Database["public"]["Enums"]["app_role"][]; soum_slugs: string[]; created_at: string; last_sign_in_at: string | null }[] }
      admin_set_role: { Args: { p_user: string; p_role: Database["public"]["Enums"]["app_role"]; p_grant: boolean }; Returns: undefined }
      admin_set_soum_scope: { Args: { p_user: string; p_soum: string; p_grant: boolean }; Returns: undefined }
      complete_password_change: { Args: Record<string, never>; Returns: undefined }
      password_change_required: { Args: Record<string, never>; Returns: boolean }
      cancel_event_registration: { Args: { p_event: string }; Returns: undefined }
      check_rate_limit: { Args: { p_bucket: string; p_limit: number; p_secret: string; p_window_seconds: number }; Returns: boolean }
      event_availability: { Args: { p_event: string }; Returns: { capacity: number; confirmed: number; waitlisted: number }[] }
      feedback_status: { Args: { p_code: string }; Returns: { created_at: string; public_response: string; status: Database["public"]["Enums"]["feedback_status"] }[] }
      register_for_event: { Args: { p_event: string }; Returns: Database["public"]["Enums"]["registration_status"] }
      search_public: { Args: { max_results?: number; q: string }; Returns: { kind: string; published: string; summary: string; title: string; url: string }[] }
      submit_concern: { Args: { p_bucket: string; p_contact?: string; p_description: string; p_reporter_role: string; p_secret: string; p_type: string }; Returns: string }
      submit_feedback: { Args: { p_bucket: string; p_category: string; p_contact_method?: string; p_contact_value?: string; p_message: string; p_secret: string; p_soum_slug?: string }; Returns: string }
    }
    Enums: {
      age_band: "under_10" | "10_12" | "13_15" | "16_18"
      app_role: "super_admin" | "council_admin" | "soum_admin" | "editor" | "membership_reviewer" | "safeguarding_officer" | "member"
      application_status: "submitted" | "under_review" | "info_requested" | "approved" | "declined" | "withdrawn"
      concern_status: "new" | "acknowledged" | "referred" | "closed"
      feedback_status: "received" | "in_review" | "responded" | "closed"
      opportunity_kind: "volunteer" | "project_call" | "membership_campaign" | "event_role" | "other"
      publication_status: "draft" | "in_review" | "scheduled" | "published" | "archived"
      registration_status: "confirmed" | "waitlisted" | "cancelled"
    }
    CompositeTypes: { [_ in never]: never }
  }
}

type PublicSchema = Database["public"]
export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Update"]
export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T]

export const Constants = {
  public: {
    Enums: {
      age_band: ["under_10", "10_12", "13_15", "16_18"],
      app_role: ["super_admin", "council_admin", "soum_admin", "editor", "membership_reviewer", "safeguarding_officer", "member"],
      application_status: ["submitted", "under_review", "info_requested", "approved", "declined", "withdrawn"],
      concern_status: ["new", "acknowledged", "referred", "closed"],
      feedback_status: ["received", "in_review", "responded", "closed"],
      opportunity_kind: ["volunteer", "project_call", "membership_campaign", "event_role", "other"],
      publication_status: ["draft", "in_review", "scheduled", "published", "archived"],
      registration_status: ["confirmed", "waitlisted", "cancelled"],
    },
  },
} as const
