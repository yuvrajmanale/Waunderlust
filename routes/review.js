const express = require("express");
const router = express.Router({mergeParams: true});
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const { validateReview } = require("../middleware.js");
const { isLoggedin } = require("../middleware.js");
const { isreviewAuthor } = require("../middleware.js");
const reviews = require("../controllers/reviews.js");

// Reviews  post Route
router.post(
  "/",
  isLoggedin,
  validateReview,
  wrapAsync(reviews.createReview),
);

// Delete reviews route
router.delete(
  "/:reviewId",
  isLoggedin,
  isreviewAuthor,
  wrapAsync(reviews.destroyReview),
);

   

module.exports = router;
