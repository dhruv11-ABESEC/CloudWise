let currentWorkload = null;
let currentResults = null;

let trafficChart = null;
let scalingChart = null;

const collegeTraffic = [
    20, 15, 10, 10, 15, 25,
    50, 100, 180, 250, 300, 350,
    380, 350, 300, 280, 250, 220,
    180, 140, 100, 70, 40, 25
];

const foodTraffic = [
    20, 15, 10, 10, 15, 20,
    30, 50, 80, 100, 150, 250,
    350, 400, 350, 250, 200, 250,
    350, 400, 380, 250, 120, 50
];

const form = document.getElementById("workloadForm");

const templateSelect =
    document.getElementById("trafficTemplate");

const customTraffic =
    document.getElementById("customTraffic");

templateSelect.addEventListener("change", () => {
    customTraffic.disabled =
        templateSelect.value !== "custom";
});

function getTraffic() {
    const selected = templateSelect.value;

    if (selected === "college") {
        return collegeTraffic;
    }

    if (selected === "food") {
        return foodTraffic;
    }

    const text = customTraffic.value.trim();

    if (!text) {
        throw new Error("Enter your 24 traffic values.");
    }

    const values = text.split(",").map(value => {
        const trimmed = value.trim();

        if (trimmed === "") {
            return NaN;
        }

        return Number(trimmed);
    });

    if (
        values.length !== 24 ||
        values.some(value =>
            !Number.isFinite(value) || value < 0
        )
    ) {
        throw new Error(
            "Custom traffic must contain exactly 24 non-negative numbers."
        );
    }

    return values;
}

function formatMoney(value) {
    return "₹" + Number(value).toLocaleString("en-IN");
}

function showCosts(costs) {
    const table = document.getElementById("costTable");

    const models = [
        ["On-demand IaaS", costs.onDemandIaaS],
        ["Reserved IaaS", costs.reservedIaaS],
        ["PaaS", costs.paas],
        ["SaaS", costs.saas],
        ["On-premise", costs.onPremise]
    ];

    table.innerHTML = models.map(([name, cost]) => `
        <tr>
            <td>${name}</td>
            <td>${formatMoney(cost.compute)}</td>
            <td>${formatMoney(cost.storage)}</td>
            <td>${formatMoney(cost.transfer)}</td>
            <td><strong>${formatMoney(cost.total)}</strong></td>
        </tr>
    `).join("");

    const lowest = models.reduce((best, item) =>
        item[1].total < best[1].total ? item : best
    );

    document.getElementById("lowestCost").textContent =
        formatMoney(lowest[1].total) + " (" + lowest[0] + ")";
}

function showRecommendation(recommendation) {
    document.getElementById("serviceResult").textContent =
        recommendation.serviceModel;

    document.getElementById("deploymentResult").textContent =
        recommendation.deploymentModel;

    const results = document.getElementById("results");

    const safeReasons = recommendation.reason.map(reason => {
        const item = document.createElement("li");
        item.textContent = reason;
        return item;
    });

    const heading = document.createElement("h3");
    heading.textContent = "Recommendation";

    const paragraph = document.createElement("p");
    paragraph.textContent =
        "Recommended service model: " + recommendation.serviceModel;

    const deployment = document.createElement("p");
    deployment.textContent =
        "Recommended deployment model: " +
        recommendation.deploymentModel;

    const list = document.createElement("ul");

    safeReasons.forEach(item => list.appendChild(item));

    results.replaceChildren(
        heading,
        paragraph,
        deployment,
        list
    );
}

function showScaling(scaling) {
    document.getElementById("scalingSavings").textContent =
        formatMoney(scaling.moneySaved);

    const breachText = scaling.breachHours.length
        ? scaling.breachHours.map(hour => hour + 1).join(", ")
        : "None";

    document.getElementById("scalingResults").innerHTML = `
        <p><strong>Fixed instances:</strong> ${scaling.fixedInstances}</p>
        <p><strong>Over-provisioning waste:</strong> ${scaling.wastePercentage}%</p>
        <p><strong>Fixed monthly cost:</strong>
            ${formatMoney(scaling.fixedMonthlyCost)}</p>
        <p><strong>Scaled monthly cost:</strong>
            ${formatMoney(scaling.scaledMonthlyCost)}</p>
        <p><strong>Money saved:</strong>
            ${formatMoney(scaling.moneySaved)}</p>
        <p><strong>SLA breach hours:</strong> ${breachText}</p>
    `;
}

