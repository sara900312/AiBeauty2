export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      products: {
        Row: {
          additional_images: string | null
          additional_images_list: string | null
          barcode: string | null
          category: string | null
          created_at: string
          description: string | null
          description_en: string | null
          detailed_address: string | null
          discount_percent: number | null
          discounted_price: number | null
          discounted_quantity: number | null
          id: number
          image_1: string | null
          image_2: string | null
          image_3: string | null
          image_4: string | null
          images: Json | null
          is_discounted: boolean | null
          is_featured: boolean | null
          is_popular: boolean | null
          main_image_url: string | null
          main_store_name: string | null
          name: string
          name_en: string | null
          order_id: number | null
          price: number
          published: boolean | null
          routine_type: string | null
          routine_type_secondary: string | null
          seasons: string | null
          short_description: string | null
          short_description_en: string | null
          skin_problems: string[] | null
          slug: string | null
          specifications: Json | null
          stock: number | null
          store_id: number | null
          subcategory_id: number | null
          updated_at: string
        }
        Insert: {
          additional_images?: string | null
          additional_images_list?: string | null
          barcode?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          description_en?: string | null
          detailed_address?: string | null
          discount_percent?: number | null
          discounted_price?: number | null
          discounted_quantity?: number | null
          id: number
          image_1?: string | null
          image_2?: string | null
          image_3?: string | null
          image_4?: string | null
          images?: Json | null
          is_discounted?: boolean | null
          is_featured?: boolean | null
          is_popular?: boolean | null
          main_image_url?: string | null
          main_store_name?: string | null
          name: string
          name_en?: string | null
          order_id?: number | null
          price?: number
          published?: boolean | null
          routine_type?: string | null
          routine_type_secondary?: string | null
          seasons?: string | null
          short_description?: string | null
          short_description_en?: string | null
          skin_problems?: string[] | null
          slug?: string | null
          specifications?: Json | null
          stock?: number | null
          store_id?: number | null
          subcategory_id?: number | null
          updated_at?: string
        }
        Update: {
          additional_images?: string | null
          additional_images_list?: string | null
          barcode?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          description_en?: string | null
          detailed_address?: string | null
          discount_percent?: number | null
          discounted_price?: number | null
          discounted_quantity?: number | null
          id?: number
          image_1?: string | null
          image_2?: string | null
          image_3?: string | null
          image_4?: string | null
          images?: Json | null
          is_discounted?: boolean | null
          is_featured?: boolean | null
          is_popular?: boolean | null
          main_image_url?: string | null
          main_store_name?: string | null
          name?: string
          name_en?: string | null
          order_id?: number | null
          price?: number
          published?: boolean | null
          routine_type?: string | null
          routine_type_secondary?: string | null
          seasons?: string | null
          short_description?: string | null
          short_description_en?: string | null
          skin_problems?: string[] | null
          slug?: string | null
          specifications?: Json | null
          stock?: number | null
          store_id?: number | null
          subcategory_id?: number | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
