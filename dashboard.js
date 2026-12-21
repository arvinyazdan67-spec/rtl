// ---------- پنل کاربری ----------

// فیلتر سفارش‌ها
const orderFilters = document.querySelectorAll("[data-order-filter]");
const orderCards = document.querySelectorAll(".order-card");

if (orderFilters.length) {
    orderFilters.forEach((filter) => {
        filter.addEventListener("click", () => {
            orderFilters.forEach((button) => button.classList.remove("active"));
            filter.classList.add("active");

            const status = filter.getAttribute("data-order-filter");

            orderCards.forEach((card) => {
                const isVisible = status === "all" || card.getAttribute("data-status") === status;
                card.classList.toggle("d-none", !isVisible);
            });
        });
    });
}

// حذف از علاقه‌مندی‌ها
document.querySelectorAll(".fav-remove").forEach((button) => {
    button.addEventListener("click", () => {
        const card = button.closest(".fav-card");
        if (card) {
            card.remove();
        }
    });
});

// حذف آدرس
function attachAddressDelete(button) {
    button.addEventListener("click", () => {
        const card = button.closest(".address-card");
        if (card) {
            card.remove();
        }
    });
}

document.querySelectorAll(".address-delete").forEach(attachAddressDelete);

// نمایش و بستن فرم افزودن آدرس
const addAddressBtn = document.getElementById("addAddressBtn");
const addressFormWrap = document.getElementById("addressFormWrap");
const cancelAddressBtn = document.getElementById("cancelAddressBtn");

if (addAddressBtn && addressFormWrap) {
    addAddressBtn.addEventListener("click", () => {
        addressFormWrap.classList.toggle("d-none");

        if (!addressFormWrap.classList.contains("d-none")) {
            addressFormWrap.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    });
}

if (cancelAddressBtn && addressFormWrap) {
    cancelAddressBtn.addEventListener("click", () => {
        addressFormWrap.classList.add("d-none");
    });
}

// افزودن آدرس جدید
const addressForm = document.getElementById("addressForm");
const addressGrid = document.getElementById("addressGrid");

if (addressForm && addressGrid) {
    addressForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const title = document.getElementById("addressTitle").value.trim();
        const receiver = document.getElementById("addressReceiver").value.trim();
        const phone = document.getElementById("addressPhone").value.trim();
        const addressText = document.getElementById("addressText").value.trim();

        if (!title || !receiver || !phone || !addressText) {
            return;
        }

        const card = document.createElement("article");
        card.className = "address-card";
        card.innerHTML = `
            <div class="address-card-head">
                <span class="address-icon"><span class="fa fa-home"></span></span>
                <h3></h3>
            </div>
            <p class="address-text"></p>
            <div class="address-meta">
                <span><span class="fa fa-user"></span> <b class="address-receiver"></b></span>
                <span><span class="fa fa-phone"></span> <b class="address-phone"></b></span>
            </div>
            <div class="address-actions">
                <button type="button" class="dash-btn dash-btn-outline dash-btn-sm">
                    <span class="fa fa-edit"></span>
                    ویرایش
                </button>
                <button type="button" class="dash-btn dash-btn-danger dash-btn-sm address-delete">
                    <span class="fa fa-trash-alt"></span>
                    حذف
                </button>
            </div>
        `;

        card.querySelector("h3").textContent = title;
        card.querySelector(".address-text").textContent = addressText;
        card.querySelector(".address-receiver").textContent = receiver;
        card.querySelector(".address-phone").textContent = phone;
        attachAddressDelete(card.querySelector(".address-delete"));

        addressGrid.prepend(card);
        addressForm.reset();
        addressFormWrap.classList.add("d-none");
    });
}

// ذخیره مشخصات کاربر
const profileForm = document.getElementById("profileForm");
const profileSaved = document.getElementById("profileSaved");

if (profileForm && profileSaved) {
    profileForm.addEventListener("submit", (event) => {
        event.preventDefault();

        profileSaved.textContent = "تغییرات با موفقیت ذخیره شد.";

        setTimeout(() => {
            profileSaved.textContent = "";
        }, 3000);
    });
}

// پیگیری سفارش
const trackingForm = document.getElementById("trackingForm");
const trackingResult = document.getElementById("trackingResult");
const trackingCodeLabel = document.getElementById("trackingCodeLabel");

if (trackingForm) {
    trackingForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const input = document.getElementById("trackingCode");
        const code = input.value.trim();

        if (!code) {
            input.focus();
            return;
        }

        if (trackingCodeLabel) {
            trackingCodeLabel.textContent = code;
        }

        if (trackingResult) {
            trackingResult.classList.remove("d-none");
            trackingResult.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    });
}

// خواندن همه اعلانات
const markAllRead = document.getElementById("markAllRead");

if (markAllRead) {
    markAllRead.addEventListener("click", () => {
        document.querySelectorAll(".notif-item").forEach((item) => {
            item.classList.remove("is-unread");
            item.setAttribute("aria-label", "اعلان خوانده شده");
        });

        document.querySelectorAll(".dash-badge").forEach((badge) => badge.remove());
        markAllRead.disabled = true;
        markAllRead.classList.add("is-disabled");
        markAllRead.innerHTML = '<span class="fa fa-check-circle" aria-hidden="true"></span> همه اعلان‌ها خوانده شدند';
        markAllRead.setAttribute("aria-live", "polite");
    });
}
