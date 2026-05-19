import { useMemo, useState } from "react";

function BookingForm({ listing, blockedRanges, onSubmit }) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [error, setError] = useState(null);

  const selectedNights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const inDate = new Date(checkIn);
    const outDate = new Date(checkOut);
    const diff = (outDate - inDate) / (1000 * 60 * 60 * 24);
    return diff > 0 ? diff : 0;
  }, [checkIn, checkOut]);

  const totalPrice = selectedNights * listing.price;

  const hasOverlap = () => {
    if (!checkIn || !checkOut) return false;
    const requestedStart = new Date(checkIn);
    const requestedEnd = new Date(checkOut);
    return blockedRanges.some((range) => {
      const blockedStart = new Date(range.checkIn);
      const blockedEnd = new Date(range.checkOut);
      return requestedStart < blockedEnd && requestedEnd > blockedStart;
    });
  };

  const blockedText = blockedRanges.length
    ? blockedRanges.map((range) => {
        const start = new Date(range.checkIn).toLocaleDateString();
        const end = new Date(range.checkOut).toLocaleDateString();
        return `${start} → ${end}`;
      })
    : ["No blocked dates yet."];

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);

    if (!checkIn || !checkOut) {
      setError("Please choose both check-in and check-out dates.");
      return;
    }
    if (new Date(checkIn) >= new Date(checkOut)) {
      setError("Check-out must be after check-in.");
      return;
    }
    if (hasOverlap()) {
      setError("Selected dates conflict with existing bookings.");
      return;
    }

    await onSubmit({ listingId: listing._id, checkIn, checkOut });
  };

  return (
    <section className="booking-form-card">
      <h2>{listing.title}</h2>
      <p>{listing.location}</p>
      <div className="booking-summary">
        <div>
          <strong>Price per night:</strong> ${listing.price}
        </div>
        <div>
          <strong>Selected nights:</strong> {selectedNights}
        </div>
        <div>
          <strong>Total price:</strong> ${selectedNights > 0 ? totalPrice : 0}
        </div>
      </div>

      <form className="booking-form" onSubmit={handleSubmit}>
        <label>
          Check-in
          <input
            type="date"
            value={checkIn}
            onChange={(event) => setCheckIn(event.target.value)}
          />
        </label>

        <label>
          Check-out
          <input
            type="date"
            value={checkOut}
            onChange={(event) => setCheckOut(event.target.value)}
          />
        </label>

        {error && <div className="form-error">{error}</div>}

        <button type="submit" className="button primary" disabled={hasOverlap() || !checkIn || !checkOut}>
          Confirm booking
        </button>
      </form>

      <div className="blocked-dates">
        <h3>Booked dates</h3>
        <ul>
          {blockedText.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default BookingForm;
