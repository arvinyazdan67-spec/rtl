// ---------- سبد خرید ----------
(function () {
    "use strict";

    const STORAGE_KEY = "yalda-cart";
    const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

    function toEnglishDigits(value) {
        return String(value || "").replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)));
    }

    function toPersianDigits(value) {
        return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
    }

    function formatMoney(value) {
        return toPersianDigits(Number(value).toLocaleString("en-US")) + " تومان";
    }

    function parsePrice(text) {
        const digits = toEnglishDigits(text).replace(/[^0-9]/g, "");
        return parseInt(digits, 10) || 0;
    }

    function readCart() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw === null) return null;
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            return [];
        }
    }

    function writeCart(nextItems) {
        items = nextItems;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } catch (error) {
            // ذخیره در مرورگر در برخی حالتها_available نیست
        }
        updateBadges();
        renderCart();
    }

    function sampleItems() {
        return [
            {
                id: "sample-tee",
                name: "تی‌شرت نخی مردانه مدل ساده",
                brand: "یلدا شاپ",
                price: 45000000,
                image: "mahsolat2.webp",
                qty: 1
            },
            {
                id: "sample-sneakers",
                name: "کتانی اسپرت مردانه مدل رانینگ",
                brand: "یلدا شاپ",
                price: 68000000,
                image: "mahsolat1.webp",
                qty: 1
            }
        ];
    }

    let items = readCart();

    // مهاجرت فقط نمونه‌های قدیمی لپ‌تاپ؛ کالاهای واقعی کاربر دست‌نخورده می‌مانند.
    if (Array.isArray(items)) {
        items = items.map((item) => {
            if (item.id === "sample-vivobook") {
                return { ...item, id: "sample-tee", name: "تی‌شرت نخی مردانه مدل ساده", brand: "یلدا شاپ", image: "mahsolat2.webp" };
            }
            if (item.id === "sample-macbook") {
                return { ...item, id: "sample-sneakers", name: "کتانی اسپرت مردانه مدل رانینگ", brand: "یلدا شاپ", image: "mahsolat1.webp" };
            }
            return item;
        });
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (error) {}
    }

    if (items === null) {
        items = sampleItems();
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } catch (error) {
            // نادیده گرفته میشود
        }
    }

    function itemCount() {
        return items.reduce((total, item) => total + (Number(item.qty) || 1), 0);
    }

    function updateBadges() {
        const count = itemCount();
        document.querySelectorAll(".cart-nav-link").forEach((link) => {
            let badge = link.querySelector(".cart-badge");
            if (!badge) {
                badge = document.createElement("span");
                badge.className = "cart-badge";
                link.appendChild(badge);
            }
            badge.textContent = toPersianDigits(count);
            badge.style.display = count > 0 ? "inline-flex" : "none";
        });
    }

    function getProductFrom(button) {
        if (button.id === "pdAddCart" || button.closest(".pd-info")) {
            const info = document.querySelector(".pd-info");
            const name = info && info.querySelector("h1");
            const brand = info && info.querySelector(".pd-brand");
            const image = document.getElementById("pdMainImage");
            const price = document.getElementById("pdPriceValue");
            if (!name || !price) return null;
            return {
                id: "pd-" + (image ? image.getAttribute("src") : name.textContent.trim()),
                name: name.textContent.trim(),
                brand: brand ? brand.textContent.trim() : "",
                price: parsePrice(price.textContent),
                image: image ? image.getAttribute("src") : "",
                qty: 1
            };
        }

        const card = button.closest(".newest-card, .product-card, .fav-card");
        if (!card) return null;
        const title = card.querySelector("h3, .product-title, .fav-body h3");
        const image = card.querySelector("img");
        const price = card.querySelector(".newest-price, .new-price, .fav-price");
        if (!title || !price) return null;
        const brand = card.querySelector(".newest-brand");
        const src = image ? image.getAttribute("src") : "";
        return {
            id: "card-" + (src || title.textContent.trim()),
            name: title.textContent.trim(),
            brand: brand ? brand.textContent.trim() : "",
            price: parsePrice(price.textContent),
            image: src,
            qty: 1
        };
    }

    function showToast(name) {
        let toast = document.querySelector(".cart-toast");
        if (!toast) {
            toast = document.createElement("div");
            toast.className = "cart-toast";
            document.body.appendChild(toast);
        }
        toast.innerHTML = '<span class="fa fa-check-circle"></span> ' +
            "به سبد خرید اضافه شد: " + name;
        toast.classList.add("is-visible");
        window.clearTimeout(showToast.timer);
        showToast.timer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
    }

    function addProduct(product) {
        if (!product || !product.name) return;
        const existing = items.find((item) => item.id === product.id);
        if (existing) {
            existing.qty = (Number(existing.qty) || 1) + 1;
        } else {
            items.push(product);
        }
        writeCart(items);
        showToast(product.name);
    }

    function renderCart() {
        const list = document.getElementById("cartItems");
        if (!list) return;

        const empty = document.getElementById("cartEmpty");
        const summary = document.getElementById("cartSummary");
        const countLabel = document.getElementById("cartCountLabel");
        const count = itemCount();

        if (countLabel) countLabel.textContent = toPersianDigits(count) + " کالا";

        if (!items.length) {
            list.innerHTML = "";
            if (empty) empty.style.display = "";
            if (summary) summary.style.display = "none";
            return;
        }

        if (empty) empty.style.display = "none";
        if (summary) summary.style.display = "";

        list.innerHTML = items.map((item, index) => {
            const qty = Number(item.qty) || 1;
            return '' +
                '<article class="cart-line">' +
                    '<div class="cart-line-image"><img src="' + (item.image || "") + '" alt="' + item.name + '"></div>' +
                    '<div class="cart-line-info">' +
                        (item.brand ? '<span class="cart-line-brand">' + item.brand + '</span>' : "") +
                        '<h3>' + item.name + '</h3>' +
                        '<div class="cart-qty">' +
                            '<button type="button" data-cart-qty="-1" data-index="' + index + '" aria-label="کاهش تعداد">−</button>' +
                            '<span>' + toPersianDigits(qty) + '</span>' +
                            '<button type="button" data-cart-qty="1" data-index="' + index + '" aria-label="افزایش تعداد">+</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="cart-line-price">' + formatMoney(item.price * qty) + '</div>' +
                    '<button type="button" class="cart-line-remove" data-cart-remove="' + index + '" aria-label="حذف کالا">' +
                        '<span class="fa fa-trash"></span>' +
                    '</button>' +
                '</article>';
        }).join("");

        const subtotal = items.reduce((total, item) => total + item.price * (Number(item.qty) || 1), 0);
        const discount = Math.round(subtotal * 0.1);
        const values = {
            cartSubtotal: formatMoney(subtotal),
            cartDiscount: formatMoney(discount),
            cartTotal: formatMoney(subtotal - discount)
        };
        Object.keys(values).forEach((id) => {
            const element = document.getElementById(id);
            if (element) element.textContent = values[id];
        });
    }

    document.addEventListener("click", (event) => {
        const addButton = event.target.closest(".newest-cart, .pd-add-cart, [data-add-to-cart]");
        if (addButton) {
            addProduct(getProductFrom(addButton));
            return;
        }

        const qtyButton = event.target.closest("[data-cart-qty]");
        if (qtyButton) {
            const index = Number(qtyButton.dataset.index);
            const item = items[index];
            if (item) {
                const nextQty = (Number(item.qty) || 1) + Number(qtyButton.dataset.cartQty);
                if (nextQty <= 0) {
                    items.splice(index, 1);
                } else {
                    item.qty = nextQty;
                }
                writeCart(items);
            }
            return;
        }

        const removeButton = event.target.closest("[data-cart-remove]");
        if (removeButton) {
            items.splice(Number(removeButton.dataset.cartRemove), 1);
            writeCart(items);
            return;
        }

        if (event.target.closest("#clearCartBtn")) {
            writeCart([]);
        }
    });

    updateBadges();
    renderCart();
})();
