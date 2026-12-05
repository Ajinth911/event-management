import './Settings.css';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import AdminLayout from '../components/admin/AdminLayout';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import ImageUploader from '../components/admin/ImageUploader';
import { adminApi } from '../services/api';
import { useTheme } from '../context/ThemeContext';

export default function Settings() {
  const { refreshTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    siteName: 'EventVibe Hub',
    brandTagline: '',
    contactEmail: '',
    contactPhone: '',
    socialLinks: { instagram: '', twitter: '', linkedin: '' },
    seo: { title: '', description: '', ogImage: '' },
    smtp: { host: '', port: 587, user: '', pass: '', from: '', secure: false },
  });

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await adminApi.getSettings();
        if (data?.data) {
          setForm((prev) => ({
            ...prev,
            ...data.data,
            socialLinks: { ...prev.socialLinks, ...(data.data.socialLinks || {}) },
            seo: { ...prev.seo, ...(data.data.seo || {}) },
            smtp: { ...prev.smtp, ...(data.data.smtp || {}) },
          }));
        }
      } catch {
        toast.error('Failed to load settings.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updateSettings({
        siteName: form.siteName,
        brandTagline: form.brandTagline,
        contactEmail: form.contactEmail,
        contactPhone: form.contactPhone,
        socialLinks: form.socialLinks,
        seo: form.seo,
        smtp: form.smtp,
      });
      await refreshTheme();
      toast.success('Site settings updated!');
    } catch {
      toast.error('Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout breadcrumb="Dashboard / Settings" title="Site & Email Settings">
      <Helmet>
        <title>Settings — EventVibe Hub</title>
      </Helmet>

      {loading ? (
        <Loader label="Loading settings..." />
      ) : (
        <form className="ev-settings-form" onSubmit={handleSubmit}>
          <section className="ev-settings-card">
            <h2>General &amp; Contact Information</h2>
            <div className="ev-settings-grid">
              <Input
                label="Site Name"
                value={form.siteName}
                onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              />
              <Input
                label="Contact Email"
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              />
              <Input
                label="Contact Phone"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              />
              <Input
                label="Footer Tagline"
                value={form.brandTagline}
                onChange={(e) => setForm({ ...form, brandTagline: e.target.value })}
              />
            </div>

            <h3>Social Links</h3>
            <div className="ev-settings-grid ev-settings-grid--3">
              <Input
                label="Instagram URL"
                value={form.socialLinks.instagram}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, instagram: e.target.value },
                  })
                }
              />
              <Input
                label="Twitter / X URL"
                value={form.socialLinks.twitter}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, twitter: e.target.value },
                  })
                }
              />
              <Input
                label="LinkedIn URL"
                value={form.socialLinks.linkedin}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, linkedin: e.target.value },
                  })
                }
              />
            </div>
          </section>

          <section className="ev-settings-card">
            <h2>SEO &amp; OpenGraph</h2>
            <div className="ev-settings-grid">
              <Input
                label="SEO Page Title"
                value={form.seo.title}
                onChange={(e) =>
                  setForm({ ...form, seo: { ...form.seo, title: e.target.value } })
                }
              />
              <Input
                label="Meta Description"
                type="textarea"
                rows={3}
                value={form.seo.description}
                onChange={(e) =>
                  setForm({ ...form, seo: { ...form.seo, description: e.target.value } })
                }
              />
            </div>
            <ImageUploader
              label="OpenGraph Social Share Image"
              value={form.seo.ogImage}
              onChange={(url) => setForm({ ...form, seo: { ...form.seo, ogImage: url } })}
            />
          </section>

          <section className="ev-settings-card">
            <h2>SMTP Email Configuration</h2>
            <p className="ev-settings-hint">
              Used for automatic QR e-ticket confirmation emails and admin resends.
            </p>
            <div className="ev-settings-grid">
              <Input
                label="SMTP Host"
                placeholder="smtp.gmail.com"
                value={form.smtp.host}
                onChange={(e) =>
                  setForm({ ...form, smtp: { ...form.smtp, host: e.target.value } })
                }
              />
              <Input
                label="SMTP Port"
                type="number"
                value={form.smtp.port}
                onChange={(e) =>
                  setForm({ ...form, smtp: { ...form.smtp, port: Number(e.target.value) } })
                }
              />
              <Input
                label="SMTP Username"
                value={form.smtp.user}
                onChange={(e) =>
                  setForm({ ...form, smtp: { ...form.smtp, user: e.target.value } })
                }
              />
              <Input
                label="SMTP Password / App Password"
                type="password"
                value={form.smtp.pass}
                onChange={(e) =>
                  setForm({ ...form, smtp: { ...form.smtp, pass: e.target.value } })
                }
              />
              <Input
                label="Sender From Address"
                placeholder='EventVibe Hub <no-reply@vibe2026.in>'
                value={form.smtp.from}
                onChange={(e) =>
                  setForm({ ...form, smtp: { ...form.smtp, from: e.target.value } })
                }
              />
            </div>
          </section>

          <div className="ev-settings-footer">
            <Button type="submit" variant="gradient" size="lg" loading={saving}>
              Save All Settings
            </Button>
          </div>
        </form>
      )}
    </AdminLayout>
  );
}

