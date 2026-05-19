const jwt = require("jsonwebtoken");
const User = require("../models/user.js");
const ExpressError = require("../utils/ExpressError.js");

const JWT_SECRET = process.env.JWT_SECRET || process.env.SECRET || "wandertoken";
const JWT_EXPIRES_IN = "7d";

function signToken(user) {
  return jwt.sign(
    {
      id: user._id,
      username: user.username,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN },
  );
}

exports.signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      throw new ExpressError(400, "Username, email, and password are required.");
    }

    const newUser = new User({ username, email });
    const registeredUser = await User.register(newUser, password);
    const token = signToken(registeredUser);

    return res.status(201).json({
      user: {
        id: registeredUser._id,
        username: registeredUser.username,
        email: registeredUser.email,
      },
      token,
    });
  } catch (err) {
    if (err.name === "UserExistsError") {
      return next(new ExpressError(409, "Username already exists."));
    }
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      throw new ExpressError(400, "Username and password are required.");
    }

    const authenticate = User.authenticate();
    authenticate(username, password, (err, user, failure) => {
      if (err) {
        return next(err);
      }
      if (!user) {
        return next(new ExpressError(401, "Invalid username or password."));
      }
      const token = signToken(user);
      return res.json({
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
        },
        token,
      });
    });
  } catch (err) {
    next(err);
  }
};
