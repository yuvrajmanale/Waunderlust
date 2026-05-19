const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");

exports.getListingById = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id).select("title price location description image");
    if (!listing) {
      throw new ExpressError(404, "Listing not found.");
    }

    return res.json({ listing });
  } catch (err) {
    next(err);
  }
};
