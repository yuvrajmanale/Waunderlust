const mongoose = require('mongoose');
const Review = require('./review.js');
const Schema = mongoose.Schema;

const listingSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
        trim: true,
    },
    image: {
        url: String,
        filename: String,
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    category: {
        type: String,
        enum: [
          "trending",
          "rooms",
          "city",
          "mountains",
          "castles",
          "pools",
          "camping",
          "farms",
          "arctic",
          "domes",
          "boats",
        ],
        default: "rooms",
        lowercase: true,
        trim: true,
    },
    location: {
        type: String,
        required: true,
        trim: true,
    },
    country: {
      type: String,
      required: true,
      trim: true,
    },
    geometry: {
      type: {
        type: String,
        enum: ["Point"],
      },
      coordinates: [Number],
    },
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    reviews : [
        {
            type:Schema.Types.ObjectId,
            ref:"Review",
        },
    ],
});

listingSchema.index({ title: "text", location: "text", country: "text" });
listingSchema.index({ category: 1 });
listingSchema.index({ price: 1 });
listingSchema.index({ createdAt: -1 });

listingSchema.post("findOneAndDelete", async(listing) => {

 if(listing) {
    await Review.deleteMany({_id : {$in : listing.reviews}});
 }
})

const Listing = mongoose.model('Listing', listingSchema);

module.exports = Listing;