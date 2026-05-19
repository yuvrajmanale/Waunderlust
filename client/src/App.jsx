import { useState, useEffect } from "react";
import { Link, Route, Routes, useNavigate } from "react-router-dom";
import BookingPage from "./pages/BookingPage.jsx";
import MyBookings from "./pages/MyBookings.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";

function App() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("wanderlust_token");
    const username = localStorage.getItem("wanderlust_username");
    if (token && username) {
      setUser({ username, token });
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("wanderlust_token");
    localStorage.removeItem("wanderlust_username");
    setUser(null);
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">Wanderlust</div>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/my-bookings">My Bookings</Link>
          {user ? (
            <button className="link-button" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Signup</Link>
            </>
          )}
        </nav>
      </header>

      <main className="app-main">
        <Routes>
          <Route
            path="/"
            element={
              <div className="welcome-card">
                <h1>Book your next stay with Wanderlust</h1>
                <p>
                  Use <strong>Booking</strong> and <strong>My Bookings</strong> to manage reservations across properties.
                </p>
                <div className="button-grid">
                  <Link className="button" to="/my-bookings">
                    View My Bookings
                  </Link>
                  <Link className="button" to="/login">
                    Sign in to book
                  </Link>
                </div>
              </div>
            }
          />
          <Route path="/book/:listingId" element={<BookingPage />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/login" element={<Login onLogin={setUser} />} />
          <Route path="/signup" element={<Signup onSignup={setUser} />} />
          <Route path="*" element={<div>Page not found</div>} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
