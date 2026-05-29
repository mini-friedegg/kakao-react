exports.generateHeader = function generateHeader(accessToken, deviceUUID, type = "json") {

    const headers = {
        "authorization": accessToken + "-" + deviceUUID,
        "connection": "Keep-Alive",
        "talk-agent": "android/26.4.1",
        "talk-language": "ko",
        "user-agent": "okhttp/4.12.0",
    };

    if (type === "json") headers["content-type"] = "application/json; charset=UTF-8";
    if (type === "form") headers["content-type"] = "application/x-www-form-urlencoded";
    return headers;
}