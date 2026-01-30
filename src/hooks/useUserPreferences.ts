import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface SpecialtyTemplate {
  name: string;
  fields: {
    id: string;
    label: string;
    type: 'text' | 'textarea' | 'select' | 'checkbox' | 'number' | 'date';
    required?: boolean;
    options?: string[];
    section?: string;
  }[];
}

export interface ThemeSettings {
  theme_mode: 'light' | 'dark' | 'system';
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  background_color: string;
  text_color: string;
  sidebar_color: string;
  header_color: string;
  card_color: string;
  button_color: string;
  tab_color: string;
}

export interface LayoutSettings {
  sidebar_position: 'left' | 'right';
  sidebar_collapsed: boolean;
  tab_sequence: string[];
  visible_sections: Record<string, boolean>;
  font_family: string;
  font_size: 'small' | 'medium' | 'large';
}

export interface UserPreferences {
  id: string;
  user_id: string;
  specialty: string | null;
  specialty_template: SpecialtyTemplate | null;
  theme_mode: string;
  primary_color: string | null;
  secondary_color: string | null;
  accent_color: string | null;
  background_color: string | null;
  text_color: string | null;
  sidebar_color: string | null;
  header_color: string | null;
  card_color: string | null;
  button_color: string | null;
  tab_color: string | null;
  sidebar_position: string;
  sidebar_collapsed: boolean;
  tab_sequence: string[] | null;
  visible_sections: Record<string, boolean> | null;
  font_family: string;
  font_size: string;
}

// Pre-built specialty templates
export const SPECIALTY_TEMPLATES: Record<string, SpecialtyTemplate> = {
  cardiology: {
    name: 'Cardiology',
    fields: [
      { id: 'chest_pain', label: 'Chest Pain', type: 'select', options: ['None', 'Mild', 'Moderate', 'Severe'], section: 'symptoms' },
      { id: 'palpitations', label: 'Palpitations', type: 'checkbox', section: 'symptoms' },
      { id: 'dyspnea', label: 'Dyspnea', type: 'select', options: ['None', 'On exertion', 'At rest', 'Paroxysmal nocturnal'], section: 'symptoms' },
      { id: 'ecg_findings', label: 'ECG Findings', type: 'textarea', section: 'investigations' },
      { id: 'echo_ef', label: 'Echo EF%', type: 'number', section: 'investigations' },
      { id: 'lipid_profile', label: 'Lipid Profile', type: 'textarea', section: 'investigations' },
    ],
  },
  pediatrics: {
    name: 'Pediatrics',
    fields: [
      { id: 'birth_weight', label: 'Birth Weight (kg)', type: 'number', section: 'history' },
      { id: 'gestational_age', label: 'Gestational Age (weeks)', type: 'number', section: 'history' },
      { id: 'vaccination_status', label: 'Vaccination Status', type: 'select', options: ['Up to date', 'Partial', 'None'], section: 'history' },
      { id: 'developmental_milestones', label: 'Developmental Milestones', type: 'textarea', section: 'assessment' },
      { id: 'feeding_history', label: 'Feeding History', type: 'textarea', section: 'history' },
      { id: 'growth_chart', label: 'Growth Chart Notes', type: 'textarea', section: 'assessment' },
    ],
  },
  orthopedics: {
    name: 'Orthopedics',
    fields: [
      { id: 'injury_mechanism', label: 'Mechanism of Injury', type: 'textarea', section: 'history' },
      { id: 'pain_location', label: 'Pain Location', type: 'text', section: 'symptoms' },
      { id: 'range_of_motion', label: 'Range of Motion', type: 'textarea', section: 'examination' },
      { id: 'xray_findings', label: 'X-Ray Findings', type: 'textarea', section: 'investigations' },
      { id: 'mri_findings', label: 'MRI Findings', type: 'textarea', section: 'investigations' },
      { id: 'surgical_plan', label: 'Surgical Plan', type: 'textarea', section: 'treatment' },
    ],
  },
  dermatology: {
    name: 'Dermatology',
    fields: [
      { id: 'lesion_type', label: 'Lesion Type', type: 'select', options: ['Macule', 'Papule', 'Vesicle', 'Pustule', 'Nodule', 'Plaque'], section: 'examination' },
      { id: 'lesion_distribution', label: 'Distribution', type: 'text', section: 'examination' },
      { id: 'itching', label: 'Itching', type: 'select', options: ['None', 'Mild', 'Moderate', 'Severe'], section: 'symptoms' },
      { id: 'skin_biopsy', label: 'Skin Biopsy Results', type: 'textarea', section: 'investigations' },
      { id: 'phototherapy_plan', label: 'Phototherapy Plan', type: 'textarea', section: 'treatment' },
    ],
  },
  ophthalmology: {
    name: 'Ophthalmology',
    fields: [
      { id: 'visual_acuity_od', label: 'Visual Acuity OD', type: 'text', section: 'examination' },
      { id: 'visual_acuity_os', label: 'Visual Acuity OS', type: 'text', section: 'examination' },
      { id: 'iop_od', label: 'IOP OD (mmHg)', type: 'number', section: 'examination' },
      { id: 'iop_os', label: 'IOP OS (mmHg)', type: 'number', section: 'examination' },
      { id: 'fundus_findings', label: 'Fundus Findings', type: 'textarea', section: 'examination' },
      { id: 'oct_findings', label: 'OCT Findings', type: 'textarea', section: 'investigations' },
    ],
  },
  general: {
    name: 'General Medicine',
    fields: [
      { id: 'chief_complaint', label: 'Chief Complaint', type: 'textarea', section: 'history' },
      { id: 'history_present_illness', label: 'History of Present Illness', type: 'textarea', section: 'history' },
      { id: 'review_of_systems', label: 'Review of Systems', type: 'textarea', section: 'history' },
      { id: 'physical_exam', label: 'Physical Examination', type: 'textarea', section: 'examination' },
    ],
  },
};

