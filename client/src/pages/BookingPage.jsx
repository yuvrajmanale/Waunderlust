import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axiosInstance.js";
import BookingForm from "../components/BookingForm.jsx";

function BookingPage() {
  const { listingId } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [blockedRanges, setBlockedRanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        const [listingResponse, availabilityResponse] = await Promise.all([
          api.get(`/listings/${listingId}`),
          api.get(`/bookings/listing/${listingId}/availability`),
        ]);
        setListing(listingResponse.data.listing);
        setBlockedRanges(availabilityResponse.data.blockedRanges || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load listing details.");
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [listingId]);

  const handleBooking = async (payload) => {
    setSaving(true);
    setError(null);
    try {
      const response = await api.post("/bookings", payload);
      setMessage(response.data.message ?? "Booking created successfully.");
      setBlockedRanges((prev) => [...prev, { checkIn: payload.checkIn, checkOut: payload.checkOut }]);
      setTimeout(() => navigate("/my-bookings"), 1200);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to complete booking.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="page-loading">Loading booking details...</div>;
  }

  if (error) {
    return <div className="page-error">{error}</div>;
  }

  return (
    <div className="page-content">
      {message && <div className="toast success">{message}</div>}
      {listing && (
        <BookingForm listing={listing} blockedRanges={blockedRanges} onSubmit={handleBooking} />
      )}
      {saving && <div className="page-loading">Submitting booking…</div>}
    </div>
  );
}

export default BookingPage;
