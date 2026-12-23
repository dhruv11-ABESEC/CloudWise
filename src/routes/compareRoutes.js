const express = require("express");
const { pool } = require("../config/database");

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const { id1, id2 } = req.query;

        if (!id1 || !id2 || id1 === id2) {
            return res.status(400).json({
                success: false,
                error: "Provide two different scenario IDs."
            });
        }

        const result = await pool.query(
            `SELECT id, workload, results
             FROM scenarios
             WHERE id = ANY($1::text[])`,
            [[id1, id2]]
        );

        if (result.rows.length !== 2) {
            return res.status(404).json({
                success: false,
                error: "One or both scenarios were not found."
            });
        }

        res.json({
            success: true,
            scenarios: result.rows
        });

    } catch (error) {
        console.error("Comparison error:", error);

        res.status(500).json({
            success: false,
            error: "Could not compare scenarios."
        });
    }
});

module.exports = router;