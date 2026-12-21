// ---------- صفحه ورود: شماره موبایل و کد تایید ----------

const phoneForm = document.getElementById("phoneForm");
const phoneInput = document.getElementById("phoneInput");
const phoneError = document.getElementById("phoneError");
const phoneStep = document.getElementById("phoneStep");
const otpStep = document.getElementById("otpStep");
const successStep = document.getElementById("successStep");
const phoneDisplay = document.getElementById("phoneDisplay");
const otpForm = document.getElementById("otpForm");
const otpInputs = Array.from(document.querySelectorAll(".otp-input"));
const otpError = document.getElementById("otpError");
const backToPhone = document.getElementById("backToPhone");
const resendText = document.getElementById("resendText");
const resendTimer = document.getElementById("resendTimer");
const resendBtn = document.getElementById("resendBtn");
const demoCode = document.getElementById("demoCode");

const OTP_DURATION = 120; // ثانیه
let currentPhone = "";
let currentCode = "";
let resendInterval = null;

// تبدیل اعداد فارسی/عربی به انگلیسی
function convertToEnglishDigits(value) {
    return String(value)
        .replace(/[۰-۹]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
        .replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit));
}

// تبدیل اعداد انگلیسی به فارسی
function convertToPersianDigits(value) {
    return String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[digit]);
}

// یکسان‌سازی شماره موبایل (حذف فاصله، +98 و ...)
function normalizePhone(value) {
    let digits = convertToEnglishDigits(value).replace(/\D/g, "");

    if (digits.startsWith("0098")) {
        digits = digits.slice(4);
    } else if (digits.startsWith("98") && digits.length === 12) {
        digits = digits.slice(2);
    }

    if (digits.length === 10 && digits.startsWith("9")) {
        digits = "0" + digits;
    }

    return digits;
}

function generateCode() {
    return String(Math.floor(100000 + Math.random() * 900000));
}

function showStep(step) {
    [phoneStep, otpStep, successStep].forEach((item) => {
        if (item) {
            item.classList.add("d-none");
        }
    });

    if (!step) {
        return;
    }

    step.classList.remove("d-none");
    step.classList.remove("auth-step-animate");
    void step.offsetWidth; // ری‌استارت انیمیشن
    step.classList.add("auth-step-animate");
}

function updateTimerText(seconds) {
    const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
    const rest = String(seconds % 60).padStart(2, "0");
    resendTimer.textContent = convertToPersianDigits(minutes + ":" + rest);
}

function startResendTimer() {
    clearInterval(resendInterval);

    let remaining = OTP_DURATION;
    updateTimerText(remaining);
    resendText.classList.remove("d-none");
    resendBtn.classList.add("d-none");

    resendInterval = setInterval(() => {
        remaining -= 1;
        updateTimerText(Math.max(remaining, 0));

        if (remaining <= 0) {
            clearInterval(resendInterval);
            resendText.classList.add("d-none");
            resendBtn.classList.remove("d-none");
        }
    }, 1000);
}

function sendCode() {
    currentCode = generateCode();
    demoCode.textContent = convertToPersianDigits(currentCode);

    otpInputs.forEach((input) => {
        input.value = "";
    });

    otpError.textContent = "";
    startResendTimer();

    if (otpInputs[0]) {
        otpInputs[0].focus();
    }
}

// ---------- مرحله شماره موبایل ----------

if (phoneForm && phoneInput) {
    phoneInput.addEventListener("input", () => {
        phoneInput.value = normalizePhone(phoneInput.value).slice(0, 11);
        phoneError.textContent = "";
    });

    phoneForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const phone = normalizePhone(phoneInput.value);

        if (!phone) {
            phoneError.textContent = "لطفاً شماره موبایل خود را وارد کنید.";
            phoneInput.focus();
            return;
        }

        if (!/^09\d{9}$/.test(phone)) {
            phoneError.textContent = "شماره موبایل معتبر نیست. نمونه صحیح: ۰۹۱۲۳۴۵۶۷۸۹";
            phoneInput.focus();
            return;
        }

        currentPhone = phone;
        phoneInput.value = phone;

        if (phoneDisplay) {
            phoneDisplay.textContent = convertToPersianDigits(phone);
        }

        showStep(otpStep);
        sendCode();
    });
}

// ---------- ورودی‌های کد تایید ----------

otpInputs.forEach((input, index) => {
    input.addEventListener("input", () => {
        const digits = convertToEnglishDigits(input.value).replace(/\D/g, "");
        input.value = digits.slice(-1);
        otpError.textContent = "";

        if (input.value && index < otpInputs.length - 1) {
            otpInputs[index + 1].focus();
        }
    });

    input.addEventListener("keydown", (event) => {
        if (event.key === "Backspace" && !input.value && index > 0) {
            event.preventDefault();
            otpInputs[index - 1].value = "";
            otpInputs[index - 1].focus();
        } else if (event.key === "ArrowLeft" && index < otpInputs.length - 1) {
            event.preventDefault();
            otpInputs[index + 1].focus();
        } else if (event.key === "ArrowRight" && index > 0) {
            event.preventDefault();
            otpInputs[index - 1].focus();
        }
    });

    input.addEventListener("paste", (event) => {
        event.preventDefault();

        const pasted = convertToEnglishDigits(event.clipboardData.getData("text"))
            .replace(/\D/g, "")
            .slice(0, otpInputs.length);

        if (!pasted) {
            return;
        }

        pasted.split("").forEach((digit, digitIndex) => {
            if (otpInputs[digitIndex]) {
                otpInputs[digitIndex].value = digit;
            }
        });

        otpError.textContent = "";
        otpInputs[Math.min(pasted.length, otpInputs.length - 1)].focus();
    });
});

// ---------- تایید کد ----------

if (otpForm) {
    otpForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const code = otpInputs.map((input) => input.value).join("");

        if (code.length < otpInputs.length) {
            otpError.textContent = "لطفاً کد ۶ رقمی را کامل وارد کنید.";
            return;
        }

        if (code !== currentCode) {
            otpError.textContent = "کد تایید اشتباه است. دوباره تلاش کنید.";
            otpForm.classList.add("auth-shake");

            setTimeout(() => {
                otpForm.classList.remove("auth-shake");
            }, 400);

            otpInputs.forEach((input) => {
                input.value = "";
            });
            otpInputs[0].focus();
            return;
        }

        clearInterval(resendInterval);
        showStep(successStep);
    });
}

// ---------- تغییر شماره و ارسال مجدد ----------

if (backToPhone) {
    backToPhone.addEventListener("click", () => {
        clearInterval(resendInterval);
        showStep(phoneStep);
        phoneInput.focus();
    });
}

if (resendBtn) {
    resendBtn.addEventListener("click", () => {
        sendCode();
    });
}

// فوکوس اولیه
if (phoneStep && !phoneStep.classList.contains("d-none") && phoneInput) {
    phoneInput.focus();
}
