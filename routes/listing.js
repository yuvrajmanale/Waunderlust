const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const { isLoggedin } = require("../middleware.js");
const { isOwner, validateListing } = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer  = require('multer');
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage: storage });



// router
//   .route("/")
//   .get(wrapAsync(listingController.index))
//   .post(
//     // validateListing,
//     isLoggedin,
//     upload.single('listing[image]'),
//     validateListing,
//     wrapAsync(listingController.createListing),   
//    );



router
  .route("/")
  .get(wrapAsync(listingController.index))
  .post(
    isLoggedin,
    upload.single("image"),   // FIXED
    validateListing,
    wrapAsync(listingController.createListing)
  );
  
// route to create new listing
router.get("/new", isLoggedin, listingController.renderNewForm);

router
  .route("/:id")
  .get(wrapAsync(listingController.showListing))
  .put(
    isLoggedin,
    isOwner,
    upload.single("image"),
    validateListing,
    wrapAsync(listingController.updateListing),
  )
  .delete(isLoggedin, isOwner, wrapAsync(listingController.destroyListing));

// Edit Route
router.get(
  "/:id/edit",
  isLoggedin,
  isOwner,
  wrapAsync(listingController.renderEditForm),
);


// map route
const axios = require("axios");

router.post("/", async (req, res) => {
  let listing = new Listing(req.body.listing);

  let response = await axios.get("https://nominatim.openstreetmap.org/search", {
    params: {
      q: req.body.listing.location,
      format: "json"
    }
  });

  let lat = response.data[0].lat;
  let lng = response.data[0].lon;

  listing.geometry = {
    type: "Point",
    coordinates: [lng, lat]
  };

  await listing.save();
  res.redirect(`/listings/${listing._id}`);
});

module.exports = router;
