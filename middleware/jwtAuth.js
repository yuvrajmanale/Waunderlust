const jwt = require("jsonwebtoken");
const ExpressError = require("../utils/ExpressError.js");
const User = require("../models/user.js");

const JWT_SECRET = process.env.JWT_SECRET || process.env.SECRET || "wandertoken";

exports.requireJwtAuth = async (req, res, next) => {
  const authorization = req.headers.authorization;
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return next(new ExpressError(401, "Authentication token is required."));
  }

  const token = authorization.split(" ")[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(payload.id);
    if (!user) {
      return next(new ExpressError(401, "Invalid authentication token."));
    }
    req.user = user;
    next();
  } catch (err) {
    return next(new ExpressError(401, "Invalid or expired authentication token."));
  }
};
