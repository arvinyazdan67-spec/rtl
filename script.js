// ---------- پیشنهاد شگفت انگیز ----------

// تبدیل اعداد انگلیسی به فارسی
function toPersianDigits(value) {
    const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    return String(value).replace(/\d/g, (digit) => persianDigits[digit]);
}

// ---------- تایمر معکوس ----------
const timerHours = document.getElementById("timer-hours");
const timerMinutes = document.getElementById("timer-minutes");
const timerSeconds = document.getElementById("timer-seconds");

// پایان پیشنهاد: پایان همین روز
let offerEndTime = new Date();
offerEndTime.setHours(23, 59, 59, 0);

function updateTimer() {
    let diff = offerEndTime.getTime() - Date.now();

    // اگر زمان تمام شد، تایمر برای روز بعد تنظیم می‌شود
    if (diff <= 0) {
        offerEndTime = new Date();
        offerEndTime.setDate(offerEndTime.getDate() + 1);
        offerEndTime.setHours(23, 59, 59, 0);
        diff = offerEndTime.getTime() - Date.now();
    }

    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    timerHours.textContent = toPersianDigits(String(hours).padStart(2, "0"));
    timerMinutes.textContent = toPersianDigits(String(minutes).padStart(2, "0"));
    timerSeconds.textContent = toPersianDigits(String(seconds).padStart(2, "0"));
}

if (timerHours && timerMinutes && timerSeconds) {
    updateTimer();
    setInterval(updateTimer, 1000);
}

// ---------- اسلایدر محصولات ----------
const offerSlider = document.getElementById("amazingOfferSlider");
const offerPrev = document.getElementById("offerPrev");
const offerNext = document.getElementById("offerNext");

if (offerSlider && offerPrev && offerNext) {
    function getScrollStep() {
        const card = offerSlider.querySelector(".product-card");
        const gap = 16;
        return card ? card.offsetWidth + gap : 280;
    }

    function updateNavState() {
        const maxScroll = offerSlider.scrollWidth - offerSlider.clientWidth;
        const position = Math.abs(offerSlider.scrollLeft);

        offerPrev.classList.toggle("is-disabled", position < 5);
        offerNext.classList.toggle("is-disabled", position > maxScroll - 5);
    }

    // در حالت راست‌به‌چپ، حرکت به سمت چپ یعنی محصول بعدی
    offerNext.addEventListener("click", () => {
        offerSlider.scrollBy({ left: -getScrollStep(), behavior: "smooth" });
    });

    offerPrev.addEventListener("click", () => {
        offerSlider.scrollBy({ left: getScrollStep(), behavior: "smooth" });
    });

    offerSlider.addEventListener("scroll", updateNavState);
    window.addEventListener("resize", updateNavState);
    updateNavState();
}

// ---------- منوی موبایل (offcanvas) ----------

const mainMenu = document.getElementById("mainMenu");

if (mainMenu && typeof bootstrap !== "undefined") {
    // اگر کاربر منو را باز بگذارد و صفحه را بزرگ کند، منو بسته شود
    const desktopQuery = window.matchMedia("(min-width: 992px)");

    const closeMenuOnDesktop = (event) => {
        if (event.matches) {
            const instance = bootstrap.Offcanvas.getInstance(mainMenu);
            if (instance) {
                instance.hide();
            }
        }
    };

    if (desktopQuery.addEventListener) {
        desktopQuery.addEventListener("change", closeMenuOnDesktop);
    } else if (desktopQuery.addListener) {
        desktopQuery.addListener(closeMenuOnDesktop);
    }
}

// ---------- حالت شب و روز ----------

const themeToggles = [document.getElementById("themeToggle"), document.getElementById("menuThemeToggle")].filter(Boolean);
const themeIcons = [document.getElementById("themeIcon"), document.getElementById("menuThemeIcon")].filter(Boolean);

function getCurrentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeIcons.forEach((icon) => {
        icon.classList.toggle("fa-moon", theme === "light");
        icon.classList.toggle("fa-sun", theme === "dark");
    });
    themeToggles.forEach((toggle) => {
        const isDark = theme === "dark";
        toggle.setAttribute("aria-label", isDark ? "فعال کردن حالت روز" : "فعال کردن حالت شب");
        toggle.setAttribute("aria-pressed", String(isDark));
        toggle.setAttribute("title", isDark ? "حالت روز" : "حالت شب");
    });
}

themeToggles.forEach((toggle) => {
    toggle.addEventListener("click", (event) => {
        event.preventDefault();
        const nextTheme = getCurrentTheme() === "dark" ? "light" : "dark";
        applyTheme(nextTheme);
        try { localStorage.setItem("yalda-theme", nextTheme); } catch (error) {}
    });
});

// اگر کاربر هنوز تمی انتخاب نکرده باشد، با تغییر تم سیستم هماهنگ شو
let savedTheme = null;
try {
    savedTheme = localStorage.getItem("yalda-theme");
} catch (error) {
    savedTheme = null;
}

const systemTheme = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
applyTheme(savedTheme === "dark" || savedTheme === "light"
    ? savedTheme
    : (systemTheme && systemTheme.matches ? "dark" : "light"));

if (!savedTheme && systemTheme) {
    const syncWithSystem = (event) => applyTheme(event.matches ? "dark" : "light");

    if (systemTheme.addEventListener) {
        systemTheme.addEventListener("change", syncWithSystem);
    } else if (systemTheme.addListener) {
        systemTheme.addListener(syncWithSystem);
    }
}
