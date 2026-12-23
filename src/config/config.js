const config = {
    targetUtilization: 0.70,
    minimumInstances: 1,
    scaleUpDelay: 1,

    rates: {
        smallVM: 4,
        mediumVM: 8,
        largeVM: 16,
        reservedDiscount: 0.40,
        paas: 6,
        saas: 150,
        storage: 2,
        dataTransfer: 5,
        onPremise: 240000,
        monthlyMaintenance: 3000
    },

    capacities: {
        smallVM: 100,
        mediumVM: 200,
        largeVM: 400,
        paas: 150
    },

    monthlyHours: 720,
    monthDays: 30
};

module.exports = config;