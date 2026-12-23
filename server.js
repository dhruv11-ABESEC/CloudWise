require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const { initializeDatabase } = require("./src/config/database");

const app = express();

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (req, res) => {
    res.json({
        status: "OK",
        project: "CloudWise",
        roll_no: "2500320100458",
        problem: 2
    });
});

const estimateRoutes = require("./src/routes/estimateRoutes");
const scenarioRoutes = require("./src/routes/scenarioRoutes");
const compareRoutes = require("./src/routes/compareRoutes");

app.use("/api/estimate", estimateRoutes);
app.use("/api/scenarios", scenarioRoutes);
app.use("/api/compare", compareRoutes);

app.get("/scenario/:id", (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "index.html")
    );
});

const PORT = process.env.PORT || 3000;

initializeDatabase()
    .then(() => {
      app.listen(PORT, "0.0.0.0", () => {
            console.log(`CloudWise running on port ${PORT}`);
        });
    })
    .catch(error => {
        console.error("Database connection failed:", error);
        process.exit(1);
    });