export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "13.0.5";
  };
  public: {
    Tables: {
      bookings: {
        Row: {
          created_at: string | null;
          id: string;
          status: string;
          timeslot_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          status?: string;
          timeslot_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          status?: string;
          timeslot_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bookings_timeslot_id_fkey";
            columns: ["timeslot_id"];
            isOneToOne: false;
            referencedRelation: "timeslots";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bookings_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      profiles: {
        Row: {
          created_at: string | null;
          email: string;
          id: string;
          role: string;
        };
        Insert: {
          created_at?: string | null;
          email: string;
          id: string;
          role?: string;
        };
        Update: {
          created_at?: string | null;
          email?: string;
          id?: string;
          role?: string;
        };
        Relationships: [];
      };
      timeslots: {
        Row: {
          capacity_left: number;
          capacity_total: number;
          created_at: string | null;
          end_at: string;
          id: string;
          is_active: boolean | null;
          start_at: string;
          updated_at: string | null;
          workshop_id: string;
        };
        Insert: {
          capacity_left: number;
          capacity_total: number;
          created_at?: string | null;
          end_at: string;
          id?: string;
          is_active?: boolean | null;
          start_at: string;
          updated_at?: string | null;
          workshop_id: string;
        };
        Update: {
          capacity_left?: number;
          capacity_total?: number;
          created_at?: string | null;
          end_at?: string;
          id?: string;
          is_active?: boolean | null;
          start_at?: string;
          updated_at?: string | null;
          workshop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "timeslots_workshop_id_fkey";
            columns: ["workshop_id"];
            isOneToOne: false;
            referencedRelation: "workshops";
            referencedColumns: ["id"];
          }
        ];
      };
      workshops: {
        Row: {
          created_at: string | null;
          description: string | null;
          id: string;
          is_active: boolean | null;
          title: string;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          title: string;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean | null;
          title?: string;
          updated_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
