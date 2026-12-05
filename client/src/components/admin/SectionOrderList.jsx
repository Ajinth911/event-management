import './SectionOrderList.css';
import { useState } from 'react';
import PropTypes from 'prop-types';
import { GripVertical, Plus } from 'lucide-react';

export default function SectionOrderList({
  sections = [],
  selectedType,
  onSelect,
  onToggleVisible,
  onReorder,
  onAddMissingSection,
}) {
  const [dragIdx, setDragIdx] = useState(null);

  const handleDragStart = (idx) => {
    setDragIdx(idx);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (dropIdx) => {
    if (dragIdx === null || dragIdx === dropIdx) {
      setDragIdx(null);
      return;
    }
    const next = [...sections];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(dropIdx, 0, moved);
    const reordered = next.map((sec, i) => ({ ...sec, order: i }));
    onReorder?.(reordered);
    setDragIdx(null);
  };

  return (
    <div className="ev-sec-list">
      <div className="ev-sec-list__head">
        <h3>Page Sections</h3>
        {onAddMissingSection && (
          <button type="button" className="ev-sec-list__add" onClick={onAddMissingSection}>
            <Plus size={13} />
            <span>Add Section</span>
          </button>
        )}
      </div>

      <p className="ev-sec-list__hint">Drag to reorder • toggle to show/hide</p>

      <div className="ev-sec-list__items">
        {sections.map((section, idx) => {
          const isSelected = selectedType === section.type;
          return (
            <div
              key={section.type}
              draggable
              onDragStart={() => handleDragStart(idx)}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(idx)}
              onClick={() => onSelect?.(section.type)}
              className={`ev-sec-item ${isSelected ? 'ev-sec-item--active' : ''} ${
                dragIdx === idx ? 'ev-sec-item--dragging' : ''
              }`}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onSelect?.(section.type);
              }}
            >
              <div className="ev-sec-item__left">
                <GripVertical size={15} className="ev-sec-item__grip" aria-hidden="true" />
                <span className="ev-sec-item__label">{section.label}</span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={Boolean(section.visible)}
                aria-label={`Toggle ${section.label} visibility`}
                className={`ev-toggle ${section.visible ? 'ev-toggle--on' : 'ev-toggle--off'}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleVisible?.(section.type);
                }}
              >
                <span className="ev-toggle__knob" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

SectionOrderList.propTypes = {
  sections: PropTypes.array.isRequired,
  selectedType: PropTypes.string,
  onSelect: PropTypes.func.isRequired,
  onToggleVisible: PropTypes.func.isRequired,
  onReorder: PropTypes.func.isRequired,
  onAddMissingSection: PropTypes.func,
};

