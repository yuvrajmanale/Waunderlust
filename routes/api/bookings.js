const express = require("express");
const router = express.Router();
const Booking = require("../../models/booking");
const Listing = require("../../models/listing");

const requireAuth = (req, res, next) => {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ message: "Authentication required." });
  }
  next();
};

const validateDateRange = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) {
    return "checkIn and checkOut are required.";
  }
  if (new Date(checkIn) >= new Date(checkOut)) {
    return "checkIn must be before checkOut.";
  }
  return null;
};

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { listingId, checkIn, checkOut } = req.body;
    const validationError = validateDateRange(checkIn, checkOut);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found." });
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    const conflict = await Booking.findOne({
      listingId,
      checkIn: { $lt: checkOutDate },
      checkOut: { $gt: checkInDate },
    });

    if (conflict) {
      return res.status(409).json({ message: "Selected dates are already booked." });
    }

    const nights = Math.max(
      1,
      Math.ceil((checkOutDate.setHours(0, 0, 0, 0) - checkInDate.setHours(0, 0, 0, 0)) / (1000 * 60 * 60 * 24))
    );

    const booking = await Booking.create({
      userId: req.user._id,
      listingId,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      totalPrice: nights * listing.price,
    });

    return res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
});

router.get("/my", requireAuth, async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id }).populate("listingId", "title price");
    return res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }
    if (!booking.userId.equals(req.user._id)) {
      return res.status(403).json({ message: "Not authorized to cancel this booking." });
    }
    await booking.deleteOne();
    return res.json({ message: "Booking canceled." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
