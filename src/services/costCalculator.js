const config = require("../config/config");

function calculateCosts(workload) {
    const traffic = workload.traffic;

    if (
        !Array.isArray(traffic) ||
        traffic.length !== 24 ||
        traffic.some(value =>
            !Number.isFinite(value) || value < 0
        )
    ) {
        throw new Error("Traffic must contain 24 valid non-negative values.");
    }

    const storageCost = workload.storage * config.rates.storage;
    const transferCost = workload.transfer * config.rates.dataTransfer;

    function addExtraCosts(compute) {
        const roundedCompute = Math.round(compute);

        return {
            compute: roundedCompute,
            storage: storageCost,
            transfer: transferCost,
            total: roundedCompute + storageCost + transferCost
        };
    }

    const vmOptions = [
        {
            capacity: config.capacities.smallVM,
            rate: config.rates.smallVM
        },
        {
            capacity: config.capacities.mediumVM,
            rate: config.rates.mediumVM
        },
        {
            capacity: config.capacities.largeVM,
            rate: config.rates.largeVM
        }
    ];

    // On-demand IaaS
    let onDemandCompute = 0;

    for (const requests of traffic) {
        let lowestHourlyCost = Infinity;

        for (const vm of vmOptions) {
            const instances = Math.max(
                config.minimumInstances,
                Math.ceil(
                    requests /
                    (vm.capacity * config.targetUtilization)
                )
            );

            lowestHourlyCost = Math.min(
                lowestHourlyCost,
                instances * vm.rate
            );
        }

        onDemandCompute += lowestHourlyCost * config.monthDays;
    }

    // Reserved IaaS
    const peakTraffic = Math.max(...traffic);
    let reservedCompute = Infinity;

    for (const vm of vmOptions) {
        const instances = Math.max(
            config.minimumInstances,
            Math.ceil(
                peakTraffic /
                (vm.capacity * config.targetUtilization)
            )
        );

        const monthlyCost =
            instances *
            vm.rate *
            config.monthlyHours *
            (1 - config.rates.reservedDiscount);

        reservedCompute = Math.min(
            reservedCompute,
            monthlyCost
        );
    }

    // PaaS
    let paasCompute = 0;

    for (const requests of traffic) {
        const instances = Math.max(
            config.minimumInstances,
            Math.ceil(
                requests /
                (config.capacities.paas * config.targetUtilization)
            )
        );

        paasCompute +=
            instances *
            config.rates.paas *
            config.monthDays;
    }

    // SaaS
    const saasCompute = workload.users * config.rates.saas;

    // On-premise
    // Assumption: additional servers are purchased for peak demand.
    const onPremiseServers = Math.max(
        config.minimumInstances,
        Math.ceil(
            peakTraffic /
            (config.capacities.largeVM * config.targetUtilization)
        )
    );

    const onPremiseCompute = onPremiseServers * (
        config.rates.onPremise / 36 +
        config.rates.monthlyMaintenance
    );

    return {
        onDemandIaaS: addExtraCosts(onDemandCompute),
        reservedIaaS: addExtraCosts(reservedCompute),
        paas: addExtraCosts(paasCompute),
        saas: addExtraCosts(saasCompute),
        onPremise: addExtraCosts(onPremiseCompute)
    };
}

module.exports = calculateCosts;