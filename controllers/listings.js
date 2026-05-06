const Listing = require("../models/listing.js");
const axios = require("axios");
const { isLoggedin } = require("../middleware.js");
const { isOwner,validateListing } = require("../middleware.js");    



// ✅ ONE geocoding function
async function getCoords(location) {
  return {
    lat: 18.4088,
     lng: 76.5604
  };
}


module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
  };

  module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
      .populate({ path: "reviews", populate: { path: "author" } })
      .populate("owner");
    if (!listing) {
      req.flash("error", "Listing you requested for does not exist");
      res.redirect("/listing");
    }
    res.render("listings/show.ejs", { listing });
  };

// module.exports.createListing = async (req, res) => {

//   let url = req.file.path;
//   let filename = req.file.filename;
//   // console.log(url,"...", filename);
//      const newListing = new Listing(req.body.listing);
//      newListing.owner = req.user._id;
//       newListing.image = { url, filename };
//       // console.log(req.file);
//      await newListing.save();
//     req.flash("success", "New Listing Created");
//     res.redirect("/listings");
//   };

// CREATE
module.exports.createListing = async (req, res) => {
  try {
    // ❌ prevent crash if no image
    if (!req.file) {
      req.flash("error", "Image is required");
      return res.redirect("/listings/new");
    }

    const coords = await getCoords(req.body.listing.location);

    if (!coords) {
      req.flash("error", "Invalid location");
      return res.redirect("/listings/new");
    }

    let url = req.file.path;
    let filename = req.file.filename;

    const newListing = new Listing(req.body.listing);

    newListing.owner = req.user._id;
    newListing.image = { url, filename };

    newListing.geometry = {
      type: "Point",
      coordinates: [coords.lng, coords.lat] // [lng, lat]
    };

    await newListing.save();

    req.flash("success", "New Listing Created");
    res.redirect(`/listings/${newListing._id}`);

  } catch (err) {
    console.log(err);
    req.flash("error", "Something went wrong");
    res.redirect("/listings/new");
  }
};





  module.exports.renderEditForm = async (req, res) => {
      let { id } = req.params;
      const listing = await Listing.findById(id);
      if (!listing) {
        req.flash("error", "Listing you requested for does not exist");
        res.redirect("/listing");
      }
      res.render("listings/edit.ejs", { listing });
    };

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });
      
    if (typeof req.file !== "undefined") {
         let url = req.file.path;
  let filename = req.file.filename;
   listing.image = { url, filename };
    await listing.save();
    }
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${listing._id}`);
  };

module.exports.deleteListing = async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
  };


  module.exports.destroyListing = async (req, res) => {
      let { id } = req.params;
      await Listing.findByIdAndDelete(id);
      req.flash("success", "Listing Deleted!");
      res.redirect("/listings");
    };

    