
const platform = document.getElementById("platform");
const checkBtn = document.getElementById("checkBtn");
const result = document.getElementById("result");

platform.textContent =
    "Operating System: " + window.desktopAPI.platform;

checkBtn.addEventListener("click", () => {
    result.textContent =
        "Success! Your desktop application is working.";
});


const systemInfoBtn =
    document.getElementById("systemInfoBtn");

const systemInfoResult =
    document.getElementById("systemInfoResult");

systemInfoBtn.addEventListener("click", async () => {
    try {
        const data =
            await window.desktopAPI.getSystemInfo();

        const fields = [
            ["Computer Name", data.hostname],
            ["Operating System", data.platform],
            ["Architecture", data.architecture],
            ["OS Version", data.osVersion],
            ["Processor", data.cpu],
            ["Logical Cores", data.logicalCores],
            ["Total RAM", data.totalRam + " GiB"],
            ["Free RAM", data.freeRam + " GiB"],
            ["Uptime", data.uptime + " Hours"]
        ];

        systemInfoResult.replaceChildren();

        fields.forEach(([label, value]) => {
            const item = document.createElement("div");
            item.className = "info-item";

            const heading = document.createElement("small");
            heading.textContent = label;

            const detail = document.createElement("strong");
            detail.textContent = value;

            item.append(heading, detail);
            systemInfoResult.appendChild(item);
        });

    } catch (error) {
        systemInfoResult.textContent =
            "Failed to fetch system information.";

        console.error(error);
    }
});


const selectedPath =
    document.getElementById("selectedPath");

document.getElementById("selectFileBtn")
    .addEventListener("click", async () => {
        try {
            const file =
                await window.desktopAPI.selectFile();

            selectedPath.textContent =
                file || "No file selected.";
        } catch (error) {
            selectedPath.textContent =
                "Unable to open file dialog.";
        }
    });

document.getElementById("selectFolderBtn")
    .addEventListener("click", async () => {
        try {
            const folder =
                await window.desktopAPI.selectFolder();

            selectedPath.textContent =
                folder || "No folder selected.";
        } catch (error) {
            selectedPath.textContent =
                "Unable to open folder dialog.";
        }
    });


document.getElementById("notificationBtn")
    .addEventListener("click", async () => {
        const output =
            document.getElementById("notificationResult");

        try {
            const result =
                await window.desktopAPI.showNotification();

            output.textContent = result.message;
        } catch (error) {
            output.textContent =
                "Failed to request notification.";
        }
    });
