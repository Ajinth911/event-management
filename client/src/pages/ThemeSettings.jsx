import './ThemeSettings.css';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import AdminLayout from '../components/admin/AdminLayout';
import ThemeEditor from '../components/admin/ThemeEditor';
import Loader from '../components/common/Loader';
import { adminApi } from '../services/api';
import { useTheme, DEFAULT_THEME } from '../context/ThemeContext';

const THEME_KEYS = [
  'primaryColor',
  'secondaryColor',
  'buttonStyle',
  'buttonColor',
  'buttonGradientStart',
  'buttonGradientEnd',
  'buttonGradientAngle',
  'buttonTextColor',
  'buttonRadius',
  'bgType',
  'bgColor',
  'bgGradientStart',
  'bgGradientEnd',
  'bgGradientAngle',
  'bgImageUrl',
  'bgImageOverlay',
  'bgImageOverlayOpacity',
  'bgImageFixed',
  'surfaceColor',
  'heroBgType',
  'heroBgColor',
  'heroBgGradientStart',
  'heroBgGradientEnd',
  'heroBgGradientAngle',
  'heroBgImageUrl',
  'heroBgOverlayOpacity',
  'textColor',
  'textSecondaryColor',
  'textMutedColor',
  'fontFamily',
  'headingFontFamily',
  'fontScale',
  'defaultMode',
  'logoUrl',
  'faviconUrl',
];

export default function ThemeSettings() {
  const { applyThemeTokens } = useTheme();
  const [values, setValues] = useState(DEFAULT_THEME);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await adminApi.getSettings();
        if (data?.data) {
          setValues({ ...DEFAULT_THEME, ...data.data });
        }
      } catch {
        toast.error('Failed to load theme settings.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleChange = (next) => {
    setValues(next);
    // Real-time CSS variable preview across the app
    applyThemeTokens(next, next.defaultMode);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {};
      THEME_KEYS.forEach((k) => {
        if (values[k] !== undefined) payload[k] = values[k];
      });
      const { data } = await adminApi.updateSettings(payload);
      applyThemeTokens(data.data, data.data.defaultMode);
      toast.success('Theme & visual settings saved!');
    } catch {
      toast.error('Could not save theme settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setValues(DEFAULT_THEME);
    applyThemeTokens(DEFAULT_THEME, 'light');
    toast('Theme reset to defaults. Click "Save & Apply Theme" to persist.');
  };

  return (
    <AdminLayout breadcrumb="Dashboard / Theme" title="Theme & Appearance Studio">
      <Helmet>
        <title>Theme Settings — EventVibe Hub</title>
      </Helmet>

      <div className="ev-theme-page">
        {loading ? (
          <Loader label="Loading theme studio..." />
        ) : (
          <ThemeEditor
            values={values}
            onChange={handleChange}
            onSave={handleSave}
            onReset={handleReset}
            saving={saving}
          />
        )}
      </div>
    </AdminLayout>
  );
}
