require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");

const app = express();
connectDB();

app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/analyze", require("./routes/analysisRoutes"));

app.listen(3000, () => console.log("Server running"));
