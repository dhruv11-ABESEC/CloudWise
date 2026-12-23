const express = require("express");
const { randomUUID } = require("crypto");

const { pool } = require("../config/database");

const calculateCosts = require("../services/costCalculator");
const getRecommendation = require("../services/recommendation");
const simulateScaling = require("../services/scaling");

const router = express.Router();

function validateWorkload(workload) {
    if (!workload || typeof workload !== "object") {
        return "Invalid workload.";
    }

    if (
        !Number.isInteger(workload.users) ||
        workload.users < 1 ||
        !Number.isFinite(workload.storage) ||
        workload.storage < 0 ||
        !Number.isFinite(workload.transfer) ||
        workload.transfer < 0
    ) {
        return "Enter valid users, storage and transfer values.";
    }

    if (
        !["yes", "no"].includes(workload.osControl) ||
        !["yes", "no"].includes(workload.campusData)
    ) {
        return "OS control and campus data must be yes or no.";
    }

    if (
        !Array.isArray(workload.traffic) ||
        workload.traffic.length !== 24 ||
        workload.traffic.some(value =>
            !Number.isFinite(value) || value < 0
        )
    ) {
        return "Traffic must contain exactly 24 non-negative values.";
    }

    return null;
}

// Save a scenario
router.post("/", async (req, res) => {
    try {
        const workload = req.body;
        const validationError = validateWorkload(workload);

        if (validationError) {
            return res.status(400).json({
                success: false,
                error: validationError
            });
        }

        const results = {
            costs: calculateCosts(workload),
            recommendation: getRecommendation(workload),
            scaling: simulateScaling(workload.traffic)
        };

        const id = randomUUID();

        await pool.query(
            `INSERT INTO scenarios (id, workload, results)
             VALUES ($1, $2, $3)`,
            [
                id,
                JSON.stringify(workload),
                JSON.stringify(results)
            ]
        );

        res.status(201).json({
            success: true,
            message: "Scenario saved successfully.",
            id,
            url: `/scenario/${id}`
        });

    } catch (error) {
        console.error("Save scenario error:", error);

        res.status(500).json({
            success: false,
            error: "Could not save scenario."
        });
    }
});

// Retrieve a saved scenario
router.get("/:id", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM scenarios WHERE id = $1",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: "Scenario not found."
            });
        }

        res.json({
            success: true,
            scenario: result.rows[0]
        });

    } catch (error) {
        console.error("Get scenario error:", error);

        res.status(500).json({
            success: false,
            error: "Could not retrieve scenario."
        });
    }
});

module.exports = router;