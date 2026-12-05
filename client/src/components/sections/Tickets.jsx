import './Tickets.css';
import PropTypes from 'prop-types';
import { Check, Sparkles, Ticket } from 'lucide-react';
import { formatINR, useScrollReveal } from '../../utils/format';

export default function Tickets({ tickets = [], content = {}, onSelectTicket }) {
  const [ref, visible] = useScrollReveal();

  return (
    <section
      id="tickets"
      ref={ref}
      className={`section-wrapper ev-tickets reveal ${visible ? 'is-visible' : ''}`}
    >
      <div className="container">
        <span className="section-overline">{content.overline || 'Pricing Cards'}</span>
        <h2 className="section-title">{content.heading || 'Choose Your Pass'}</h2>

        {tickets.length === 0 ? (
          <div className="state-card">
            <div className="state-card-icon">
              <Ticket size={22} />
            </div>
            <p className="state-card-title">Tickets opening soon</p>
            <p className="state-card-desc">
              Registration passes for this event will be announced shortly.
            </p>
          </div>
        ) : (
          <div className="ev-tickets__grid">
            {tickets.map((ticket, index) => {
              const seatsLeft =
                ticket.seatsLeft ?? Math.max(0, (ticket.seatLimit || 0) - (ticket.soldCount || 0));
              const isSoldOut = ticket.isSoldOut ?? seatsLeft <= 0;
              const isPopular = Boolean(ticket.isPopular) && !isSoldOut;
              const displayPrice = ticket.effectivePrice ?? ticket.price;
              const hasEarlyBird =
                ticket.earlyBirdPrice != null &&
                displayPrice < ticket.price &&
                !isSoldOut;

              let cardClass = 'ev-ticket-card';
              if (isSoldOut) cardClass += ' ev-ticket-card--soldout';
              else if (isPopular) cardClass += ' ev-ticket-card--popular';

              const isVipStyle = !isSoldOut && !isPopular && index >= 2;

              return (
                <article key={ticket._id || ticket.name} className={cardClass}>
                  {isPopular && (
                    <div className="ev-ticket-card__popular-bar">
                      <Sparkles size={13} aria-hidden="true" />
                      Most Popular
                    </div>
                  )}

                  {isSoldOut && (
                    <span className="ev-ticket-card__soldout-ribbon" aria-label="Sold Out">
                      Sold Out
                    </span>
                  )}

                  <div className="ev-ticket-card__body">
                    <h3 className="ev-ticket-card__name">{ticket.name}</h3>

                    <div className="ev-ticket-card__price-row">
                      <span className="ev-ticket-card__price">{formatINR(displayPrice)}</span>
                      {hasEarlyBird && (
                        <span className="ev-ticket-card__strike">{formatINR(ticket.price)}</span>
                      )}
                    </div>

                    <p className="ev-ticket-card__seats">
                      {isSoldOut
                        ? 'All seats claimed'
                        : `${seatsLeft.toLocaleString('en-IN')} seats left • +${ticket.gstPercent ?? 18}% GST`}
                    </p>

                    <div className="ev-ticket-card__includes">
                      <p className="ev-ticket-card__includes-title">Includes:</p>
                      <ul className="ev-ticket-card__features">
                        {(ticket.features || []).map((feat, i) => (
                          <li key={i} className="ev-ticket-card__feature">
                            <Check size={14} className="ev-ticket-card__check" aria-hidden="true" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={isSoldOut}
                      onClick={() => onSelectTicket?.(ticket)}
                      className={`ev-ticket-card__btn ${
                        isPopular
                          ? 'ev-ticket-card__btn--popular'
                          : isSoldOut
                            ? 'ev-ticket-card__btn--soldout'
                            : isVipStyle
                              ? 'ev-ticket-card__btn--dark'
                              : 'ev-ticket-card__btn--outline'
                      }`}
                    >
                      {isSoldOut ? 'Sold Out' : 'Buy Ticket'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

Tickets.propTypes = {
  tickets: PropTypes.array,
  content: PropTypes.object,
  onSelectTicket: PropTypes.func,
};

