const { Notification } = require("electron");

function sendNotification(
    title,
    body,
    enabled = true
) {
    if (!enabled) {
        return {
            success: false,
            reason: "Notifications disabled"
        };
    }

    if (!Notification.isSupported()) {
        return {
            success: false,
            reason: "Notifications not supported"
        };
    }

    const notification = new Notification({
        title,
        body,
        silent: false
    });

    notification.show();

    return {
        success: true
    };
}

module.exports = {
    sendNotification
};