exports.processError = function processError(status, statusMap, fallback = "An unknown error occurred") {
    return statusMap[status] || fallback;
};
