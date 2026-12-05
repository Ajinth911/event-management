import './ThemeEditor.css';
import PropTypes from 'prop-types';
import { Palette, Type, Image as ImageIcon, MousePointerClick, Sparkles } from 'lucide-react';
import Input from '../common/Input';
import Button from '../common/Button';
import ImageUploader from './ImageUploader';
import { buildGradient, hexToRgba } from '../../context/ThemeContext';

const FONT_OPTIONS = [
  { value: "'Plus Jakarta Sans', 'Inter', sans-serif", label: 'Plus Jakarta Sans (Default)' },
  { value: "'Inter', -apple-system, sans-serif", label: 'Inter' },
  { value: "'Space Grotesk', 'Inter', sans-serif", label: 'Space Grotesk' },
  { value: 'Georgia, serif', label: 'Editorial Serif' },
  { value: 'ui-monospace, SFMono-Regular, monospace', label: 'Technical Mono' },
];

const RADIUS_OPTIONS = [
  { value: '0px', label: 'Square (0px)' },
  { value: '6px', label: 'Sharp (6px)' },
  { value: '12px', label: 'Modern Rounded (12px)' },
  { value: '18px', label: 'Soft (18px)' },
  { value: '9999px', label: 'Full Pill (9999px)' },
];

const ANGLE_OPTIONS = [
  { value: '90deg', label: 'Horizontal (Left → Right)' },
  { value: '180deg', label: 'Vertical (Top → Bottom)' },
  { value: '135deg', label: 'Diagonal (↘ 135°)' },
  { value: '45deg', label: 'Diagonal (↗ 45°)' },
  { value: 'radial', label: 'Radial Glow' },
];

const SCALE_OPTIONS = [
  { value: 'compact', label: 'Compact (15px)' },
  { value: 'standard', label: 'Standard (16px)' },
  { value: 'large', label: 'Large (17.5px)' },
];

function ColorField({ id, label, value, onChange }) {
  return (
    <div className="ev-color-field">
      <label htmlFor={id}>{label}</label>
      <div className="ev-color-field__row">
        <input
          id={id}
          type="color"
          value={value || '#7C3AED'}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          type="text"
          value={value || '#7C3AED'}
          onChange={(e) => onChange(e.target.value)}
          className="ev-color-field__hex"
          aria-label={`${label} hex value`}
        />
      </div>
    </div>
  );
}

ColorField.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
};

