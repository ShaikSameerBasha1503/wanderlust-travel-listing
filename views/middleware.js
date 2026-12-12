const Listing = require("../models/listing");
const ExpressError = require("../utils/ExpressError");

const { listingSchema,reviewSchema } = require("../schema.js");

// --------------------
// CHECK LOGIN
// --------------------

module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.returnTo = req.originalUrl;

        req.flash("error", "You must be logged in to do that!");

        return res.redirect("/login");
    }

    next();
};


// --------------------
// SAVE RETURN URL
// --------------------

module.exports.saveReturnTo = (req, res, next) => {
    if (req.session.returnTo) {
        res.locals.returnTo = req.session.returnTo;
    }

    next();
};


// --------------------
// CHECK OWNER
// --------------------

module.exports.isOwner = async (req, res, next) => {
    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }

    if (!listing.owner.equals(req.user._id)) {
        req.flash("error", "You are not the owner of this listing!");
        return res.redirect(`/listings/${id}`);
    }

    next();
};


module.exports.validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);

    if (error) {
        throw new ExpressError(400, error.details[0].message);
    }

    next();
};