// Default theme values
export const DEFAULT_THEME: ThemeSettings = {
  theme_mode: 'light',
  primary_color: '210 100% 56%',
  secondary_color: '146 84% 47%',
  accent_color: '262 83% 68%',
  background_color: '165 20% 96%',
  text_color: '215 25% 27%',
  sidebar_color: '0 0% 98%',
  header_color: '0 0% 100%',
  card_color: '0 0% 100%',
  button_color: '210 100% 56%',
  tab_color: '210 40% 96%',
};

// Default tab sequence
export const DEFAULT_TAB_SEQUENCE = [
  'dashboard',
  'appointments',
  'patients-opd',
  'patients-ipd',
  'prescriptions',
  'medical-records',
  'lab-results',
  'documents',
];

export const useUserPreferences = (userId: string | null) => {
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchPreferences = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        // Parse JSONB fields safely
        const parsedData: UserPreferences = {
          ...data,
          specialty_template: data.specialty_template as unknown as SpecialtyTemplate | null,
          tab_sequence: data.tab_sequence as unknown as string[] | null,
          visible_sections: data.visible_sections as unknown as Record<string, boolean> | null,
        };
        setPreferences(parsedData);
      } else {
        // Create default preferences
        const defaultPrefs = {
          user_id: userId,
          specialty: 'general',
          specialty_template: SPECIALTY_TEMPLATES.general as any,
          theme_mode: 'light',
          primary_color: DEFAULT_THEME.primary_color,
          secondary_color: DEFAULT_THEME.secondary_color,
          accent_color: DEFAULT_THEME.accent_color,
          background_color: DEFAULT_THEME.background_color,
          text_color: DEFAULT_THEME.text_color,
          sidebar_color: DEFAULT_THEME.sidebar_color,
          header_color: DEFAULT_THEME.header_color,
          card_color: DEFAULT_THEME.card_color,
          button_color: DEFAULT_THEME.button_color,
          tab_color: DEFAULT_THEME.tab_color,
          sidebar_position: 'left',
          sidebar_collapsed: false,
          tab_sequence: DEFAULT_TAB_SEQUENCE as any,
          visible_sections: DEFAULT_TAB_SEQUENCE.reduce((acc, tab) => ({ ...acc, [tab]: true }), {}) as any,
          font_family: 'Inter',
          font_size: 'medium',
        };

        const { data: newData, error: insertError } = await supabase
          .from('user_preferences')
          .insert([defaultPrefs])
          .select()
          .single();

        if (insertError) throw insertError;
        
        const parsedNewData: UserPreferences = {
          ...newData,
          specialty_template: newData.specialty_template as unknown as SpecialtyTemplate | null,
          tab_sequence: newData.tab_sequence as unknown as string[] | null,
          visible_sections: newData.visible_sections as unknown as Record<string, boolean> | null,
        };
        setPreferences(parsedNewData);
      }
    } catch (error: any) {
      console.error('Error fetching preferences:', error);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchPreferences();
  }, [fetchPreferences]);

  const updatePreferences = async (updates: Partial<UserPreferences>) => {
    if (!preferences?.id) return;

    try {
      const { error } = await supabase
        .from('user_preferences')
        .update(updates as any)
        .eq('id', preferences.id);

      if (error) throw error;

      setPreferences(prev => prev ? { ...prev, ...updates } : null);
      toast({ title: 'Preferences updated' });
    } catch (error: any) {
      console.error('Error updating preferences:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to update preferences',
        description: error.message,
      });
    }
  };

  const applyTheme = useCallback((theme: Partial<ThemeSettings>) => {
    const root = document.documentElement;
    
    if (theme.primary_color) root.style.setProperty('--primary', theme.primary_color);
    if (theme.secondary_color) root.style.setProperty('--secondary', theme.secondary_color);
    if (theme.accent_color) root.style.setProperty('--accent', theme.accent_color);
    if (theme.background_color) root.style.setProperty('--background', theme.background_color);
    if (theme.text_color) root.style.setProperty('--foreground', theme.text_color);
    if (theme.sidebar_color) root.style.setProperty('--sidebar-background', theme.sidebar_color);
    if (theme.card_color) root.style.setProperty('--card', theme.card_color);
    
    // Apply theme mode
    if (theme.theme_mode === 'dark') {
      root.classList.add('dark');
    } else if (theme.theme_mode === 'light') {
      root.classList.remove('dark');
    }
  }, []);

  const resetToDefault = async () => {
    await updatePreferences({
      specialty: 'general',
      specialty_template: SPECIALTY_TEMPLATES.general as any,
      theme_mode: 'light',
      primary_color: DEFAULT_THEME.primary_color,
      secondary_color: DEFAULT_THEME.secondary_color,
      accent_color: DEFAULT_THEME.accent_color,
      background_color: DEFAULT_THEME.background_color,
      text_color: DEFAULT_THEME.text_color,
      sidebar_color: DEFAULT_THEME.sidebar_color,
      header_color: DEFAULT_THEME.header_color,
      card_color: DEFAULT_THEME.card_color,
      button_color: DEFAULT_THEME.button_color,
      tab_color: DEFAULT_THEME.tab_color,
      sidebar_position: 'left',
      sidebar_collapsed: false,
      tab_sequence: DEFAULT_TAB_SEQUENCE as any,
      visible_sections: DEFAULT_TAB_SEQUENCE.reduce((acc, tab) => ({ ...acc, [tab]: true }), {}) as any,
      font_family: 'Inter',
      font_size: 'medium',
    });
    applyTheme(DEFAULT_THEME);
  };

  return {
    preferences,
    isLoading,
    updatePreferences,
    applyTheme,
    resetToDefault,
    refetch: fetchPreferences,
  };
};
