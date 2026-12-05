import './FAQ.css';
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Plus, Minus } from 'lucide-react';
import { useScrollReveal } from '../../utils/format';

export default function FAQ({ content = {} }) {
  const [ref, visible] = useScrollReveal();
  const [openIdx, setOpenIdx] = useState(0);
  const items = Array.isArray(content.items) ? content.items : [];

  if (items.length === 0) return null;

  return (
    <section
      id="faq"
      ref={ref}
      className={`section-wrapper ev-faq reveal ${visible ? 'is-visible' : ''}`}
    >
      <div className="container">
        <span className="section-overline">{content.overline || 'FAQ Accordion'}</span>
        <h2 className="section-title">{content.heading || 'Frequently Asked Questions'}</h2>

        <div className="ev-faq__list">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={idx} className={`ev-faq__card ${isOpen ? 'ev-faq__card--open' : ''}`}>
                <button
                  type="button"
                  className="ev-faq__trigger"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${idx}`}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                >
                  <span className="ev-faq__question">{item.question}</span>
                  <span className="ev-faq__icon" aria-hidden="true">
                    {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                  </span>
                </button>
                <div
                  id={`faq-panel-${idx}`}
                  role="region"
                  className="ev-faq__panel"
                  hidden={!isOpen}
                >
                  <p className="ev-faq__answer">{item.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

FAQ.propTypes = {
  content: PropTypes.object,
};

