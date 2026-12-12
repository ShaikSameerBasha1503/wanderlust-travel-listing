const express = require("express");
const router = express.Router();


// Index - Posts
router.get("/", (req, res) => {
    res.send("Get for posts");
});

// Show - Posts
router.get("/:id", (req, res) => {
    res.send(`Get for post with id ${req.params.id}`);
});

// Post - Posts
router.post("/", (req, res) => {
    res.send("Post for posts");
});

// Delete - Posts
router.delete("/:id", (req, res) => {
    res.send(`Delete for post with id ${req.params.id}`);
});

module.exports = router;