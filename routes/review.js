const express = require("express");
const router = express.Router({ mergeParams: true });

const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError");

const { reviewSchema } = require("../schema.js");

const Listing = require("../models/listing");
const Review = require("../models/review");

const { isLoggedIn } = require("../views/middleware.js");


// --------------------
// Validation Middleware
// --------------------

const validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);

    if (error) {
        throw new ExpressError(400, error.details[0].message);
    }

    next();
};


// --------------------
// Post Review Route
// --------------------

router.post(
    "/",
    isLoggedIn,
    validateReview,
    wrapAsync(async (req, res) => {

        console.log("Listing ID:", req.params.id);

        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        let newReview = new Review(req.body.review);
        newReview.author = req.user._id;

        listing.reviews.push(newReview);

        await newReview.save();
        await listing.save();

        req.flash("success", "Review added successfully!");

        res.redirect(`/listings/${listing._id}`);
    })
);


// --------------------
// Delete Review Route
// --------------------

router.delete(
    "/:reviewId",
    isLoggedIn,
    wrapAsync(async (req, res) => {

        const { id, reviewId } = req.params;

        await Listing.findByIdAndUpdate(id, {
            $pull: {
                reviews: reviewId
            }
        });

        await Review.findByIdAndDelete(reviewId);

        req.flash("success", "Review deleted successfully!");

        res.redirect(`/listings/${id}`);
    })
);


module.exports = router;