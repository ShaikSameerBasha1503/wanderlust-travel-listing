const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError");

const { listingSchema } = require("../schema.js");
const Listing = require("../models/listing");

const { isLoggedIn, isOwner } = require("../views/middleware.js");


// --------------------
// VALIDATE LISTING
// --------------------

const validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);

    if (error) {
        throw new ExpressError(400, error.details[0].message);
    }

    next();
};


// --------------------
// INDEX ROUTE
// GET /listings
// --------------------

router.get(
    "/",
    wrapAsync(async (req, res) => {
        const allListings = await Listing.find({});

        res.render("listings/index.ejs", {
            allListings
        });
    })
);


// --------------------
// NEW ROUTE
// GET /listings/new
// --------------------

router.get(
    "/new",
    isLoggedIn,
    (req, res) => {
        res.render("listings/new.ejs");
    }
);


// --------------------
// CREATE ROUTE
// POST /listings
// --------------------

router.post(
    "/",
    isLoggedIn,
    validateListing,

    wrapAsync(async (req, res) => {
        const newListing = new Listing(req.body.listing);

        // Set logged-in user as owner
        newListing.owner = req.user._id;

        // Default image
        if (
            !newListing.image.url ||
            newListing.image.url.trim() === ""
        ) {
            newListing.image.url =
                "https://img.freepik.com/premium-photo/beach-with-coconut-tree-sunset_862994-4645.jpg?w=2000";
        }

        await newListing.save();

        req.flash("success", "New listing created!");

        res.redirect("/listings");
    })
);


// --------------------
// EDIT ROUTE
// GET /listings/:id/edit
// --------------------

router.get(
    "/:id/edit",
    isLoggedIn,
    isOwner,

    wrapAsync(async (req, res) => {
        const { id } = req.params;

        const listing = await Listing.findById(id);

        res.render("listings/edit.ejs", {
            listing
        });
    })
);


// --------------------
// UPDATE ROUTE
// PUT /listings/:id
// --------------------

router.put(
    "/:id",
    isLoggedIn,
    isOwner,
    validateListing,

    wrapAsync(async (req, res) => {
        const { id } = req.params;

        await Listing.findByIdAndUpdate(
            id,
            {
                ...req.body.listing
            },
            {
                runValidators: true
            }
        );

        req.flash(
            "success",
            "Listing updated successfully!"
        );

        res.redirect(`/listings/${id}`);
    })
);


// --------------------
// DELETE ROUTE
// DELETE /listings/:id
// --------------------

router.delete(
    "/:id",
    isLoggedIn,
    isOwner,

    wrapAsync(async (req, res) => {
        const { id } = req.params;

        await Listing.findByIdAndDelete(id);

        req.flash(
            "success",
            "Listing deleted successfully!"
        );

        res.redirect("/listings");
    })
);


// --------------------
// SHOW ROUTE
// GET /listings/:id
// --------------------

router.get(
    "/:id",

    wrapAsync(async (req, res) => {
        const { id } = req.params;

        const listing = await Listing.findById(id)
            .populate({ path: "reviews" })
            .populate({ path: "owner" });

        if (!listing) {
            req.flash("error", "Listing not found!");

            return res.redirect("/listings");
        }

        res.render("listings/show.ejs", {
            listing
        });
    })
);


module.exports = router;