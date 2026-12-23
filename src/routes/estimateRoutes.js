const express = require("express");

const calculateCosts = require("../services/costCalculator");
const getRecommendation = require("../services/recommendation");
const simulateScaling = require("../services/scaling");

const router = express.Router();

router.post("/", (req, res) => {
    try {
        const {
            users,
            storage,
            transfer,
            osControl,
            campusData,
            traffic
        } = req.body;

        if (
            !Number.isInteger(users) || users < 1 ||
            !Number.isFinite(storage) || storage < 0 ||
            !Number.isFinite(transfer) || transfer < 0
        ) {
            return res.status(400).json({
                success: false,
                error: "Enter valid users, storage and transfer values."
            });
        }

        if (
            !["yes", "no"].includes(osControl) ||
            !["yes", "no"].includes(campusData)
        ) {
            return res.status(400).json({
                success: false,
                error: "OS control and campus data must be yes or no."
            });
        }

        if (
            !Array.isArray(traffic) ||
            traffic.length !== 24 ||
            traffic.some(value =>
                !Number.isFinite(value) || value < 0
            )
        ) {
            return res.status(400).json({
                success: false,
                error: "Traffic must contain exactly 24 non-negative numbers."
            });
        }

        const costs = calculateCosts(req.body);
        const recommendation = getRecommendation(req.body);
        const scaling = simulateScaling(traffic);

        res.json({
            success: true,
            costs,
            recommendation,
            scaling
        });

    } catch (error) {
        console.error("Estimate error:", error);

        res.status(500).json({
            success: false,
            error: "Could not calculate estimate."
        });
    }
});

module.exports = router;