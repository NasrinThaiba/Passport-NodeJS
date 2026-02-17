const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const passport = require("./passport");
const mongoose = require("mongoose");
const User = require("./models/User");

require("dotenv").config();

const app = express();

const DB_URL = process.env.DB_URL;
const PORT = process.env.PORT;
const secretKey = process.env.Secret_key;

mongoose.connect(DB_URL)
.then(() => console.log(" DB connected successfully!"))
.catch((err) => console.log("Mongoose Error", err));


app.set("view engine", "ejs");

app.use(express.static("public"));

app.use(express.urlencoded({extended : true}));

app.use(session({
    secret : secretKey,
    resave : false,
    saveUninitialized : false,
}))

app.use(passport.initialize());
app.use(passport.session());

app.use((req, res, next) => {
    res.locals.user = req.user;
    next();
})

app.get("/register", (req, res) => {
    res.render("register")
})

app.post("/register", async (req, res) => {
    const {username, password} = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
        username,
        password : hashedPassword,
    })
    await user.save()
    res.redirect("/login")
})

app.get("/login", (req, res) => {
    res.render("login")
})

app.post("/login", passport.authenticate("local", {
    successRedirect : "/dashboard",
    failureRedirect : "/login"
}))

function isLoggedIn(req, res, next) {
    if(req.isAuthenticated()){
        return next()
    }
    res.redirect("/login")
}

app.get("/dashboard", isLoggedIn, (req, res) => {
    res.render("dashboard")
})

app.get("/logout", (req, res, next) => {
    req.logout(err => {
        if(err) return next(err);
        res.redirect("/login")
    })
})

app.listen(PORT, () => {
    console.log(`Server running on PORT : ${PORT}`)
})