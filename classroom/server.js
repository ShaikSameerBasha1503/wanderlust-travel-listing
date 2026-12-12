const express = require("express");

const app = express();

const users = require("./routes/user.js");
const posts = require("./routes/post.js");
const session = require("express-session");

app.use(session({secret: "mysupersecretstring"}));

app.get("/test", (req, res) => {
    res.send("Test Successful");
});



// SERVER
app.listen(3000, () => {
    console.log("Listening on port 3000");
});