export default function ThemeEditor({ values, onChange, onSave, onReset, saving = false }) {
  const patch = (key, val) => onChange({ ...values, [key]: val });
  const patchMulti = (obj) => onChange({ ...values, ...obj });

  // Live button preview background
  const previewBtnBg =
    values.buttonStyle === 'solid'
      ? values.buttonColor || '#7C3AED'
      : buildGradient(
          values.buttonGradientStart || '#9333EA',
          values.buttonGradientEnd || '#3B82F6',
          values.buttonGradientAngle || '90deg'
        );

  // Live page background preview
  let previewPageBg = values.bgColor || '#FFFFFF';
  if (values.bgType === 'gradient') {
    previewPageBg = buildGradient(
      values.bgGradientStart || '#FAF8FF',
      values.bgGradientEnd || '#EEF2FF',
      values.bgGradientAngle || '180deg'
    );
  } else if (values.bgType === 'image' && values.bgImageUrl) {
    const ov = hexToRgba(values.bgImageOverlay || '#0F172A', values.bgImageOverlayOpacity ?? 0.45);
    previewPageBg = `linear-gradient(${ov}, ${ov}), url("${values.bgImageUrl}") center / cover no-repeat`;
  }

  return (
    <div className="ev-theme-editor">
      {/* Live Interactive Visual Preview Banner */}
      <section className="ev-theme-live-card" style={{ background: previewPageBg }}>
        <div
          className="ev-theme-live-card__inner"
          style={{
            background: values.surfaceColor || '#FFFFFF',
            fontFamily: values.fontFamily,
          }}
        >
          <span
            className="ev-theme-live-card__eyebrow"
            style={{ color: values.textMutedColor || '#64748B' }}
          >
            LIVE STYLE PREVIEW
          </span>
          <h2
            style={{
              color: values.textColor || '#0F172A',
              fontFamily: values.headingFontFamily || values.fontFamily,
            }}
          >
            The Future of Digital Design 2026
          </h2>
          <p style={{ color: values.textSecondaryColor || '#475569' }}>
            Every background, button fill, text color, font, and image updates live across your
            public event website.
          </p>
          <div className="ev-theme-live-card__btns">
            <span
              className="ev-theme-live-btn"
              style={{
                background: previewBtnBg,
                color: values.buttonTextColor || '#FFFFFF',
                borderRadius: values.buttonRadius || '12px',
              }}
            >
              Secure Your Spot ({values.buttonStyle === 'solid' ? 'Solid Color' : 'Gradient'})
            </span>
            <span
              className="ev-theme-live-pill"
              style={{
                borderColor: values.primaryColor || '#7C3AED',
                color: values.primaryColor || '#7C3AED',
                borderRadius: values.buttonRadius || '12px',
              }}
            >
              Secondary Accent
            </span>
          </div>
        </div>
      </section>

      <div className="ev-theme-editor__grid">
        {/* 1. BUTTON CUSTOMIZATION (Solo Solid vs Gradient) */}
        <section className="ev-theme-editor__card">
          <div className="ev-theme-editor__card-head">
            <MousePointerClick size={17} />
            <div>
              <h3>Button Style &amp; Colors</h3>
              <p>Choose a flat solid color (no gradient) or a custom gradient for all buttons.</p>
            </div>
          </div>

          <div className="ev-seg-control" role="group" aria-label="Button fill mode">
            <button
              type="button"
              className={values.buttonStyle === 'solid' ? 'is-active' : ''}
              onClick={() => patch('buttonStyle', 'solid')}
            >
              Solo Solid Color
            </button>
            <button
              type="button"
              className={values.buttonStyle !== 'solid' ? 'is-active' : ''}
              onClick={() => patch('buttonStyle', 'gradient')}
            >
              Gradient Color
            </button>
          </div>

          {values.buttonStyle === 'solid' ? (
            <ColorField
              id="btn-solid-color"
              label="Button Fill Color (No Gradient)"
              value={values.buttonColor || '#7C3AED'}
              onChange={(val) => patch('buttonColor', val)}
            />
          ) : (
            <div className="ev-theme-editor__stack">
              <div className="ev-theme-editor__two">
                <ColorField
                  id="btn-grad-start"
                  label="Gradient Start"
                  value={values.buttonGradientStart || '#9333EA'}
                  onChange={(val) => patch('buttonGradientStart', val)}
                />
                <ColorField
                  id="btn-grad-end"
                  label="Gradient End"
                  value={values.buttonGradientEnd || '#3B82F6'}
                  onChange={(val) => patch('buttonGradientEnd', val)}
                />
              </div>
              <Input
                label="Gradient Direction"
                type="select"
                value={values.buttonGradientAngle || '90deg'}
                options={ANGLE_OPTIONS}
                onChange={(e) => patch('buttonGradientAngle', e.target.value)}
              />
            </div>
          )}

          <div className="ev-theme-editor__two">
            <ColorField
              id="btn-text-color"
              label="Button Text Color"
              value={values.buttonTextColor || '#FFFFFF'}
              onChange={(val) => patch('buttonTextColor', val)}
            />
            <Input
              label="Button Radius"
              type="select"
              value={values.buttonRadius || '12px'}
              options={RADIUS_OPTIONS}
              onChange={(e) => patch('buttonRadius', e.target.value)}
            />
          </div>
        </section>

        {/* 2. WEBSITE BACKGROUND (Static Color / Gradient / Background Image) */}
        <section className="ev-theme-editor__card">
          <div className="ev-theme-editor__card-head">
            <ImageIcon size={17} />
            <div>
              <h3>Website Background</h3>
              <p>Use a static color, multi-stop gradient, or full-page background image.</p>
            </div>
          </div>

          <div className="ev-seg-control ev-seg-control--3" role="group" aria-label="Page background type">
            <button
              type="button"
              className={values.bgType === 'solid' ? 'is-active' : ''}
              onClick={() => patch('bgType', 'solid')}
            >
              Static Color
            </button>
            <button
              type="button"
              className={values.bgType === 'gradient' ? 'is-active' : ''}
              onClick={() => patch('bgType', 'gradient')}
            >
              Gradient
            </button>
            <button
              type="button"
              className={values.bgType === 'image' ? 'is-active' : ''}
              onClick={() => patch('bgType', 'image')}
            >
              BG Image
            </button>
          </div>

          {values.bgType === 'solid' && (
            <ColorField
              id="page-bg-color"
              label="Page Background Color"
              value={values.bgColor || '#FFFFFF'}
              onChange={(val) => patch('bgColor', val)}
            />
          )}

          {values.bgType === 'gradient' && (
            <div className="ev-theme-editor__stack">
              <div className="ev-theme-editor__two">
                <ColorField
                  id="page-grad-start"
                  label="Gradient Start"
                  value={values.bgGradientStart || '#FAF8FF'}
                  onChange={(val) => patch('bgGradientStart', val)}
                />
                <ColorField
                  id="page-grad-end"
                  label="Gradient End"
                  value={values.bgGradientEnd || '#EEF2FF'}
                  onChange={(val) => patch('bgGradientEnd', val)}
                />
              </div>
              <Input
                label="Gradient Direction"
                type="select"
                value={values.bgGradientAngle || '180deg'}
                options={ANGLE_OPTIONS}
                onChange={(e) => patch('bgGradientAngle', e.target.value)}
              />
            </div>
          )}

          {values.bgType === 'image' && (
            <div className="ev-theme-editor__stack">
              <ImageUploader
                label="Background Image"
                value={values.bgImageUrl || ''}
                onChange={(url) => patch('bgImageUrl', url)}
              />
              <div className="ev-theme-editor__two">
                <ColorField
                  id="page-img-overlay"
                  label="Overlay Tint"
                  value={values.bgImageOverlay || '#0F172A'}
                  onChange={(val) => patch('bgImageOverlay', val)}
                />
                <div className="ev-range-field">
                  <label htmlFor="page-img-opacity">
                    Overlay Opacity ({Math.round((values.bgImageOverlayOpacity ?? 0.45) * 100)}%)
                  </label>
                  <input
                    id="page-img-opacity"
                    type="range"
                    min="0"
                    max="0.9"
                    step="0.05"
                    value={values.bgImageOverlayOpacity ?? 0.45}
                    onChange={(e) => patch('bgImageOverlayOpacity', Number(e.target.value))}
                  />
                </div>
              </div>
              <label className="ev-theme-check">
                <input
                  type="checkbox"
                  checked={Boolean(values.bgImageFixed)}
                  onChange={(e) => patch('bgImageFixed', e.target.checked)}
                />
                <span>Fixed parallax background on scroll</span>
              </label>
            </div>
          )}

          <ColorField
            id="surface-bg-color"
            label="Card / Surface Background Color"
            value={values.surfaceColor || '#FFFFFF'}
            onChange={(val) => patch('surfaceColor', val)}
          />
        </section>

        {/* 3. HERO BANNER BACKGROUND */}
        <section className="ev-theme-editor__card">
          <div className="ev-theme-editor__card-head">
            <Sparkles size={17} />
            <div>
              <h3>Hero Section Background</h3>
              <p>Customize the top hero backdrop independently of the page background.</p>
            </div>
          </div>

          <div className="ev-seg-control ev-seg-control--4" role="group" aria-label="Hero background type">
            {[
              { id: 'mesh', label: 'Mesh' },
              { id: 'solid', label: 'Solid' },
              { id: 'gradient', label: 'Gradient' },
              { id: 'image', label: 'Image' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={(values.heroBgType || 'mesh') === opt.id ? 'is-active' : ''}
                onClick={() => patch('heroBgType', opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {values.heroBgType === 'solid' && (
            <ColorField
              id="hero-solid-color"
              label="Hero Solid Color"
              value={values.heroBgColor || '#FAF8FF'}
              onChange={(val) => patch('heroBgColor', val)}
            />
          )}

          {values.heroBgType === 'gradient' && (
            <div className="ev-theme-editor__stack">
              <div className="ev-theme-editor__two">
                <ColorField
                  id="hero-grad-start"
                  label="Hero Start Color"
                  value={values.heroBgGradientStart || '#F5F3FF'}
                  onChange={(val) => patch('heroBgGradientStart', val)}
                />
                <ColorField
                  id="hero-grad-end"
                  label="Hero End Color"
                  value={values.heroBgGradientEnd || '#DBEAFE'}
                  onChange={(val) => patch('heroBgGradientEnd', val)}
                />
              </div>
              <Input
                label="Hero Gradient Direction"
                type="select"
                value={values.heroBgGradientAngle || '135deg'}
                options={ANGLE_OPTIONS}
                onChange={(e) => patch('heroBgGradientAngle', e.target.value)}
              />
            </div>
          )}

          {values.heroBgType === 'image' && (
            <div className="ev-theme-editor__stack">
              <ImageUploader
                label="Hero Background Image"
                value={values.heroBgImageUrl || ''}
                onChange={(url) => patch('heroBgImageUrl', url)}
              />
              <div className="ev-range-field">
                <label htmlFor="hero-img-opacity">
                  Dark Overlay ({Math.round((values.heroBgOverlayOpacity ?? 0.35) * 100)}%)
                </label>
                <input
                  id="hero-img-opacity"
                  type="range"
                  min="0"
                  max="0.9"
                  step="0.05"
                  value={values.heroBgOverlayOpacity ?? 0.35}
                  onChange={(e) => patch('heroBgOverlayOpacity', Number(e.target.value))}
                />
              </div>
            </div>
          )}

          {(values.heroBgType || 'mesh') === 'mesh' && (
            <p className="ev-theme-editor__tip">
              Using the signature pastel aurora mesh backdrop. Switch to <strong>Solid</strong>,{' '}
              <strong>Gradient</strong>, or <strong>Image</strong> above to customize.
            </p>
          )}
        </section>

        {/* 4. TEXT COLORS & TYPOGRAPHY */}
        <section className="ev-theme-editor__card">
          <div className="ev-theme-editor__card-head">
            <Type size={17} />
            <div>
              <h3>Text Colors &amp; Typography</h3>
              <p>Control heading, body, and muted label text colors plus font pairings.</p>
            </div>
          </div>

          <div className="ev-theme-editor__three">
            <ColorField
              id="text-primary-color"
              label="Headings"
              value={values.textColor || '#0F172A'}
              onChange={(val) => patch('textColor', val)}
            />
            <ColorField
              id="text-secondary-color"
              label="Body Copy"
              value={values.textSecondaryColor || '#475569'}
              onChange={(val) => patch('textSecondaryColor', val)}
            />
            <ColorField
              id="text-muted-color"
              label="Muted Labels"
              value={values.textMutedColor || '#64748B'}
              onChange={(val) => patch('textMutedColor', val)}
            />
          </div>

          <div className="ev-theme-editor__stack">
            <Input
              label="Heading Font Family"
              type="select"
              value={values.headingFontFamily || values.fontFamily}
              options={FONT_OPTIONS}
              onChange={(e) => patch('headingFontFamily', e.target.value)}
            />
            <Input
              label="Body Font Family"
              type="select"
              value={values.fontFamily}
              options={FONT_OPTIONS}
              onChange={(e) => patch('fontFamily', e.target.value)}
            />
            <Input
              label="Text Size Scale"
              type="select"
              value={values.fontScale || 'standard'}
              options={SCALE_OPTIONS}
              onChange={(e) => patch('fontScale', e.target.value)}
            />
          </div>
        </section>

        {/* 5. BRAND ACCENTS, MODE & ASSETS */}
        <section className="ev-theme-editor__card ev-theme-editor__card--wide">
          <div className="ev-theme-editor__card-head">
            <Palette size={17} />
            <div>
              <h3>Brand Accents, Mode &amp; Assets</h3>
              <p>Accent highlights, default Light/Dark theme, logo, and browser favicon.</p>
            </div>
          </div>

          <div className="ev-theme-editor__three">
            <ColorField
              id="brand-primary-color"
              label="Primary Accent"
              value={values.primaryColor || '#7C3AED'}
              onChange={(val) => patch('primaryColor', val)}
            />
            <ColorField
              id="brand-secondary-color"
              label="Secondary Accent"
              value={values.secondaryColor || '#3B82F6'}
              onChange={(val) => patch('secondaryColor', val)}
            />
            <Input
              label="Default Color Mode"
              type="select"
              value={values.defaultMode || 'light'}
              options={[
                { value: 'light', label: 'Light Mode' },
                { value: 'dark', label: 'Dark Mode' },
              ]}
              onChange={(e) => patch('defaultMode', e.target.value)}
            />
          </div>

          <div className="ev-theme-editor__presets">
            <span>Quick Presets:</span>
            <button
              type="button"
              onClick={() =>
                patchMulti({
                  buttonStyle: 'solid',
                  buttonColor: '#0F172A',
                  buttonTextColor: '#FFFFFF',
                  bgType: 'solid',
                  bgColor: '#FFFFFF',
                  heroBgType: 'solid',
                  heroBgColor: '#F8FAFC',
                  textColor: '#0F172A',
                  textSecondaryColor: '#475569',
                  primaryColor: '#0F172A',
                })
              }
            >
              Minimal Solid Black
            </button>
            <button
              type="button"
              onClick={() =>
                patchMulti({
                  buttonStyle: 'solid',
                  buttonColor: '#059669',
                  buttonTextColor: '#FFFFFF',
                  bgType: 'solid',
                  bgColor: '#F0FDF4',
                  heroBgType: 'gradient',
                  heroBgGradientStart: '#ECFDF5',
                  heroBgGradientEnd: '#D1FAE5',
                  textColor: '#064E3B',
                  textSecondaryColor: '#047857',
                  primaryColor: '#059669',
                })
              }
            >
              Emerald Solid
            </button>
            <button
              type="button"
              onClick={() =>
                patchMulti({
                  buttonStyle: 'gradient',
                  buttonGradientStart: '#EC4899',
                  buttonGradientEnd: '#F97316',
                  buttonTextColor: '#FFFFFF',
                  bgType: 'gradient',
                  bgGradientStart: '#FFF7ED',
                  bgGradientEnd: '#FDF2F8',
                  heroBgType: 'gradient',
                  heroBgGradientStart: '#FFE4E6',
                  heroBgGradientEnd: '#FEF3C7',
                  textColor: '#1E1B4B',
                  primaryColor: '#EC4899',
                  secondaryColor: '#F97316',
                })
              }
            >
              Sunset Gradient
            </button>
          </div>

          <div className="ev-theme-editor__two">
            <ImageUploader
              label="Site Logo"
              value={values.logoUrl || ''}
              onChange={(url) => patch('logoUrl', url)}
            />
            <ImageUploader
              label="Browser Favicon"
              value={values.faviconUrl || ''}
              onChange={(url) => patch('faviconUrl', url)}
            />
          </div>
        </section>
      </div>

      <div className="ev-theme-editor__footer">
        <Button variant="outline" onClick={onReset}>
          Reset to Defaults
        </Button>
        <Button variant="gradient" size="lg" loading={saving} onClick={onSave}>
          Save &amp; Apply Theme
        </Button>
      </div>
    </div>
  );
}

ThemeEditor.propTypes = {
  values: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  onReset: PropTypes.func.isRequired,
  saving: PropTypes.bool,
};
