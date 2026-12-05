import './SectionEditor.css';
import PropTypes from 'prop-types';
import { Plus, Trash2 } from 'lucide-react';
import Input from '../common/Input';
import Button from '../common/Button';
import ImageUploader from './ImageUploader';

export default function SectionEditor({
  section,
  event,
  speakers = [],
  schedule = [],
  onUpdateEvent,
  onUpdateSectionContent,
  onSaveSpeaker,
  onDeleteSpeaker,
  onSaveScheduleItem,
  onDeleteScheduleItem,
}) {
  if (!section) {
    return (
      <div className="ev-sec-editor__empty">
        Select a section on the left to customize its content.
      </div>
    );
  }

  const content = section.content || {};
  const styleCfg = content.style || {};
  const patchContent = (patch) => onUpdateSectionContent(section.type, { ...content, ...patch });
  const patchStyle = (patch) =>
    patchContent({ style: { ...styleCfg, ...patch } });

  return (
    <div className="ev-sec-editor">
      <h3 className="ev-sec-editor__title">{section.label} Customization</h3>

      {section.type === 'hero' && (
        <div className="ev-sec-editor__stack">
          <Input
            label="Title Input"
            value={event?.title || ''}
            onChange={(e) => onUpdateEvent({ title: e.target.value })}
          />
          <Input
            label="Navbar Brand Label"
            value={event?.brandLabel || ''}
            onChange={(e) => onUpdateEvent({ brandLabel: e.target.value })}
          />
          <Input
            label="Subtitle Input"
            type="textarea"
            rows={3}
            value={event?.subtitle || ''}
            onChange={(e) => onUpdateEvent({ subtitle: e.target.value })}
          />
          <Input
            label="Date Display"
            value={event?.dateDisplay || ''}
            onChange={(e) => onUpdateEvent({ dateDisplay: e.target.value })}
          />
          <Input
            label="City / Location Pill"
            value={event?.venueCity || ''}
            onChange={(e) => onUpdateEvent({ venueCity: e.target.value })}
          />
          <ImageUploader
            label="Cover Image Upload"
            value={event?.bannerImage || ''}
            onChange={(url) => onUpdateEvent({ bannerImage: url })}
          />
          <Input
            label="Primary CTA Button Text"
            value={content.ctaText || 'Secure Your Spot'}
            onChange={(e) => patchContent({ ctaText: e.target.value })}
          />
          <div className="ev-sec-editor__color-row">
            <label className="ev-sec-editor__label">Theme Brand Color</label>
            <div className="ev-sec-editor__color-box">
              <input
                type="color"
                value={event?.themeColorOverride || '#7C3AED'}
                onChange={(e) => onUpdateEvent({ themeColorOverride: e.target.value })}
              />
              <input
                type="text"
                value={event?.themeColorOverride || '#7C3AED'}
                onChange={(e) => onUpdateEvent({ themeColorOverride: e.target.value })}
                className="ev-sec-editor__hex"
              />
              <span
                className="ev-sec-editor__swatch-bar"
                style={{ background: event?.themeColorOverride || '#7C3AED' }}
              />
            </div>
          </div>
        </div>
      )}

      {section.type === 'about' && (
        <div className="ev-sec-editor__stack">
          <Input
            label="Overline"
            value={content.overline || ''}
            onChange={(e) => patchContent({ overline: e.target.value })}
          />
          <Input
            label="Heading"
            value={content.heading || ''}
            onChange={(e) => patchContent({ heading: e.target.value })}
          />
          <Input
            label="Description"
            type="textarea"
            rows={5}
            value={content.description || ''}
            onChange={(e) => patchContent({ description: e.target.value })}
          />
          <div className="ev-sec-editor__sublist">
            <span className="ev-sec-editor__label">About Mosaic Photos (up to 4)</span>
            {(content.images || []).map((imgUrl, idx) => (
              <div key={idx} className="ev-sec-editor__mini-card">
                <ImageUploader
                  label={`Photo ${idx + 1}`}
                  value={imgUrl}
                  onChange={(url) => {
                    const next = [...(content.images || [])];
                    next[idx] = url;
                    patchContent({ images: next });
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {section.type === 'speakers' && (
        <div className="ev-sec-editor__stack">
          <Input
            label="Section Heading"
            value={content.heading || 'Featured Speakers'}
            onChange={(e) => patchContent({ heading: e.target.value })}
          />
          <div className="ev-sec-editor__list-head">
            <span className="ev-sec-editor__label">Speakers ({speakers.length})</span>
            <Button
              size="sm"
              variant="outline"
              icon={<Plus size={13} />}
              onClick={() =>
                onSaveSpeaker?.({
                  name: 'New Speaker',
                  role: 'Design Lead',
                  avatar:
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
                })
              }
            >
              Add Speaker
            </Button>
          </div>
          {speakers.map((sp) => (
            <div key={sp._id} className="ev-sec-editor__mini-card">
              <div className="ev-sec-editor__mini-top">
                <strong>{sp.name}</strong>
                <button
                  type="button"
                  className="ev-sec-editor__del"
                  onClick={() => onDeleteSpeaker?.(sp._id)}
                  aria-label={`Remove ${sp.name}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <Input
                label="Name"
                value={sp.name}
                onChange={(e) => onSaveSpeaker?.({ ...sp, name: e.target.value })}
              />
              <Input
                label="Role"
                value={sp.role}
                onChange={(e) => onSaveSpeaker?.({ ...sp, role: e.target.value })}
              />
            </div>
          ))}
        </div>
      )}

      {section.type === 'schedule' && (
        <div className="ev-sec-editor__stack">
          <Input
            label="Section Heading"
            value={content.heading || 'Event Timeline'}
            onChange={(e) => patchContent({ heading: e.target.value })}
          />
          <div className="ev-sec-editor__list-head">
            <span className="ev-sec-editor__label">Sessions ({schedule.length})</span>
            <Button
              size="sm"
              variant="outline"
              icon={<Plus size={13} />}
              onClick={() =>
                onSaveScheduleItem?.({
                  day: 'Day 1',
                  time: '04:00 PM',
                  title: 'New Session',
                  description: 'Session overview...',
                  track: 'Main Stage',
                })
              }
            >
              Add Session
            </Button>
          </div>
          {schedule.map((item) => (
            <div key={item._id} className="ev-sec-editor__mini-card">
              <div className="ev-sec-editor__mini-top">
                <strong>
                  {item.day} &bull; {item.time}
                </strong>
                <button
                  type="button"
                  className="ev-sec-editor__del"
                  onClick={() => onDeleteScheduleItem?.(item._id)}
                  aria-label={`Delete ${item.title}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <Input
                label="Title"
                value={item.title}
                onChange={(e) => onSaveScheduleItem?.({ ...item, title: e.target.value })}
              />
              <Input
                label="Time"
                value={item.time}
                onChange={(e) => onSaveScheduleItem?.({ ...item, time: e.target.value })}
              />
              <Input
                label="Description"
                type="textarea"
                rows={2}
                value={item.description || ''}
                onChange={(e) => onSaveScheduleItem?.({ ...item, description: e.target.value })}
              />
            </div>
          ))}
        </div>
      )}

      {section.type === 'tickets' && (
        <div className="ev-sec-editor__stack">
          <Input
            label="Overline"
            value={content.overline || 'Pricing Cards'}
            onChange={(e) => patchContent({ overline: e.target.value })}
          />
          <Input
            label="Section Heading"
            value={content.heading || 'Choose Your Pass'}
            onChange={(e) => patchContent({ heading: e.target.value })}
          />
          <p className="ev-sec-editor__note">
            Manage ticket prices, GST %, early-bird pricing, and seat limits from{' '}
            <strong>Tickets &amp; Pricing</strong> in the sidebar.
          </p>
        </div>
      )}

      {section.type === 'gallery' && (
        <div className="ev-sec-editor__stack">
          <Input
            label="Section Heading"
            value={content.heading || 'Gallery Grid'}
            onChange={(e) => patchContent({ heading: e.target.value })}
          />
          <Button
            size="sm"
            variant="outline"
            icon={<Plus size={13} />}
            onClick={() =>
              patchContent({
                images: [
                  ...(content.images || []),
                  {
                    url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=900&q=80',
                    caption: 'New Moment',
                  },
                ],
              })
            }
          >
            Add Gallery Photo
          </Button>
          {(content.images || []).map((img, idx) => (
            <div key={idx} className="ev-sec-editor__mini-card">
              <div className="ev-sec-editor__mini-top">
                <strong>Image {idx + 1}</strong>
                <button
                  type="button"
                  className="ev-sec-editor__del"
                  onClick={() =>
                    patchContent({
                      images: (content.images || []).filter((_, i) => i !== idx),
                    })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <ImageUploader
                label=""
                value={typeof img === 'string' ? img : img.url}
                onChange={(url) => {
                  const next = [...(content.images || [])];
                  next[idx] = { caption: img.caption || '', url };
                  patchContent({ images: next });
                }}
              />
              <Input
                label="Caption"
                value={typeof img === 'string' ? '' : img.caption || ''}
                onChange={(e) => {
                  const next = [...(content.images || [])];
                  next[idx] = {
                    url: typeof img === 'string' ? img : img.url,
                    caption: e.target.value,
                  };
                  patchContent({ images: next });
                }}
              />
            </div>
          ))}
        </div>
      )}

      {section.type === 'sponsors' && (
        <div className="ev-sec-editor__stack">
          <Input
            label="Section Heading"
            value={content.heading || 'Partnered with Industry Leaders'}
            onChange={(e) => patchContent({ heading: e.target.value })}
          />
          <Button
            size="sm"
            variant="outline"
            icon={<Plus size={13} />}
            onClick={() =>
              patchContent({
                sponsors: [...(content.sponsors || []), { name: 'New Sponsor', tier: 'Gold' }],
              })
            }
          >
            Add Sponsor
          </Button>
          {(content.sponsors || []).map((sp, idx) => (
            <div key={idx} className="ev-sec-editor__mini-card">
              <div className="ev-sec-editor__mini-top">
                <strong>{sp.name}</strong>
                <button
                  type="button"
                  className="ev-sec-editor__del"
                  onClick={() =>
                    patchContent({
                      sponsors: (content.sponsors || []).filter((_, i) => i !== idx),
                    })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <Input
                label="Sponsor Name"
                value={sp.name}
                onChange={(e) => {
                  const next = [...(content.sponsors || [])];
                  next[idx] = { ...sp, name: e.target.value };
                  patchContent({ sponsors: next });
                }}
              />
            </div>
          ))}
        </div>
      )}

      {section.type === 'faq' && (
        <div className="ev-sec-editor__stack">
          <Input
            label="Section Heading"
            value={content.heading || 'Frequently Asked Questions'}
            onChange={(e) => patchContent({ heading: e.target.value })}
          />
          <Button
            size="sm"
            variant="outline"
            icon={<Plus size={13} />}
            onClick={() =>
              patchContent({
                items: [
                  ...(content.items || []),
                  { question: 'New Question?', answer: 'Answer details...' },
                ],
              })
            }
          >
            Add FAQ Item
          </Button>
          {(content.items || []).map((faq, idx) => (
            <div key={idx} className="ev-sec-editor__mini-card">
              <div className="ev-sec-editor__mini-top">
                <strong>FAQ #{idx + 1}</strong>
                <button
                  type="button"
                  className="ev-sec-editor__del"
                  onClick={() =>
                    patchContent({
                      items: (content.items || []).filter((_, i) => i !== idx),
                    })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <Input
                label="Question"
                value={faq.question}
                onChange={(e) => {
                  const next = [...(content.items || [])];
                  next[idx] = { ...faq, question: e.target.value };
                  patchContent({ items: next });
                }}
              />
              <Input
                label="Answer"
                type="textarea"
                rows={3}
                value={faq.answer}
                onChange={(e) => {
                  const next = [...(content.items || [])];
                  next[idx] = { ...faq, answer: e.target.value };
                  patchContent({ items: next });
                }}
              />
            </div>
          ))}
        </div>
      )}

      {section.type === 'venue' && (
        <div className="ev-sec-editor__stack">
          <Input
            label="Overline"
            value={content.overline || 'Venue'}
            onChange={(e) => patchContent({ overline: e.target.value })}
          />
          <Input
            label="Section Heading"
            value={content.heading || 'Venue & Directions'}
            onChange={(e) => patchContent({ heading: e.target.value })}
          />
          <Input
            label="Venue Name"
            value={event?.venueName || ''}
            onChange={(e) => onUpdateEvent({ venueName: e.target.value })}
          />
          <Input
            label="Full Address"
            type="textarea"
            rows={2}
            value={event?.venueAddress || ''}
            onChange={(e) => onUpdateEvent({ venueAddress: e.target.value })}
          />
          <Input
            label="Google Map Embed URL"
            value={event?.venueMapEmbedUrl || ''}
            onChange={(e) => onUpdateEvent({ venueMapEmbedUrl: e.target.value })}
          />
        </div>
      )}

      {/* Per-Section Background (Solid / Gradient / Image) & Text Color Override */}
      <div className="ev-sec-style-box">
        <div className="ev-sec-style-box__head">
          <h4>Section Background &amp; Text Style</h4>
          {(styleCfg.bgType || styleCfg.textColor) && (
            <button
              type="button"
              className="ev-sec-style-box__reset"
              onClick={() => patchContent({ style: {} })}
            >
              Reset
            </button>
          )}
        </div>

        <div className="ev-sec-style-seg">
          {[
            { id: '', label: 'Global' },
            { id: 'solid', label: 'Solid' },
            { id: 'gradient', label: 'Gradient' },
            { id: 'image', label: 'Image' },
          ].map((opt) => (
            <button
              key={opt.id || 'global'}
              type="button"
              className={(styleCfg.bgType || '') === opt.id ? 'is-active' : ''}
              onClick={() => patchStyle({ bgType: opt.id })}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {styleCfg.bgType === 'solid' && (
          <div className="ev-sec-editor__color-row">
            <label className="ev-sec-editor__label">Section Solid Color</label>
            <div className="ev-sec-editor__color-box">
              <input
                type="color"
                value={styleCfg.bgColor || '#FFFFFF'}
                onChange={(e) => patchStyle({ bgColor: e.target.value })}
              />
              <input
                type="text"
                value={styleCfg.bgColor || '#FFFFFF'}
                onChange={(e) => patchStyle({ bgColor: e.target.value })}
                className="ev-sec-editor__hex"
              />
            </div>
          </div>
        )}

        {styleCfg.bgType === 'gradient' && (
          <div className="ev-sec-editor__stack">
            <div className="ev-sec-editor__color-row">
              <label className="ev-sec-editor__label">Gradient Start &amp; End</label>
              <div className="ev-sec-editor__color-box">
                <input
                  type="color"
                  value={styleCfg.bgGradientStart || '#F5F3FF'}
                  onChange={(e) => patchStyle({ bgGradientStart: e.target.value })}
                />
                <input
                  type="color"
                  value={styleCfg.bgGradientEnd || '#DBEAFE'}
                  onChange={(e) => patchStyle({ bgGradientEnd: e.target.value })}
                />
                <select
                  className="ev-sec-editor__angle"
                  value={styleCfg.bgGradientAngle || '135deg'}
                  onChange={(e) => patchStyle({ bgGradientAngle: e.target.value })}
                >
                  <option value="90deg">Left → Right</option>
                  <option value="180deg">Top → Bottom</option>
                  <option value="135deg">Diagonal 135°</option>
                  <option value="45deg">Diagonal 45°</option>
                  <option value="radial">Radial</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {styleCfg.bgType === 'image' && (
          <div className="ev-sec-editor__stack">
            <ImageUploader
              label="Section Background Image"
              value={styleCfg.bgImageUrl || ''}
              onChange={(url) => patchStyle({ bgImageUrl: url })}
            />
            <div className="ev-sec-editor__color-row">
              <label className="ev-sec-editor__label">
                Overlay Darkening ({Math.round((styleCfg.bgImageOverlayOpacity ?? 0.45) * 100)}%)
              </label>
              <input
                type="range"
                min="0"
                max="0.9"
                step="0.05"
                value={styleCfg.bgImageOverlayOpacity ?? 0.45}
                onChange={(e) => patchStyle({ bgImageOverlayOpacity: Number(e.target.value) })}
              />
            </div>
          </div>
        )}

        <div className="ev-sec-editor__color-row">
          <label className="ev-sec-editor__label">Custom Text Color (Optional)</label>
          <div className="ev-sec-editor__color-box">
            <input
              type="color"
              value={styleCfg.textColor || '#0F172A'}
              onChange={(e) => patchStyle({ textColor: e.target.value })}
            />
            <input
              type="text"
              placeholder="Inherit global"
              value={styleCfg.textColor || ''}
              onChange={(e) => patchStyle({ textColor: e.target.value })}
              className="ev-sec-editor__hex"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

SectionEditor.propTypes = {
  section: PropTypes.object,
  event: PropTypes.object,
  speakers: PropTypes.array,
  schedule: PropTypes.array,
  onUpdateEvent: PropTypes.func.isRequired,
  onUpdateSectionContent: PropTypes.func.isRequired,
  onSaveSpeaker: PropTypes.func,
  onDeleteSpeaker: PropTypes.func,
  onSaveScheduleItem: PropTypes.func,
  onDeleteScheduleItem: PropTypes.func,
};

