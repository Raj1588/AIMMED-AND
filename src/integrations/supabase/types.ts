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
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          appointment_date: string
          cancellation_reason: string | null
          cancelled_at: string | null
          created_at: string
          doctor_id: string
          duration_minutes: number | null
          id: string
          notes: string | null
          patient_id: string
          reason_for_visit: string | null
          reminder_sent: boolean | null
          reminder_sent_at: string | null
          status: Database["public"]["Enums"]["appointment_status"] | null
          updated_at: string
        }
        Insert: {
          appointment_date: string
          cancellation_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          doctor_id: string
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          patient_id: string
          reason_for_visit?: string | null
          reminder_sent?: boolean | null
          reminder_sent_at?: string | null
          status?: Database["public"]["Enums"]["appointment_status"] | null
          updated_at?: string
        }
        Update: {
          appointment_date?: string
          cancellation_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          doctor_id?: string
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          patient_id?: string
          reason_for_visit?: string | null
          reminder_sent?: boolean | null
          reminder_sent_at?: string | null
          status?: Database["public"]["Enums"]["appointment_status"] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_appointments_doctor_id"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fk_appointments_patient_id"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      discharge_records: {
        Row: {
          activity_restrictions: string | null
          admission_date: string
          admission_diagnosis: string | null
          balance_due: number | null
          condition_at_discharge: string | null
          created_at: string
          dietary_instructions: string | null
          discharge_date: string
          discharge_medications: Json | null
          discharge_type: string
          doctor_id: string
          final_diagnosis: string | null
          follow_up_date: string | null
          follow_up_instructions: string | null
          id: string
          investigations_summary: Json | null
          notes: string | null
          patient_id: string
          payment_notes: string | null
          procedures_performed: string[] | null
          secondary_diagnoses: string[] | null
          special_instructions: string | null
          total_charges: number | null
          total_paid: number | null
          treatment_summary: string | null
          updated_at: string
          vitals_at_discharge: Json | null
          warning_signs: string | null
        }
        Insert: {
          activity_restrictions?: string | null
          admission_date: string
          admission_diagnosis?: string | null
          balance_due?: number | null
          condition_at_discharge?: string | null
          created_at?: string
          dietary_instructions?: string | null
          discharge_date?: string
          discharge_medications?: Json | null
          discharge_type?: string
          doctor_id: string
          final_diagnosis?: string | null
          follow_up_date?: string | null
          follow_up_instructions?: string | null
          id?: string
          investigations_summary?: Json | null
          notes?: string | null
          patient_id: string
          payment_notes?: string | null
          procedures_performed?: string[] | null
          secondary_diagnoses?: string[] | null
          special_instructions?: string | null
          total_charges?: number | null
          total_paid?: number | null
          treatment_summary?: string | null
          updated_at?: string
          vitals_at_discharge?: Json | null
          warning_signs?: string | null
        }
        Update: {
          activity_restrictions?: string | null
          admission_date?: string
          admission_diagnosis?: string | null
          balance_due?: number | null
          condition_at_discharge?: string | null
          created_at?: string
          dietary_instructions?: string | null
          discharge_date?: string
          discharge_medications?: Json | null
          discharge_type?: string
          doctor_id?: string
          final_diagnosis?: string | null
          follow_up_date?: string | null
          follow_up_instructions?: string | null
          id?: string
          investigations_summary?: Json | null
          notes?: string | null
          patient_id?: string
          payment_notes?: string | null
          procedures_performed?: string[] | null
          secondary_diagnoses?: string[] | null
          special_instructions?: string | null
          total_charges?: number | null
          total_paid?: number | null
          treatment_summary?: string | null
          updated_at?: string
          vitals_at_discharge?: Json | null
          warning_signs?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "discharge_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      doctor_leave: {
        Row: {
          created_at: string
          doctor_id: string
          end_date: string
          id: string
          is_recurring: boolean | null
          reason: string | null
          recurrence_pattern: string | null
          start_date: string
        }
        Insert: {
          created_at?: string
          doctor_id: string
          end_date: string
          id?: string
          is_recurring?: boolean | null
          reason?: string | null
          recurrence_pattern?: string | null
          start_date: string
        }
        Update: {
          created_at?: string
          doctor_id?: string
          end_date?: string
          id?: string
          is_recurring?: boolean | null
          reason?: string | null
          recurrence_pattern?: string | null
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "doctor_leave_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fk_doctor_leave_doctor_id"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      doctor_schedules: {
        Row: {
          created_at: string
          day_of_week: number
          doctor_id: string
          end_time: string
          id: string
          is_active: boolean | null
          start_time: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          day_of_week: number
          doctor_id: string
          end_time: string
          id?: string
          is_active?: boolean | null
          start_time: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          day_of_week?: number
          doctor_id?: string
          end_time?: string
          id?: string
          is_active?: boolean | null
          start_time?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "doctor_schedules_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fk_doctor_schedules_doctor_id"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      lab_communications: {
        Row: {
          abnormal_flags: string[] | null
          assigned_technician_id: string | null
          created_at: string
          file_attachments: string[] | null
          id: string
          lab_contact_email: string | null
          lab_contact_phone: string | null
          lab_name: string
          notes: string | null
          patient_external_id: string
          reference_ranges: Json | null
          requested_by: string | null
          results: Json
          status: string | null
          test_date: string
          test_name: string
          updated_at: string
          uploaded_by_lab: boolean | null
        }
        Insert: {
          abnormal_flags?: string[] | null
          assigned_technician_id?: string | null
          created_at?: string
          file_attachments?: string[] | null
          id?: string
          lab_contact_email?: string | null
          lab_contact_phone?: string | null
          lab_name: string
          notes?: string | null
          patient_external_id: string
          reference_ranges?: Json | null
          requested_by?: string | null
          results: Json
          status?: string | null
          test_date: string
          test_name: string
          updated_at?: string
          uploaded_by_lab?: boolean | null
        }
        Update: {
          abnormal_flags?: string[] | null
          assigned_technician_id?: string | null
          created_at?: string
          file_attachments?: string[] | null
          id?: string
          lab_contact_email?: string | null
          lab_contact_phone?: string | null
          lab_name?: string
          notes?: string | null
          patient_external_id?: string
          reference_ranges?: Json | null
          requested_by?: string | null
          results?: Json
          status?: string | null
          test_date?: string
          test_name?: string
          updated_at?: string
          uploaded_by_lab?: boolean | null
        }
        Relationships: []
      }
      lab_requests: {
        Row: {
          assigned_technician_id: string | null
          created_at: string
          doctor_id: string
          expected_completion_date: string | null
          id: string
          lab_name: string
          notes: string | null
          patient_id: string
          priority: string
          requested_date: string
          result_file_path: string | null
          result_uploaded_at: string | null
          status: string
          test_name: string
          updated_at: string
          uploaded_by: string | null
        }
        Insert: {
          assigned_technician_id?: string | null
          created_at?: string
          doctor_id: string
          expected_completion_date?: string | null
          id?: string
          lab_name: string
          notes?: string | null
          patient_id: string
          priority?: string
          requested_date?: string
          result_file_path?: string | null
          result_uploaded_at?: string | null
          status?: string
          test_name: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          assigned_technician_id?: string | null
          created_at?: string
          doctor_id?: string
          expected_completion_date?: string | null
          id?: string
          lab_name?: string
          notes?: string | null
          patient_id?: string
          priority?: string
          requested_date?: string
          result_file_path?: string | null
          result_uploaded_at?: string | null
          status?: string
          test_name?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lab_requests_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "lab_requests_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_requests_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      lab_results: {
        Row: {
          abnormal_flags: string[] | null
          created_at: string
          doctor_id: string
          external_lab_id: string | null
          id: string
          lab_name: string | null
          medical_record_id: string | null
          notes: string | null
          patient_id: string
          reference_ranges: Json | null
          results: Json
          status: string | null
          test_date: string
          test_name: string
          updated_at: string
        }
        Insert: {
          abnormal_flags?: string[] | null
          created_at?: string
          doctor_id: string
          external_lab_id?: string | null
          id?: string
          lab_name?: string | null
          medical_record_id?: string | null
          notes?: string | null
          patient_id: string
          reference_ranges?: Json | null
          results: Json
          status?: string | null
          test_date: string
          test_name: string
          updated_at?: string
        }
        Update: {
          abnormal_flags?: string[] | null
          created_at?: string
          doctor_id?: string
          external_lab_id?: string | null
          id?: string
          lab_name?: string | null
          medical_record_id?: string | null
          notes?: string | null
          patient_id?: string
          reference_ranges?: Json | null
          results?: Json
          status?: string | null
          test_date?: string
          test_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_lab_results_doctor_id"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fk_lab_results_medical_record_id"
            columns: ["medical_record_id"]
            isOneToOne: false
            referencedRelation: "medical_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_lab_results_patient_id"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_results_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "lab_results_medical_record_id_fkey"
            columns: ["medical_record_id"]
            isOneToOne: false
            referencedRelation: "medical_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_results_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      lab_technician_assignments: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          lab_name: string
          technician_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          lab_name: string
          technician_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          lab_name?: string
          technician_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lab_technician_assignments_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      medical_documents: {
        Row: {
          created_at: string
          description: string | null
          document_type: Database["public"]["Enums"]["document_type"]
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          medical_record_id: string | null
          mime_type: string | null
          patient_id: string
          tags: string[] | null
          title: string | null
          updated_at: string
          uploaded_by: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          document_type: Database["public"]["Enums"]["document_type"]
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          medical_record_id?: string | null
          mime_type?: string | null
          patient_id: string
          tags?: string[] | null
          title?: string | null
          updated_at?: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          description?: string | null
          document_type?: Database["public"]["Enums"]["document_type"]
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          medical_record_id?: string | null
          mime_type?: string | null
          patient_id?: string
          tags?: string[] | null
          title?: string | null
          updated_at?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_medical_documents_medical_record_id"
            columns: ["medical_record_id"]
            isOneToOne: false
            referencedRelation: "medical_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_medical_documents_patient_id"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_medical_documents_uploaded_by"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "medical_documents_medical_record_id_fkey"
            columns: ["medical_record_id"]
            isOneToOne: false
            referencedRelation: "medical_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medical_documents_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medical_documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      medical_records: {
        Row: {
          chief_complaint: string | null
          created_at: string
          diagnosis: string | null
          doctor_id: string
          follow_up_date: string | null
          follow_up_notes: string | null
          follow_up_required: boolean | null
          id: string
          notes: string | null
          patient_id: string
          treatment_plan: string | null
          updated_at: string
          visit_date: string
          vital_signs: Json | null
        }
        Insert: {
          chief_complaint?: string | null
          created_at?: string
          diagnosis?: string | null
          doctor_id: string
          follow_up_date?: string | null
          follow_up_notes?: string | null
          follow_up_required?: boolean | null
          id?: string
          notes?: string | null
          patient_id: string
          treatment_plan?: string | null
          updated_at?: string
          visit_date?: string
          vital_signs?: Json | null
        }
        Update: {
          chief_complaint?: string | null
          created_at?: string
          diagnosis?: string | null
          doctor_id?: string
          follow_up_date?: string | null
          follow_up_notes?: string | null
          follow_up_required?: boolean | null
          id?: string
          notes?: string | null
          patient_id?: string
          treatment_plan?: string | null
          updated_at?: string
          visit_date?: string
          vital_signs?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_medical_records_doctor_id"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fk_medical_records_patient_id"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medical_records_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "medical_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          related_id: string | null
          related_table: string | null
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          related_id?: string | null
          related_table?: string | null
          title: string
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          related_id?: string | null
          related_table?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      patients: {
        Row: {
          address: Json | null
          admission_date: string | null
          allergies: string[] | null
          attending_doctor_id: string | null
          bed_number: string | null
          blood_type: string | null
          created_at: string
          created_by: string
          date_of_birth: string | null
          diagnosis_at_admission: string | null
          discharge_date: string | null
          email: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          emergency_contact_relationship: string | null
          first_name: string
          gender: string | null
          id: string
          insurance_policy_number: string | null
          insurance_provider: string | null
          is_active: boolean | null
          last_name: string
          medical_conditions: string[] | null
          medications: string[] | null
          notes: string | null
          patient_type: string | null
          payment_status: string | null
          phone: string | null
          room_number: string | null
          treatment_cost: number | null
          updated_at: string
        }
        Insert: {
          address?: Json | null
          admission_date?: string | null
          allergies?: string[] | null
          attending_doctor_id?: string | null
          bed_number?: string | null
          blood_type?: string | null
          created_at?: string
          created_by: string
          date_of_birth?: string | null
          diagnosis_at_admission?: string | null
          discharge_date?: string | null
          email?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relationship?: string | null
          first_name: string
          gender?: string | null
          id?: string
          insurance_policy_number?: string | null
          insurance_provider?: string | null
          is_active?: boolean | null
          last_name: string
          medical_conditions?: string[] | null
          medications?: string[] | null
          notes?: string | null
          patient_type?: string | null
          payment_status?: string | null
          phone?: string | null
          room_number?: string | null
          treatment_cost?: number | null
          updated_at?: string
        }
        Update: {
          address?: Json | null
          admission_date?: string | null
          allergies?: string[] | null
          attending_doctor_id?: string | null
          bed_number?: string | null
          blood_type?: string | null
          created_at?: string
          created_by?: string
          date_of_birth?: string | null
          diagnosis_at_admission?: string | null
          discharge_date?: string | null
          email?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relationship?: string | null
          first_name?: string
          gender?: string | null
          id?: string
          insurance_policy_number?: string | null
          insurance_provider?: string | null
          is_active?: boolean | null
          last_name?: string
          medical_conditions?: string[] | null
          medications?: string[] | null
          notes?: string | null
          patient_type?: string | null
          payment_status?: string | null
          phone?: string | null
          room_number?: string | null
          treatment_cost?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_patients_created_by"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "patients_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      prescription_sync_logs: {
        Row: {
          created_at: string
          id: string
          medical_store_order_id: string | null
          prescription_id: string
          sync_response: Json | null
          sync_status: string | null
          synced_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          medical_store_order_id?: string | null
          prescription_id: string
          sync_response?: Json | null
          sync_status?: string | null
          synced_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          medical_store_order_id?: string | null
          prescription_id?: string
          sync_response?: Json | null
          sync_status?: string | null
          synced_at?: string
        }
        Relationships: []
      }
      prescriptions: {
        Row: {
          contraindications: string[] | null
          created_at: string
          doctor_id: string
          dosage: string
          duration: string | null
          end_date: string | null
          frequency: string
          id: string
          instructions: string | null
          interaction_warnings: string[] | null
          medical_record_id: string | null
          medication_name: string
          patient_id: string
          prescribed_date: string | null
          quantity: number | null
          refills: number | null
          start_date: string | null
          status: Database["public"]["Enums"]["prescription_status"] | null
          updated_at: string
        }
        Insert: {
          contraindications?: string[] | null
          created_at?: string
          doctor_id: string
          dosage: string
          duration?: string | null
          end_date?: string | null
          frequency: string
          id?: string
          instructions?: string | null
          interaction_warnings?: string[] | null
          medical_record_id?: string | null
          medication_name: string
          patient_id: string
          prescribed_date?: string | null
          quantity?: number | null
          refills?: number | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["prescription_status"] | null
          updated_at?: string
        }
        Update: {
          contraindications?: string[] | null
          created_at?: string
          doctor_id?: string
          dosage?: string
          duration?: string | null
          end_date?: string | null
          frequency?: string
          id?: string
          instructions?: string | null
          interaction_warnings?: string[] | null
          medical_record_id?: string | null
          medication_name?: string
          patient_id?: string
          prescribed_date?: string | null
          quantity?: number | null
          refills?: number | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["prescription_status"] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_prescriptions_doctor_id"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fk_prescriptions_medical_record_id"
            columns: ["medical_record_id"]
            isOneToOne: false
            referencedRelation: "medical_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_prescriptions_patient_id"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescriptions_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "prescriptions_medical_record_id_fkey"
            columns: ["medical_record_id"]
            isOneToOne: false
            referencedRelation: "medical_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescriptions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          email_confirmed_at: string | null
          full_name: string | null
          hospital_name: string | null
          id: string
          is_active: boolean | null
          lab_name: string | null
          license_number: string | null
          medical_role: Database["public"]["Enums"]["user_role"] | null
          medical_store_api_key: string | null
          medical_store_api_url: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          specialization: string | null
          updated_at: string
          user_id: string
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email_confirmed_at?: string | null
          full_name?: string | null
          hospital_name?: string | null
          id?: string
          is_active?: boolean | null
          lab_name?: string | null
          license_number?: string | null
          medical_role?: Database["public"]["Enums"]["user_role"] | null
          medical_store_api_key?: string | null
          medical_store_api_url?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          specialization?: string | null
          updated_at?: string
          user_id: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email_confirmed_at?: string | null
          full_name?: string | null
          hospital_name?: string | null
          id?: string
          is_active?: boolean | null
          lab_name?: string | null
          license_number?: string | null
          medical_role?: Database["public"]["Enums"]["user_role"] | null
          medical_store_api_key?: string | null
          medical_store_api_url?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          specialization?: string | null
          updated_at?: string
          user_id?: string
          username?: string | null
        }
        Relationships: []
      }
      subscription_plans: {
        Row: {
          amount: number
          created_at: string
          duration_months: number
          features: Json | null
          id: string
          is_active: boolean | null
          overage_rate: number | null
          patient_limit: number | null
          plan_name: string
          plan_type: string
          role: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          duration_months: number
          features?: Json | null
          id?: string
          is_active?: boolean | null
          overage_rate?: number | null
          patient_limit?: number | null
          plan_name: string
          plan_type: string
          role?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          duration_months?: number
          features?: Json | null
          id?: string
          is_active?: boolean | null
          overage_rate?: number | null
          patient_limit?: number | null
          plan_name?: string
          plan_type?: string
          role?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          amount: number
          created_at: string
          email: string
          id: string
          next_billing_date: string | null
          plan_type: string
          razorpay_customer_id: string | null
          razorpay_subscription_id: string | null
          status: string
          subscription_end_date: string | null
          subscription_start_date: string | null
          trial_end_date: string
          trial_start_date: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          email: string
          id?: string
          next_billing_date?: string | null
          plan_type: string
          razorpay_customer_id?: string | null
          razorpay_subscription_id?: string | null
          status?: string
          subscription_end_date?: string | null
          subscription_start_date?: string | null
          trial_end_date?: string
          trial_start_date?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          email?: string
          id?: string
          next_billing_date?: string | null
          plan_type?: string
          razorpay_customer_id?: string | null
          razorpay_subscription_id?: string | null
          status?: string
          subscription_end_date?: string | null
          subscription_start_date?: string | null
          trial_end_date?: string
          trial_start_date?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          accent_color: string | null
          background_color: string | null
          button_color: string | null
          card_color: string | null
          created_at: string
          font_family: string | null
          font_size: string | null
          header_color: string | null
          id: string
          primary_color: string | null
          secondary_color: string | null
          sidebar_collapsed: boolean | null
          sidebar_color: string | null
          sidebar_position: string | null
          specialty: string | null
          specialty_template: Json | null
          tab_color: string | null
          tab_sequence: Json | null
          text_color: string | null
          theme_mode: string | null
          updated_at: string
          user_id: string
          visible_sections: Json | null
        }
        Insert: {
          accent_color?: string | null
          background_color?: string | null
          button_color?: string | null
          card_color?: string | null
          created_at?: string
          font_family?: string | null
          font_size?: string | null
          header_color?: string | null
          id?: string
          primary_color?: string | null
          secondary_color?: string | null
          sidebar_collapsed?: boolean | null
          sidebar_color?: string | null
          sidebar_position?: string | null
          specialty?: string | null
          specialty_template?: Json | null
          tab_color?: string | null
          tab_sequence?: Json | null
          text_color?: string | null
          theme_mode?: string | null
          updated_at?: string
          user_id: string
          visible_sections?: Json | null
        }
        Update: {
          accent_color?: string | null
          background_color?: string | null
          button_color?: string | null
          card_color?: string | null
          created_at?: string
          font_family?: string | null
          font_size?: string | null
          header_color?: string | null
          id?: string
          primary_color?: string | null
          secondary_color?: string | null
          sidebar_collapsed?: boolean | null
          sidebar_color?: string | null
          sidebar_position?: string | null
          specialty?: string | null
          specialty_template?: Json | null
          tab_color?: string | null
          tab_sequence?: Json | null
          text_color?: string | null
          theme_mode?: string | null
          updated_at?: string
          user_id?: string
          visible_sections?: Json | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_delete_user: {
        Args: { target_user_id: string }
        Returns: undefined
      }
      ensure_admin_role: { Args: never; Returns: undefined }
      get_admin_analytics: {
        Args: {
          p_date?: string
          p_end_date?: string
          p_month?: number
          p_start_date?: string
          p_user_id?: string
          p_year?: number
        }
        Returns: Json
      }
      get_all_user_details: {
        Args: never
        Returns: {
          created_at: string
          email: string
          full_name: string
          is_active: boolean
          last_sign_in_at: string
          phone: string
          role: string
          subscription_end_date: string
          subscription_plan: string
          subscription_status: string
          user_id: string
        }[]
      }
      get_appointment_analytics: {
        Args: {
          p_date?: string
          p_end_date?: string
          p_month?: number
          p_start_date?: string
          p_user_id?: string
          p_year?: number
        }
        Returns: Json
      }
      get_available_lab_technicians: {
        Args: { lab_name_param: string }
        Returns: {
          full_name: string
          lab_name: string
          technician_id: string
        }[]
      }
      get_current_user_role: { Args: never; Returns: string }
      get_daily_user_analytics: {
        Args: { p_end_date?: string; p_start_date?: string; p_user_id?: string }
        Returns: {
          analytics_date: string
          appointments_created: number
          patients_added: number
          subscription_plan: string
          subscription_status: string
          user_email: string
          user_id: string
          user_name: string
          user_role: string
        }[]
      }
      get_patient_analytics: {
        Args: {
          p_date?: string
          p_end_date?: string
          p_month?: number
          p_start_date?: string
          p_user_id?: string
          p_year?: number
        }
        Returns: Json
      }
      get_user_directory: {
        Args: { _only_active?: boolean; _role?: string }
        Returns: {
          full_name: string
          is_active: boolean
          lab_name: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
          username: string
        }[]
      }
      get_user_roles: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"][]
      }
      get_user_summary_analytics: {
        Args: { p_end_date?: string; p_start_date?: string; p_user_id?: string }
        Returns: {
          subscription_plan: string
          subscription_status: string
          total_appointments: number
          total_patients: number
          user_email: string
          user_id: string
          user_name: string
          user_role: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      lab_tech_can_view_patient: {
        Args: { p_patient_id: string }
        Returns: boolean
      }
      manage_user_subscription: {
        Args: { new_status: string; target_user_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "doctor" | "lab_technician" | "nurse" | "receptionist"
      appointment_status:
        | "scheduled"
        | "confirmed"
        | "in_progress"
        | "completed"
        | "cancelled"
        | "no_show"
      document_type:
        | "lab_result"
        | "prescription"
        | "medical_image"
        | "report"
        | "consent_form"
        | "insurance"
      prescription_status: "active" | "completed" | "discontinued" | "expired"
      user_role:
        | "doctor"
        | "nurse"
        | "admin"
        | "receptionist"
        | "lab_technician"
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
    Enums: {
      app_role: ["admin", "doctor", "lab_technician", "nurse", "receptionist"],
      appointment_status: [
        "scheduled",
        "confirmed",
        "in_progress",
        "completed",
        "cancelled",
        "no_show",
      ],
      document_type: [
        "lab_result",
        "prescription",
        "medical_image",
        "report",
        "consent_form",
        "insurance",
      ],
      prescription_status: ["active", "completed", "discontinued", "expired"],
      user_role: ["doctor", "nurse", "admin", "receptionist", "lab_technician"],
    },
  },
} as const
