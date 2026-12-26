
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Existing Models
const { HoldingsModel } = require("./model/HoldingsModel");
const { PositionsModel } = require("./model/PositionsModel");
const { OrdersModel } = require("./model/OrdersModel");

// Authentication Model
const UserModel = require("./model/userModel");

const PORT = process.env.PORT || process.env.port || 3002;
const uri = process.env.MONGO_URL;

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());


// ===================================
// SIGNUP API
// ===================================

app.post("/signup", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const existingUser = await UserModel.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const newUser = new UserModel({
            username,
            email,
            password
        });

        await newUser.save();

        res.status(201).json({
            message: "Signup successful!"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Signup failed"
        });
    }
});


// ===================================
// LOGIN API
// ===================================

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await UserModel.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid password"
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful!",
            token: token,
            username: user.username
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Login failed"
        });
    }
});


// ===================================
// HOLDINGS API
// ===================================

app.get("/allHoldings", async (req, res) => {
    try {
        const allHoldings = await HoldingsModel.find({});
        res.json(allHoldings);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Unable to fetch holdings"
        });
    }
});


// ===================================
// POSITIONS API
// ===================================

app.get("/allPositions", async (req, res) => {
    try {
        const allPositions = await PositionsModel.find({});
        res.json(allPositions);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Unable to fetch positions"
        });
    }
});


// ===================================
// NEW ORDER API
// ===================================

app.post("/newOrder", async (req, res) => {
    try {
        const newOrder = new OrdersModel({
            name: req.body.name,
            qty: req.body.qty,
            price: req.body.price,
            mode: req.body.mode,
        });

        await newOrder.save();

        res.send("Order saved!");

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Unable to save order"
        });
    }
});


// ===================================
// DATABASE CONNECTION & SERVER
// ===================================

const startServer = async () => {
    try {
        await mongoose.connect(uri);

        console.log("DB connected!");

        app.listen(PORT, () => {
            console.log(`App started on port ${PORT}`);
        });

    } catch (error) {
        console.log("Database connection failed:", error);
    }
};

startServer();
