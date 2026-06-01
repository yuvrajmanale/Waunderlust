const Listing = require("../models/listing.js");
const axios = require("axios");

const categories = [
  { id: "trending", label: "Trending", icon: "fa-fire" },
  { id: "rooms", label: "Rooms", icon: "fa-bed" },
  { id: "city", label: "Iconic Cities", icon: "fa-city" },
  { id: "mountains", label: "Mountains", icon: "fa-mountain" },
  { id: "castles", label: "Castles", icon: "fa-fort-awesome" },
  { id: "pools", label: "Amazing pools", icon: "fa-person-swimming" },
  { id: "camping", label: "Camping", icon: "fa-campground" },
  { id: "farms", label: "Farms", icon: "fa-cow" },
  { id: "arctic", label: "Arctic", icon: "fa-galactic-republic" },
  { id: "domes", label: "Domes", icon: "fa-igloo" },
  { id: "boats", label: "Boats", icon: "fa-sailboat" },
];

async function getCoords(location, country) {
  const normalizedLocation = location?.toString().trim();
  const normalizedCountry = country?.toString().trim();
  if (!normalizedLocation) return null;

  const trySearch = async (query) => {
    try {
      const response = await axios.get("https://nominatim.openstreetmap.org/search", {
        params: { q: query, format: "json", limit: 1 },
        headers: {
          "User-Agent": "Waunderlust/1.0 (contact@example.com)",
          Accept: "application/json",
        },
        timeout: 10000,
      });
      if (!response.data || !response.data.length) return null;
      const result = response.data[0];
      return { lat: Number(result.lat), lng: Number(result.lon) };
    } catch (error) {
      return null;
    }
  };

  const queryWithCountry = normalizedCountry ? `${normalizedLocation}, ${normalizedCountry}` : normalizedLocation;
  const coords = await trySearch(queryWithCountry);
  if (coords) return coords;
  if (normalizedCountry) {
    return await trySearch(normalizedLocation);
  }
  return null;
}

async function geocodeListing(listingId, location, country) {
  const coords = await getCoords(location, country);
  if (!coords) return;

  try {
    await Listing.findByIdAndUpdate(listingId, {
      geometry: {
        type: "Point",
        coordinates: [coords.lng, coords.lat],
      },
    });
  } catch (error) {
    console.error("Background geocoding failed for listing", listingId, error);
  }
}


module.exports.index = async (req, res) => {
  const { category, search, priceMin, priceMax, sort, page, limit } = req.query;
  const filter = {};

  if (category) {
    filter.category = category.toString().trim().toLowerCase();
  }

  if (search) {
    filter.$text = { $search: search.toString().trim() };
  }

  if (priceMin || priceMax) {
    filter.price = {};
    if (priceMin) filter.price.$gte = Number(priceMin);
    if (priceMax) filter.price.$lte = Number(priceMax);
  }

  const pageNumber = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNumber - 1) * pageSize;

  const sortOrder = sort || "latest";
  const sortCriteria =
    sortOrder === "low-to-high"
      ? { price: 1 }
      : sortOrder === "high-to-low"
      ? { price: -1 }
      : { createdAt: -1 };

  const totalListings = await Listing.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(totalListings / pageSize));

  const allListings = await Listing.find(filter)
    .sort(sortCriteria)
    .skip(skip)
    .limit(pageSize)
    .populate("owner", "username email")
    .lean();

  res.render("listings/index.ejs", {
    pageTitle: "Explore Listings",
    allListings,
    categories,
    activeCategory: category || "",
    searchQuery: search || "",
    priceMin: priceMin || "",
    priceMax: priceMax || "",
    sortOrder,
    currentPage: pageNumber,
    totalPages,
    pageSize,
  });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs", { pageTitle: "Create Listing", categories, listing: {} });
};

module.exports.showListing = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Listing not found");
    return res.redirect("/listings");
  }
  res.render("listings/show.ejs", { pageTitle: listing.title, listing });
};

module.exports.createListing = async (req, res) => {
  if (!req.file) {
    req.flash("error", "Image is required.");
    return res.redirect("/listings/new");
  }

  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = { url: req.file.path, filename: req.file.filename };

  await newListing.save();

  req.flash("success", "Listing created successfully.");
  res.redirect(`/listings/${newListing._id}`);

  setImmediate(() => {
    void geocodeListing(newListing._id, req.body.listing.location, req.body.listing.country);
  });
};





module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing not found");
    return res.redirect("/listings");
  }
  res.render("listings/edit.ejs", { listing, categories });
};

module.exports.updateListing = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing not found");
    return res.redirect("/listings");
  }

  listing.set(req.body.listing);
  if (req.file) {
    listing.image = { url: req.file.path, filename: req.file.filename };
  }
  await listing.save();
  req.flash("success", "Listing updated successfully.");
  res.redirect(`/listings/${listing._id}`);
};

module.exports.destroyListing = async (req, res) => {
  const { id } = req.params;
  await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing deleted successfully.");
  res.redirect("/listings");
};

    