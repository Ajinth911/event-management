import './TicketSelect.css';
import PropTypes from 'prop-types';
import { Check, Minus, Plus } from 'lucide-react';
import { formatINR } from '../../utils/format';

export default function TicketSelect({
  tickets = [],
  selectedTicket,
  onSelectTicket,
  quantity,
  onQuantityChange,
}) {
  const maxQty = Math.min(
    selectedTicket?.maxPerOrder || 10,
    selectedTicket?.seatsLeft ?? 10
  );

  return (
    <div className="ev-tselect">
      <div className="ev-tselect__header">
        <h3 className="ev-tselect__title">Select Ticket</h3>
        <p className="ev-tselect__sub">Choose your pass tier and number of attendees.</p>
      </div>

      <div className="ev-tselect__list">
        {tickets.map((ticket) => {
          const seatsLeft =
            ticket.seatsLeft ?? Math.max(0, (ticket.seatLimit || 0) - (ticket.soldCount || 0));
          const isSoldOut = ticket.isSoldOut ?? seatsLeft <= 0;
          const isSelected = selectedTicket?._id === ticket._id;
          const isPopular = Boolean(ticket.isPopular) && !isSoldOut;
          const price = ticket.effectivePrice ?? ticket.price;

          return (
            <div
              key={ticket._id}
              role="button"
              tabIndex={isSoldOut ? -1 : 0}
              aria-pressed={isSelected}
              aria-disabled={isSoldOut}
              onClick={() => !isSoldOut && onSelectTicket(ticket)}
              onKeyDown={(e) => {
                if (!isSoldOut && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSelectTicket(ticket);
                }
              }}
              className={`ev-tselect__card ${isPopular ? 'ev-tselect__card--dark' : ''} ${
                isSelected ? 'ev-tselect__card--selected' : ''
              } ${isSoldOut ? 'ev-tselect__card--soldout' : ''}`}
            >
              <div className="ev-tselect__top">
                <div>
                  <h4 className="ev-tselect__name">{ticket.name}</h4>
                  {isPopular && <span className="ev-tselect__popular-sub">(Most Popular)</span>}
                </div>
                {isSoldOut ? (
                  <span className="ev-tselect__soldout-pill">SOLD OUT</span>
                ) : (
                  <span className="ev-tselect__price">{formatINR(price)}</span>
                )}
              </div>

              {isSoldOut && <p className="ev-tselect__price-muted">{formatINR(price)}</p>}

              <ul className="ev-tselect__features">
                {(ticket.features || []).slice(0, 3).map((feat, idx) => (
                  <li key={idx}>
                    <Check size={13} aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              {!isSoldOut && (
                <div className="ev-tselect__footer">
                  <span className="ev-tselect__seats">{seatsLeft} seats left</span>
                  <span
                    className={`ev-tselect__select-pill ${
                      isSelected ? 'ev-tselect__select-pill--active' : ''
                    }`}
                  >
                    {isSelected ? 'Selected' : 'Select'}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {selectedTicket && (
        <div className="ev-tselect__qty-row">
          <div>
            <span className="ev-tselect__qty-label">Number of Passes</span>
            <span className="ev-tselect__qty-hint">Max {maxQty} per order</span>
          </div>
          <div className="ev-tselect__stepper">
            <button
              type="button"
              className="ev-tselect__step-btn"
              onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease passes"
            >
              <Minus size={15} />
            </button>
            <span className="ev-tselect__qty-val" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              className="ev-tselect__step-btn"
              onClick={() => onQuantityChange(Math.min(maxQty, quantity + 1))}
              disabled={quantity >= maxQty}
              aria-label="Increase passes"
            >
              <Plus size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

TicketSelect.propTypes = {
  tickets: PropTypes.array,
  selectedTicket: PropTypes.object,
  onSelectTicket: PropTypes.func.isRequired,
  quantity: PropTypes.number.isRequired,
  onQuantityChange: PropTypes.func.isRequired,
};

