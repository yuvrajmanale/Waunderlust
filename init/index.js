const mongoose = require('mongoose');
const initData  = require('./data.js');
const Listing = require("../models/Listing.js");


const MONGO_URI = 'mongodb://localhost:27017/wanderlust';

main().then(()=> {
    console.log("Connected to MongoDB");
}).catch((err) => {
    console.error( err);
});

async function main() {
    await mongoose.connect(MONGO_URI);
}

const initDB = async () => {
   await  Listing.deleteMany({});
   initData.data = initData.data.map((obj) => ({...obj, owner: "69e61413c9bbefe5971b203d"}));
   await Listing.insertMany(initData.data);
   console.log("data was initializes")
};

initDB();