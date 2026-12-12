const express = require("express");
const app = express();

const mongoose = require("mongoose");
const path = require("path");

const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const ExpressError = require("./utils/ExpressError");

const listingRoutes = require("./routes/listing.js");
const reviewRoutes = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const session = require("express-session");
const flash = require("connect-flash");

const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";


// --------------------
// Database Connection
// --------------------

async function main() {
    await mongoose.connect(MONGO_URL);
}

main()
    .then(() => {
        console.log("Connected to DB");
    })
    .catch((err) => {
        console.log(err);
    });


// --------------------
// App Configuration
// --------------------

app.engine("ejs", ejsMate);

app.set("view engine", "ejs");

app.set("views", path.join(__dirname, "views"));


// --------------------
// Basic Middleware
// --------------------

app.use(express.urlencoded({ extended: true }));

app.use(express.json());

app.use(methodOverride("_method"));

app.use(express.static(path.join(__dirname, "public")));


// --------------------
// Session
// --------------------

const sessionOptions = {
    secret: "mysupersecretcode",
    resave: false,
    saveUninitialized: true,

    cookie: {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true
    }
};

app.use(session(sessionOptions));


// --------------------
// Flash
// --------------------

app.use(flash());


// --------------------
// Passport
// --------------------

app.use(passport.initialize());

app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());

passport.deserializeUser(User.deserializeUser());


// --------------------
// Global Variables for EJS
// --------------------

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");

    // Make logged-in user available in all EJS files
    res.locals.currentUser = req.user;

    next();
});


// --------------------
// Root Route
// --------------------

app.get("/", (req, res) => {
    res.send("Hi, I am Root");
});


// --------------------
// Routes
// --------------------

app.use("/listings", listingRoutes);

app.use("/listings/:id/reviews", reviewRoutes);

app.use("/", userRouter);


// --------------------
// 404 ERROR
// --------------------

app.all("/*splat", (req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
});


// --------------------
// ERROR HANDLING
// --------------------

app.use((err, req, res, next) => {
    const {
        statusCode = 500,
        message = "Something went wrong!"
    } = err;

    res.status(statusCode).render("error.ejs", {
        message
    });
});


// --------------------
// START SERVER
// --------------------

app.listen(8080, () => {
    console.log("Server is listening on port 8080");
});