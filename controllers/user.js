const User = require("../models/user.js");


module.exports.renderSignup = (req, res) => {
  res.render("user/signup.ejs");
};



module.exports.signup = async (req, res) => {
  try {
    const { username, email, password } = req.body; 
    const newuser = new User({ username, email });
    const registeredUser = await User.register(newuser, password); 
    // console.log(registeredUser);
    req.login(registeredUser, (err) => {
      if (err) {
        return next (err);
      }
      req.flash("success", "Welcome to Waunderlust!");
    res.redirect("/listings");
    });

    
  } catch (err) {
    req.flash("error", err.message);
    res.redirect("/users/signup");
  }
};

module.exports.renderLoginForm = (req, res) => {
  res.render("user/login.ejs");
};


module.exports.login = async (req, res) => {

  req.flash("success", "Welcome to Waunderlust!");
  res.redirect(res.locals.redirectUrl || "/listings");

};


module.exports.logout = (req, res,next) => {
  req.logout((err) => {
    if (err) {  
      next(err);
      return;
    } 
    req.flash("success", "You have been logged out.");
    res.redirect("/listings");
  });
};