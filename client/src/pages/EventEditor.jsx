import './EventEditor.css';
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Monitor, Smartphone, Layers, ClipboardList } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import SectionOrderList from '../components/admin/SectionOrderList';
import SectionEditor from '../components/admin/SectionEditor';
import LivePreview from '../components/admin/LivePreview';
import FormFieldBuilder from '../components/admin/FormFieldBuilder';
import { adminApi } from '../services/api';

export default function EventEditor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [device, setDevice] = useState('desktop');
  const [modeTab, setModeTab] = useState('sections'); // 'sections' | 'form'

  const [event, setEvent] = useState(null);
  const [sections, setSections] = useState([]);
  const [speakers, setSpeakers] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [formFields, setFormFields] = useState([]);
  const [theme, setTheme] = useState(null);
  const [selectedType, setSelectedType] = useState('hero');
  const [savedNotice, setSavedNotice] = useState('Draft saved');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await adminApi.getEventEditor(id);
        if (!active) return;
        const d = data.data;
        setEvent(d.event);
        setSections(d.sections || []);
        setSpeakers(d.speakers || []);
        setSchedule(d.schedule || []);
        setTickets(d.tickets || []);
        setFormFields(d.formFields || []);
        setTheme(d.theme || null);
        if (d.sections?.length) setSelectedType(d.sections[0].type);
      } catch {
        toast.error('Failed to load event editor.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdateEvent = (patch) => {
    setEvent((prev) => ({ ...prev, ...patch }));
    setSavedNotice('Unsaved changes');
  };

  const handleToggleSection = (type) => {
    setSections((prev) =>
      prev.map((sec) => (sec.type === type ? { ...sec, visible: !sec.visible } : sec))
    );
    setSavedNotice('Unsaved changes');
  };

  const handleUpdateSectionContent = (type, newContent) => {
    setSections((prev) =>
      prev.map((sec) => (sec.type === type ? { ...sec, content: newContent } : sec))
    );
    setSavedNotice('Unsaved changes');
  };

  const handleSave = async (publishStatus = null) => {
    if (!event) return;
    setSaving(true);
    try {
      const eventPayload = publishStatus ? { ...event, status: publishStatus } : event;
      await Promise.all([
        adminApi.updateEvent(event._id, eventPayload),
        adminApi.saveSections(event._id, sections),
      ]);
      if (publishStatus) {
        setEvent((prev) => ({ ...prev, status: publishStatus }));
      }
      setSavedNotice(publishStatus === 'published' ? 'Published' : 'Draft saved');
      toast.success(
        publishStatus === 'published' ? 'Event published live!' : 'Event draft saved!'
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSpeaker = async (speaker) => {
    try {
      const { data } = await adminApi.saveSpeaker(event._id, speaker);
      setSpeakers((prev) => {
        const exists = prev.some((s) => s._id === data.data._id);
        return exists
          ? prev.map((s) => (s._id === data.data._id ? data.data : s))
          : [...prev, data.data];
      });
    } catch {
      toast.error('Could not save speaker.');
    }
  };

  const handleDeleteSpeaker = async (speakerId) => {
    try {
      await adminApi.deleteSpeaker(speakerId);
      setSpeakers((prev) => prev.filter((s) => s._id !== speakerId));
      toast.success('Speaker removed.');
    } catch {
      toast.error('Failed to delete speaker.');
    }
  };

  const handleSaveSchedule = async (item) => {
    try {
      const { data } = await adminApi.saveScheduleItem(event._id, item);
      setSchedule((prev) => {
        const exists = prev.some((s) => s._id === data.data._id);
        return exists
          ? prev.map((s) => (s._id === data.data._id ? data.data : s))
          : [...prev, data.data];
      });
    } catch {
      toast.error('Could not save session.');
    }
  };

  const handleDeleteSchedule = async (itemId) => {
    try {
      await adminApi.deleteScheduleItem(itemId);
      setSchedule((prev) => prev.filter((s) => s._id !== itemId));
      toast.success('Session removed.');
    } catch {
      toast.error('Failed to remove session.');
    }
  };

  const handleSaveFormFields = async () => {
    setSaving(true);
    try {
      const { data } = await adminApi.saveFormFields(event._id, formFields);
      setFormFields(data.data || []);
      toast.success('Registration form fields saved!');
    } catch {
      toast.error('Failed to save form fields.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader fullScreen label="Loading Event Studio..." />;
  }

  const activeSection = sections.find((s) => s.type === selectedType) || sections[0];

  return (
    <div className="ev-editor-page">
      <Helmet>
        <title>Edit {event?.title || 'Event'} — EventVibe Hub</title>
      </Helmet>

      {/* Top Toolbar matching Image 2 */}
      <header className="ev-editor-bar">
        <div className="ev-editor-bar__left">
          <Link to="/admin" className="ev-editor-bar__crumb">
            Dashboard
          </Link>
          <span>/</span>
          <Link to="/admin/events" className="ev-editor-bar__crumb">
            Events
          </Link>
          <span>/</span>
          <strong className="ev-editor-bar__name">{event?.title}</strong>
          <span className="ev-editor-bar__status">&bull; {savedNotice}</span>
        </div>

        <div className="ev-editor-bar__center">
          <div className="ev-editor-seg">
            <button
              type="button"
              className={modeTab === 'sections' ? 'is-active' : ''}
              onClick={() => setModeTab('sections')}
            >
              <Layers size={14} />
              <span>Page Builder</span>
            </button>
            <button
              type="button"
              className={modeTab === 'form' ? 'is-active' : ''}
              onClick={() => setModeTab('form')}
            >
              <ClipboardList size={14} />
              <span>Form Fields</span>
            </button>
          </div>

          {modeTab === 'sections' && (
            <div className="ev-editor-seg">
              <button
                type="button"
                className={device === 'desktop' ? 'is-active' : ''}
                onClick={() => setDevice('desktop')}
              >
                <Monitor size={14} />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                className={device === 'mobile' ? 'is-active' : ''}
                onClick={() => setDevice('mobile')}
              >
                <Smartphone size={14} />
                <span>Mobile</span>
              </button>
            </div>
          )}
        </div>

        <div className="ev-editor-bar__right">
          <Button variant="outline" size="sm" onClick={() => navigate('/admin/events')}>
            Cancel
          </Button>
          <Button variant="outline" size="sm" loading={saving} onClick={() => handleSave('draft')}>
            Save Draft
          </Button>
          <Button
            variant="razorpay"
            size="sm"
            loading={saving}
            onClick={() => handleSave('published')}
          >
            Publish Event
          </Button>
        </div>
      </header>

      {modeTab === 'form' ? (
        <div className="ev-editor-form-wrap">
          <FormFieldBuilder
            fields={formFields}
            onChange={setFormFields}
            onSave={handleSaveFormFields}
            saving={saving}
          />
        </div>
      ) : (
        <div className="ev-editor-workspace">
          <aside className="ev-editor-pane ev-editor-pane--sections">
            <SectionOrderList
              sections={sections}
              selectedType={selectedType}
              onSelect={setSelectedType}
              onToggleVisible={handleToggleSection}
              onReorder={(reordered) => {
                setSections(reordered);
                setSavedNotice('Unsaved changes');
              }}
            />
          </aside>

          <section className="ev-editor-pane ev-editor-pane--inspector">
            <SectionEditor
              section={activeSection}
              event={event}
              speakers={speakers}
              schedule={schedule}
              onUpdateEvent={handleUpdateEvent}
              onUpdateSectionContent={handleUpdateSectionContent}
              onSaveSpeaker={handleSaveSpeaker}
              onDeleteSpeaker={handleDeleteSpeaker}
              onSaveScheduleItem={handleSaveSchedule}
              onDeleteScheduleItem={handleDeleteSchedule}
            />
          </section>

          <section className="ev-editor-pane ev-editor-pane--preview">
            <LivePreview
              device={device}
              event={event}
              sections={sections}
              speakers={speakers}
              schedule={schedule}
              tickets={tickets}
              theme={theme}
            />
          </section>
        </div>
      )}
    </div>
  );
}