function showCharts(workload, scaling) {
    const labels = Array.from(
        { length: 24 },
        (_, index) => index + ":00"
    );

    if (trafficChart) {
        trafficChart.destroy();
    }

    if (scalingChart) {
        scalingChart.destroy();
    }

    trafficChart = new Chart(
        document.getElementById("trafficChart"),
        {
            type: "line",
            data: {
                labels,
                datasets: [{
                    label: "Requests per second",
                    data: workload.traffic,
                    borderColor: "#2563eb",
                    backgroundColor: "rgba(37, 99, 235, 0.12)",
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        }
    );

    scalingChart = new Chart(
        document.getElementById("scalingChart"),
        {
            type: "line",
            data: {
                labels,
                datasets: [
                    {
                        label: "Required instances",
                        data: scaling.required,
                        borderColor: "#2563eb",
                        tension: 0
                    },
                    {
                        label: "Provisioned instances",
                        data: scaling.provisioned,
                        borderColor: "#16a34a",
                        tension: 0
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        }
    );
}

async function analyzeWorkload(workload) {
    const response = await fetch("/api/estimate", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(workload)
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.error || "Analysis failed.");
    }

    currentWorkload = workload;
    currentResults = data;

    showCosts(data.costs);
    showRecommendation(data.recommendation);
    showScaling(data.scaling);
    showCharts(workload, data.scaling);

    document.getElementById("saveScenario").disabled = false;
}

form.addEventListener("submit", async event => {
    event.preventDefault();

    try {
        const workload = {
            users: Number(document.getElementById("users").value),
            storage: Number(document.getElementById("storage").value),
            transfer: Number(document.getElementById("transfer").value),
            osControl: document.getElementById("osControl").value,
            campusData: document.getElementById("campusData").value,
            traffic: getTraffic()
        };

        await analyzeWorkload(workload);

        document.getElementById("dashboard").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        alert(error.message);
    }
});

// Save scenario
document.getElementById("saveScenario").addEventListener(
    "click",
    async () => {
        if (!currentWorkload) {
            alert("Analyze a workload first.");
            return;
        }

        try {
            const response = await fetch("/api/scenarios", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(currentWorkload)
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || "Could not save scenario.");
            }

            const shareUrl =
                window.location.origin + data.url;

            document.getElementById("saveMessage").textContent =
                "Scenario saved successfully.";

            const link = document.createElement("a");
            link.href = shareUrl;
            link.textContent = shareUrl;
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            document.getElementById("shareLink").replaceChildren(link);

            document.getElementById("scenario1").value = data.id;

        } catch (error) {
            alert(error.message);
        }
    }
);

// Compare scenarios
document.getElementById("compareBtn").addEventListener(
    "click",
    async () => {
        const id1 = document.getElementById("scenario1").value.trim();
        const id2 = document.getElementById("scenario2").value.trim();

        if (!id1 || !id2) {
            alert("Enter both scenario IDs.");
            return;
        }

        try {
            const response = await fetch(
                `/api/compare?id1=${encodeURIComponent(id1)}&id2=${encodeURIComponent(id2)}`
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || "Comparison failed.");
            }

            const container =
                document.getElementById("comparisonResults");

            const table = document.createElement("table");

            const rows = [
                ["Scenario ID", scenario => scenario.id],
                ["Users", scenario => scenario.workload.users],
                ["Storage (GB)", scenario => scenario.workload.storage],
                ["Transfer (GB)", scenario => scenario.workload.transfer],
                ["Service Model", scenario => scenario.results.recommendation.serviceModel],
                ["Deployment Model", scenario => scenario.results.recommendation.deploymentModel],
                ["On-demand IaaS", scenario => formatMoney(scenario.results.costs.onDemandIaaS.total)],
                ["Reserved IaaS", scenario => formatMoney(scenario.results.costs.reservedIaaS.total)],
                ["PaaS", scenario => formatMoney(scenario.results.costs.paas.total)],
                ["SaaS", scenario => formatMoney(scenario.results.costs.saas.total)],
                ["On-premise", scenario => formatMoney(scenario.results.costs.onPremise.total)],
                ["Scaling Savings", scenario => formatMoney(scenario.results.scaling.moneySaved)]
            ];

            const header = document.createElement("tr");

            ["Metric", "Scenario 1", "Scenario 2"].forEach(value => {
                const cell = document.createElement("th");
                cell.textContent = value;
                header.appendChild(cell);
            });

            const thead = document.createElement("thead");
            thead.appendChild(header);
            table.appendChild(thead);

            const tbody = document.createElement("tbody");

            rows.forEach(([label, getter]) => {
                const row = document.createElement("tr");

                [label, getter(data.scenarios[0]), getter(data.scenarios[1])]
                    .forEach(value => {
                        const cell = document.createElement("td");
                        cell.textContent = value;
                        row.appendChild(cell);
                    });

                tbody.appendChild(row);
            });

            table.appendChild(tbody);
            container.replaceChildren(table);

        } catch (error) {
            alert(error.message);
        }
    }
);

// Load a shared scenario when /scenario/:id is opened
async function loadSharedScenario() {
    const match = window.location.pathname.match(/^\/scenario\/([^/]+)$/);

    if (!match) {
        return;
    }

    const id = decodeURIComponent(match[1]);

    try {
        const response = await fetch(
            `/api/scenarios/${encodeURIComponent(id)}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || "Scenario not found.");
        }

        const scenario = data.scenario;
        const workload = scenario.workload;

        document.getElementById("users").value = workload.users;
        document.getElementById("storage").value = workload.storage;
        document.getElementById("transfer").value = workload.transfer;
        document.getElementById("osControl").value = workload.osControl;
        document.getElementById("campusData").value = workload.campusData;

        templateSelect.value = "custom";
        customTraffic.disabled = false;
        customTraffic.value = workload.traffic.join(", ");

        await analyzeWorkload(workload);

        document.getElementById("saveMessage").textContent =
            "Loaded shared scenario: " + id;

        document.getElementById("dashboard").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        document.getElementById("saveMessage").textContent =
            error.message;
    }
}

loadSharedScenario();