
document.addEventListener("DOMContentLoaded", () => {

    const navItems = document.querySelectorAll(".nav-item");
    const pages = document.querySelectorAll(".page");

    function navigateTo(pageId) {

        const targetPage = document.getElementById(pageId);

        if (!targetPage) {
            console.error("Page not found:", pageId);
            return;
        }

        pages.forEach(page => {
            page.classList.remove("active");
        });

        navItems.forEach(item => {
            item.classList.toggle(
                "active",
                item.dataset.page === pageId
            );
        });

        targetPage.classList.add("active");

        const content = document.querySelector(".content");

        if (content) {
            content.scrollTop = 0;
        }

        console.log("Navigation successful:", pageId);
    }

    navItems.forEach(item => {
        item.addEventListener("click", () => {
            navigateTo(item.dataset.page);
        });
    });

    navigateTo("dashboard");

    console.log("Navigation initialized successfully");

});
