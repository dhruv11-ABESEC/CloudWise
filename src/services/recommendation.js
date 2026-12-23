function getRecommendation(workload) {
    let serviceModel;
    let deploymentModel;
    const reason = [];

    if (workload.osControl === "yes") {
        serviceModel = "IaaS";
        reason.push("OS-level control is required.");
    } else {
        serviceModel = "PaaS";
        reason.push(
            "Managed application hosting reduces server management."
        );
    }

    if (workload.campusData === "yes") {
        deploymentModel = "Private Cloud";
        reason.push("Data must stay on campus.");
    } else {
        deploymentModel = "Public Cloud";
        reason.push(
            "Public cloud provides flexible and scalable resources."
        );
    }

    return {
        serviceModel,
        deploymentModel,
        reason
    };
}

module.exports = getRecommendation;