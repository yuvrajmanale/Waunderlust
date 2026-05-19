import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosInstance.js";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("wanderlust_token");
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchBookings = async () => {
      try {
        setLoading(true);
        const response = await api.get("/bookings/my");
        setBookings(response.data.bookings);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load bookings.");
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [navigate]);

  const handleCancel = async (id) => {
    try {
      await api.delete(`/bookings/${id}`);
      setBookings((prev) => prev.filter((booking) => booking._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to cancel booking.");
    }
  };

  if (loading) {
    return <div className="page-loading">Loading your bookings...</div>;
  }

  if (error) {
    return <div className="page-error">{error}</div>;
  }

  return (
    <div className="page-content">
      <h1>My Bookings</h1>
      {bookings.length === 0 ? (
        <div className="empty-state">You have no active bookings yet.</div>
      ) : (
        <div className="booking-grid">
          {bookings.map((booking) => (
            <div className="booking-card" key={booking._id}>
              <h3>{booking.listingId.title}</h3>
              <p>{booking.listingId.location}</p>
              <p>
                <strong>Dates:</strong>{" "}
                {new Date(booking.checkIn).toLocaleDateString()} - {new Date(booking.checkOut).toLocaleDateString()}
              </p>
              <p>
                <strong>Total Price:</strong> ${booking.totalPrice}
              </p>
              <button className="button danger" onClick={() => handleCancel(booking._id)}>
                Cancel booking
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookings;
