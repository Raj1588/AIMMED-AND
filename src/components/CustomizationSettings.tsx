import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Palette, 
  Layout, 
  Stethoscope, 
  RotateCcw, 
  Save,
  Eye,
  GripVertical,
  Sun,
  Moon,
  Monitor,
  Type
} from "lucide-react";
import { 
  useUserPreferences, 
  SPECIALTY_TEMPLATES, 
  DEFAULT_THEME, 
  DEFAULT_TAB_SEQUENCE,
  ThemeSettings 
} from "@/hooks/useUserPreferences";
import { useToast } from "@/hooks/use-toast";

interface CustomizationSettingsProps {
  userProfile: any;
}

// Pre-defined color themes
const COLOR_PRESETS = {
  default: {
    name: "Default (AIMMED)",
    primary: "210 100% 56%",
    secondary: "146 84% 47%",
    accent: "262 83% 68%",
    background: "165 20% 96%",
  },
  ocean: {
    name: "Ocean Blue",
    primary: "200 98% 39%",
    secondary: "180 70% 45%",
    accent: "220 90% 60%",
    background: "200 20% 96%",
  },
  forest: {
    name: "Forest Green",
    primary: "142 76% 36%",
    secondary: "120 60% 45%",
    accent: "160 84% 39%",
    background: "140 20% 96%",
  },
  sunset: {
    name: "Sunset Orange",
    primary: "25 95% 53%",
    secondary: "45 93% 58%",
    accent: "350 89% 60%",
    background: "30 20% 96%",
  },
  purple: {
    name: "Royal Purple",
    primary: "270 70% 55%",
    secondary: "290 60% 50%",
    accent: "250 80% 65%",
    background: "270 20% 96%",
  },
  minimal: {
    name: "Minimal Gray",
    primary: "220 13% 45%",
    secondary: "200 15% 55%",
    accent: "220 20% 40%",
    background: "0 0% 97%",
  },
};

