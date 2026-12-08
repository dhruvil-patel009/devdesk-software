const {
    sendNotification
} = require("./notification-service");

let reminderTimer = null;
let isChecking = false;

const notifiedTasks = new Set();

function getLocalDate() {

    const now = new Date();

    const year = now.getFullYear();

    const month = String(
        now.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        now.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function startReminderService({
    getTasks,
    getSettings
}) {

    if (reminderTimer) return;

    async function checkReminders() {

        if (isChecking) return;

        isChecking = true;

        try {

            const settings = await getSettings();

            if (!settings.notifications) {
                return;
            }

            const tasks = await getTasks();

            const today = getLocalDate();

            for (const task of tasks) {

                if (task.status !== "PENDING") {
                    continue;
                }

                if (!task.due_date) {
                    continue;
                }

                const dueDate =
                    task.due_date.slice(0, 10);

                if (dueDate > today) {
                    continue;
                }

                const reminderKey =
                    `${task.id}-${dueDate}-${today}`;

                if (notifiedTasks.has(reminderKey)) {
                    continue;
                }

                const message = dueDate === today
                    ? `"${task.title}" is due today.`
                    : `"${task.title}" is overdue.`;

                const result = sendNotification(
                    "DevDesk Task Reminder",
                    message,
                    true
                );

                if (result.success) {
                    notifiedTasks.add(reminderKey);
                }
            }

        } catch (error) {

            console.error(
                "Reminder service error:",
                error.message
            );

        } finally {

            isChecking = false;
        }
    }

    checkReminders();

    reminderTimer = setInterval(
        checkReminders,
        60000
    );

    console.log("Reminder service started");
}

function stopReminderService() {

    if (reminderTimer) {

        clearInterval(reminderTimer);

        reminderTimer = null;
    }

    notifiedTasks.clear();
}

module.exports = {
    startReminderService,
    stopReminderService
};