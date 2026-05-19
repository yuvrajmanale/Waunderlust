const Booking = require("../models/booking");
const Listing = require("../models/listing");
const ExpressError = require("../utils/ExpressError.js");

const millisecondsPerDay = 1000 * 60 * 60 * 24;

function calculateNightCount(checkIn, checkOut) {
  const diff = checkOut.setHours(0, 0, 0, 0) - checkIn.setHours(0, 0, 0, 0);
  return Math.max(1, Math.ceil(diff / millisecondsPerDay));
}

function buildDateRangeError(checkIn, checkOut) {
  if (!checkIn || !checkOut) {
    return "Both check-in and check-out dates are required.";
  }
  if (checkIn >= checkOut) {
    return "Check-in date must be before check-out date.";
  }
  return null;
}

exports.createBooking = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { listingId, checkIn, checkOut } = req.body;

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    const validationError = buildDateRangeError(checkInDate, checkOutDate);
    if (validationError) {
      throw new ExpressError(400, validationError);
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      throw new ExpressError(404, "Booking failed because listing was not found.");
    }

    const conflict = await Booking.findOne({
      listingId,
      checkIn: { $lt: checkOutDate },
      checkOut: { $gt: checkInDate },
    });

    if (conflict) {
      throw new ExpressError(409, "The selected dates are already booked for this listing.");
    }

    const nights = calculateNightCount(checkInDate, checkOutDate);
    const totalPrice = nights * listing.price;

    const booking = await Booking.create({
      userId,
      listingId,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      totalPrice,
    });

    return res.status(201).json({
      booking,
      message: "Booking created successfully.",
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate("listingId", "title price location image")
      .sort({ createdAt: -1 });

    return res.json({ bookings });
  } catch (err) {
    next(err);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      throw new ExpressError(404, "Booking not found.");
    }
    if (!booking.userId.equals(req.user._id)) {
      throw new ExpressError(403, "You are not authorized to cancel this booking.");
    }

    await booking.deleteOne();
    return res.json({ message: "Booking canceled successfully." });
  } catch (err) {
    next(err);
  }
};

exports.getListingAvailability = async (req, res, next) => {
  try {
    const listingId = req.params.listingId;
    const listing = await Listing.findById(listingId).select("title price");
    if (!listing) {
      throw new ExpressError(404, "Listing not found.");
    }

    const bookings = await Booking.find({ listingId }).sort({ checkIn: 1 });
    const blockedRanges = bookings.map((booking) => ({
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
    }));

    return res.json({
      listing,
      blockedRanges,
    });
  } catch (err) {
    next(err);
  }
};
