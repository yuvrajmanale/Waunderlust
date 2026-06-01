// const Joi = require('joi');
// const review = require('./models/review');

// module.exports.listingSchema  = Joi.object ({
//     listing : Joi.object({
//         title :Joi.string().required(),
//          description :Joi.string().required(),
//           location :Joi.string().required(),
//            country :Joi.string().required(),
//             price :Joi.number().required().min(0),
//             image : Joi.string().allow("", null)
//     }).required()
// });

// const Joi = require('joi');

// module.exports.listingSchema = Joi.object({
//     listing: Joi.object({
//         title: Joi.string().required(),
//         description: Joi.string().required(),
//         location: Joi.string().required(),
//         country: Joi.string().required(),
//         price: Joi.number().required().min(0),

//         image: Joi.object({
//             url: Joi.string().allow("", null),
//             filename: Joi.string().allow("", null)
//         }).optional()

//     }).required()
// });

// module.exports.reviewSchema  = Joi.object({
//     review: Joi.object({
//         rating: Joi.number().required().min(1).max(5),
//         comment: Joi.string().required()
//     }).required()
// })


// const Joi = require('joi');
// const review = require('./models/review');

// module.exports.listingSchema  = Joi.object ({
//     listing : Joi.object({
//         title : Joi.string().required(),
//         description : Joi.string().required(),
//         location : Joi.string().required(),
//         country : Joi.string().required(),
//         price : Joi.number().required().min(0),

//         // ✅ FIXED HERE
//         image : Joi.object({
//             url: Joi.string().allow("", null),
//             filename: Joi.string().allow("", null)
//         }).required()

//     }).required()
// });

// module.exports.reviewSchema  = Joi.object({
//     review: Joi.object({
//         rating: Joi.number().required().min(1).max(5),
//         comment: Joi.string().required()
//     }).required()
// });


// const Joi = require("joi");

// module.exports.listingSchema  = Joi.object ({
//   listing : Joi.object({
//     title : Joi.string().required(),
//     description : Joi.string().required(),
//     location : Joi.string().required(),
//     country : Joi.string().required(),
//     price : Joi.number().required().min(0)
//   }).required()
// });

const Joi = require("joi");

const listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().trim().required(),
    description: Joi.string().trim().required(),
    location: Joi.string().trim().required(),
    country: Joi.string().trim().required(),
    category: Joi.string()
      .valid(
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
        "boats"
      )
      .default("rooms"),
    price: Joi.number().required().min(0),
  }).required(),
});

const reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().required().min(1).max(5),
    comment: Joi.string().required()
  }).required()
});

module.exports = { listingSchema, reviewSchema };