export const CustomizationSettings = ({ userProfile }: CustomizationSettingsProps) => {
  const { preferences, isLoading, updatePreferences, applyTheme, resetToDefault } = 
    useUserPreferences(userProfile?.user_id);
  const { toast } = useToast();

  const [localTheme, setLocalTheme] = useState<ThemeSettings>({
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
  });

  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('general');
  const [tabSequence, setTabSequence] = useState<string[]>(DEFAULT_TAB_SEQUENCE);
  const [visibleSections, setVisibleSections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (preferences) {
      setLocalTheme({
        theme_mode: (preferences.theme_mode as 'light' | 'dark' | 'system') || 'light',
        primary_color: preferences.primary_color || DEFAULT_THEME.primary_color,
        secondary_color: preferences.secondary_color || DEFAULT_THEME.secondary_color,
        accent_color: preferences.accent_color || DEFAULT_THEME.accent_color,
        background_color: preferences.background_color || DEFAULT_THEME.background_color,
        text_color: preferences.text_color || DEFAULT_THEME.text_color,
        sidebar_color: preferences.sidebar_color || DEFAULT_THEME.sidebar_color,
        header_color: preferences.header_color || DEFAULT_THEME.header_color,
        card_color: preferences.card_color || DEFAULT_THEME.card_color,
        button_color: preferences.button_color || DEFAULT_THEME.button_color,
        tab_color: preferences.tab_color || DEFAULT_THEME.tab_color,
      });
      setSelectedSpecialty(preferences.specialty || 'general');
      setTabSequence(preferences.tab_sequence || DEFAULT_TAB_SEQUENCE);
      setVisibleSections(preferences.visible_sections || 
        DEFAULT_TAB_SEQUENCE.reduce((acc, tab) => ({ ...acc, [tab]: true }), {}));
    }
  }, [preferences]);

  const handlePresetSelect = (presetKey: string) => {
    const preset = COLOR_PRESETS[presetKey as keyof typeof COLOR_PRESETS];
    if (preset) {
      const newTheme = {
        ...localTheme,
        primary_color: preset.primary,
        secondary_color: preset.secondary,
        accent_color: preset.accent,
        background_color: preset.background,
      };
      setLocalTheme(newTheme);
      applyTheme(newTheme);
    }
  };

  const handleThemeModeChange = (mode: 'light' | 'dark' | 'system') => {
    const newTheme = { ...localTheme, theme_mode: mode };
    setLocalTheme(newTheme);
    applyTheme(newTheme);
  };

  const handleColorChange = (key: keyof ThemeSettings, value: string) => {
    const newTheme = { ...localTheme, [key]: value };
    setLocalTheme(newTheme);
  };

  const handlePreviewTheme = () => {
    applyTheme(localTheme);
    toast({ title: "Theme preview applied" });
  };

  const handleSaveTheme = async () => {
    await updatePreferences({
      theme_mode: localTheme.theme_mode,
      primary_color: localTheme.primary_color,
      secondary_color: localTheme.secondary_color,
      accent_color: localTheme.accent_color,
      background_color: localTheme.background_color,
      text_color: localTheme.text_color,
      sidebar_color: localTheme.sidebar_color,
      header_color: localTheme.header_color,
      card_color: localTheme.card_color,
      button_color: localTheme.button_color,
      tab_color: localTheme.tab_color,
    });
    applyTheme(localTheme);
  };

  const handleSpecialtyChange = async (specialty: string) => {
    setSelectedSpecialty(specialty);
    const template = SPECIALTY_TEMPLATES[specialty];
    await updatePreferences({
      specialty,
      specialty_template: template as any,
    });
  };

  const handleSectionVisibilityChange = (section: string, visible: boolean) => {
    const newVisibility = { ...visibleSections, [section]: visible };
    setVisibleSections(newVisibility);
  };

  const handleSaveLayout = async () => {
    await updatePreferences({
      tab_sequence: tabSequence as any,
      visible_sections: visibleSections as any,
    });
  };

  const handleResetAll = async () => {
    await resetToDefault();
    setLocalTheme({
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
    });
    setSelectedSpecialty('general');
    setTabSequence(DEFAULT_TAB_SEQUENCE);
    setVisibleSections(DEFAULT_TAB_SEQUENCE.reduce((acc, tab) => ({ ...acc, [tab]: true }), {}));
  };

  const TAB_LABELS: Record<string, string> = {
    'dashboard': 'Dashboard',
    'appointments': 'Appointments',
    'patients-opd': 'OPD Patients',
    'patients-ipd': 'IPD Patients',
    'prescriptions': 'Prescriptions',
    'medical-records': 'Medical Records',
    'lab-results': 'Lab Results',
    'documents': 'Documents',
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Customization Settings</h2>
          <p className="text-muted-foreground">Personalize your dashboard appearance and workflow</p>
        </div>
        <Button variant="outline" onClick={handleResetAll}>
          <RotateCcw className="h-4 w-4 mr-2" />
          Reset to Default
        </Button>
      </div>

      <Tabs defaultValue="theme" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="theme" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            <span className="hidden sm:inline">Theme</span>
          </TabsTrigger>
          <TabsTrigger value="specialty" className="flex items-center gap-2">
            <Stethoscope className="h-4 w-4" />
            <span className="hidden sm:inline">Specialty</span>
          </TabsTrigger>
          <TabsTrigger value="layout" className="flex items-center gap-2">
            <Layout className="h-4 w-4" />
            <span className="hidden sm:inline">Layout</span>
          </TabsTrigger>
        </TabsList>

        {/* Theme Customization Tab */}
        <TabsContent value="theme" className="space-y-6">
          {/* Theme Mode */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Theme Mode</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 flex-wrap">
                <Button
                  variant={localTheme.theme_mode === 'light' ? 'default' : 'outline'}
                  onClick={() => handleThemeModeChange('light')}
                  className="flex-1 min-w-[100px]"
                >
                  <Sun className="h-4 w-4 mr-2" />
                  Light
                </Button>
                <Button
                  variant={localTheme.theme_mode === 'dark' ? 'default' : 'outline'}
                  onClick={() => handleThemeModeChange('dark')}
                  className="flex-1 min-w-[100px]"
                >
                  <Moon className="h-4 w-4 mr-2" />
                  Dark
                </Button>
                <Button
                  variant={localTheme.theme_mode === 'system' ? 'default' : 'outline'}
                  onClick={() => handleThemeModeChange('system')}
                  className="flex-1 min-w-[100px]"
                >
                  <Monitor className="h-4 w-4 mr-2" />
                  System
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Color Presets */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Color Presets</CardTitle>
              <CardDescription>Choose a pre-defined color scheme</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.entries(COLOR_PRESETS).map(([key, preset]) => (
                  <Button
                    key={key}
                    variant="outline"
                    className="h-auto p-3 flex flex-col items-start gap-2"
                    onClick={() => handlePresetSelect(key)}
                  >
                    <div className="flex gap-1">
                      <div 
                        className="w-4 h-4 rounded-full" 
                        style={{ backgroundColor: `hsl(${preset.primary})` }}
                      />
                      <div 
                        className="w-4 h-4 rounded-full" 
                        style={{ backgroundColor: `hsl(${preset.secondary})` }}
                      />
                      <div 
                        className="w-4 h-4 rounded-full" 
                        style={{ backgroundColor: `hsl(${preset.accent})` }}
                      />
                    </div>
                    <span className="text-xs font-medium">{preset.name}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Custom Colors */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Custom Colors</CardTitle>
              <CardDescription>Fine-tune individual color values (HSL format)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: 'primary_color', label: 'Primary Color', description: 'Buttons, links' },
                  { key: 'secondary_color', label: 'Secondary Color', description: 'Accents' },
                  { key: 'accent_color', label: 'Accent Color', description: 'Highlights' },
                  { key: 'background_color', label: 'Background', description: 'Page background' },
                  { key: 'text_color', label: 'Text Color', description: 'Main text' },
                  { key: 'sidebar_color', label: 'Sidebar', description: 'Sidebar background' },
                  { key: 'header_color', label: 'Header', description: 'Header background' },
                  { key: 'card_color', label: 'Cards', description: 'Card background' },
                  { key: 'button_color', label: 'Buttons', description: 'Button colors' },
                  { key: 'tab_color', label: 'Tabs', description: 'Tab backgrounds' },
                ].map(({ key, label, description }) => (
                  <div key={key} className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-6 h-6 rounded border"
                        style={{ backgroundColor: `hsl(${localTheme[key as keyof ThemeSettings]})` }}
                      />
                      <Label className="text-sm">{label}</Label>
                    </div>
                    <Input
                      placeholder="210 100% 56%"
                      value={localTheme[key as keyof ThemeSettings] as string}
                      onChange={(e) => handleColorChange(key as keyof ThemeSettings, e.target.value)}
                      className="text-xs"
                    />
                    <p className="text-xs text-muted-foreground">{description}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 mt-6">
                <Button variant="outline" onClick={handlePreviewTheme}>
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
                <Button onClick={handleSaveTheme}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Theme
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Specialty Tab */}
        <TabsContent value="specialty" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Medical Specialty</CardTitle>
              <CardDescription>Select your specialty to get customized form fields</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select value={selectedSpecialty} onValueChange={handleSpecialtyChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select specialty" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SPECIALTY_TEMPLATES).map(([key, template]) => (
                    <SelectItem key={key} value={key}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedSpecialty && SPECIALTY_TEMPLATES[selectedSpecialty] && (
                <div className="mt-4">
                  <h4 className="font-medium mb-2">Custom Fields for {SPECIALTY_TEMPLATES[selectedSpecialty].name}</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {SPECIALTY_TEMPLATES[selectedSpecialty].fields.map((field) => (
                      <div key={field.id} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                        <Badge variant="outline" className="text-xs">
                          {field.section}
                        </Badge>
                        <span className="text-sm">{field.label}</span>
                        <Badge variant="secondary" className="text-xs ml-auto">
                          {field.type}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Layout Tab */}
        <TabsContent value="layout" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Section Visibility</CardTitle>
              <CardDescription>Show or hide sections in the sidebar</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {DEFAULT_TAB_SEQUENCE.map((section) => (
                  <div key={section} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                      <span>{TAB_LABELS[section] || section}</span>
                    </div>
                    <Switch
                      checked={visibleSections[section] !== false}
                      onCheckedChange={(checked) => handleSectionVisibilityChange(section, checked)}
                    />
                  </div>
                ))}
              </div>

              <Button onClick={handleSaveLayout} className="mt-4">
                <Save className="h-4 w-4 mr-2" />
                Save Layout
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Type className="h-4 w-4" />
                Typography
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Font Family</Label>
                <Select 
                  value={preferences?.font_family || 'Inter'}
                  onValueChange={(value) => updatePreferences({ font_family: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Inter">Inter</SelectItem>
                    <SelectItem value="Roboto">Roboto</SelectItem>
                    <SelectItem value="Open Sans">Open Sans</SelectItem>
                    <SelectItem value="Poppins">Poppins</SelectItem>
                    <SelectItem value="system-ui">System Default</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Font Size</Label>
                <Select 
                  value={preferences?.font_size || 'medium'}
                  onValueChange={(value) => updatePreferences({ font_size: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
