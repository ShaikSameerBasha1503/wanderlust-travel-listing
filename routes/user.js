const express = require("express");
const passport = require("passport");

const router = express.Router();

const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync");
const passportLocalMongoose = require("passport-local-mongoose");
const { saveReturnTo } = require("../views/middleware.js");

// Signup page
router.get("/signup", (req, res) => {
    res.render("users/signup.ejs");
});

// Signup
router.post("/signup", async (req, res) => {
    try {
        let { username, email, password } = req.body;

        const user = new User({
            username: username,
            email: email
        });

        const registeredUser = await User.register(user, password);

        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }

            req.flash("success", "Welcome to Wanderlust!");
            let redirectUrl = req.session.returnTo || "/listings";
            res.redirect(res.locals.returnTo || "/listings");
        });

    } catch (err) {
        req.flash("error", err.message);
        res.redirect("/signup");
    }
});

// Login page
router.get("/login", (req, res) => {
    res.render("users/login.ejs");
});

// Login
router.post(
    "/login",
    saveReturnTo,
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true
    }),
    (req, res) => {
        req.flash("success", "Welcome back to Wanderlust!");
        let redirectUrl = req.session.returnTo || "/listings";
        res.redirect(redirectUrl);
    }
);

router.get("/logout", (req, res) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "You have been logged out!");
        res.redirect("/listings");
    });
});

module.exports = router;