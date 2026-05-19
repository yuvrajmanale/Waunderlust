const express = require("express");
const router = express.Router();
const listingsApiController = require("../../controllers/listingsApi");
const wrapAsync = require("../../utils/wrapAsync.js");

router.get("/:id", wrapAsync(listingsApiController.getListingById));

module.exports = router;
