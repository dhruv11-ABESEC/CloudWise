const config = require("../config/config");

function simulateScaling(traffic) {
    const required = traffic.map(requests =>
        Math.max(
            config.minimumInstances,
            Math.ceil(
                requests /
                (
                    config.capacities.largeVM *
                    config.targetUtilization
                )
            )
        )
    );

    const fixedInstances = Math.max(...required);

    let activeInstances = config.minimumInstances;

    const provisioned = [];
    const breachHours = [];

    for (let hour = 0; hour < traffic.length; hour++) {
        provisioned.push(activeInstances);

        if (required[hour] > activeInstances) {
            breachHours.push(hour);
        }

        // Changes take effect in the next hour.
        activeInstances = required[hour];
    }

    const fixedInstanceHours =
        fixedInstances * traffic.length;

    const scaledInstanceHours = provisioned.reduce(
        (sum, count) => sum + count,
        0
    );

    const wastePercentage = Math.round(
        (
            (fixedInstanceHours - scaledInstanceHours) /
            fixedInstanceHours
        ) * 100
    );

    const fixedMonthlyCost =
        fixedInstanceHours *
        config.rates.largeVM *
        config.monthDays;

    const scaledMonthlyCost =
        scaledInstanceHours *
        config.rates.largeVM *
        config.monthDays;

    const moneySaved =
        fixedMonthlyCost - scaledMonthlyCost;

    return {
        required,
        provisioned,
        fixedInstances,
        wastePercentage,
        breachHours,
        fixedMonthlyCost,
        scaledMonthlyCost,
        moneySaved
    };
}

module.exports = simulateScaling;