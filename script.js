const WORKER_NOTIFY_URL = "https://mylove-telegram.numon-ishmatov2006.workers.dev/notify";

const backgroundVideo = document.getElementById("backgroundVideo");
const backgroundMusic = document.getElementById("backgroundMusic");
const sealButton = document.getElementById("sealButton");
const sealedLetter = document.getElementById("sealedLetter");
const letter = document.getElementById("letter");
const letterWrap = document.getElementById("letterWrap");
const hint = document.getElementById("hint");

const ambientSparkles = document.getElementById("ambientSparkles");
const jimGif = document.getElementById("jimGif");
const soCloseGif = document.getElementById("soCloseGif");
const captchaCard = document.getElementById("captchaCard");
const captchaTitle = document.getElementById("captchaTitle");
const captchaForm = document.getElementById("captchaForm");
const captchaInput = document.getElementById("captchaInput");
const captchaBtn = document.getElementById("captchaBtn");
const captchaFeedback = document.getElementById("captchaFeedback");

const almostModal = document.getElementById("almostModal");
const almostContinueBtn = document.getElementById("almostContinueBtn");

const photoModal = document.getElementById("photoModal");
const photoAllowBtn = document.getElementById("photoAllowBtn");
const photoSkipBtn = document.getElementById("photoSkipBtn");

const loveOverlay = document.getElementById("loveOverlay");
const heartsLayer = document.getElementById("heartsLayer");

let isOpened = false;
let isCaptchaPassed = false;
let waitingFinalWord = false;
let savedBasePhrase = "";
let submitAttempts = 0;
let pendingSuccessMeta = null;

function sendTelegramEvent(eventName, extra = {}, onceKey = "", photoBlob = null) {
    if (!WORKER_NOTIFY_URL || WORKER_NOTIFY_URL.includes("ВАШ-ВОРКЕР")) {
        return Promise.resolve();
    }

    if (onceKey) {
        try {
            if (sessionStorage.getItem(onceKey)) return Promise.resolve();
        } catch {}
    }

    const payload = {
        event: eventName,
        recipient: "Робия",
        page: window.location.pathname,
        referrer: document.referrer || "direct",
        lang: navigator.language || "unknown",
        screen: `${window.screen.width}x${window.screen.height}`,
        time: new Date().toISOString(),
        ...extra
    };

    const hasPhoto = photoBlob instanceof Blob && photoBlob.size > 0;

    const markOnce = () => {
        if (!onceKey) return;
        try {
            sessionStorage.setItem(onceKey, "1");
        } catch {}
    };

    if (hasPhoto) {
        const form = new FormData();
        Object.entries(payload).forEach(([k, v]) => form.append(k, String(v)));
        form.append("photo", photoBlob, "selfie.jpg");

        return fetch(WORKER_NOTIFY_URL, {
            method: "POST",
            body: form
        }).then(async (res) => {
            const text = await res.text().catch(() => "");
            console.log("PHOTO RESPONSE:", res.status, text);
            if (res.ok) markOnce();
        }).catch((err) => {
            console.error("PHOTO FETCH ERROR:", err);
        });
    }

    return fetch(WORKER_NOTIFY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true
    }).then((res) => {
        if (res.ok) markOnce();
    }).catch(() => {});
}

// Уведомление в Telegram при заходе на сайт
sendTelegramEvent("visit", {}, "letter_visit_notified");

function spawnAmbientSparkles() {
    if (!ambientSparkles) return;
    ambientSparkles.innerHTML = "";

    for (let i = 0; i < 28; i++) {
        const dot = document.createElement("span");
        dot.className = "sparkle-dot";
        const size = 2 + Math.random() * 4;
        dot.style.width = `${size}px`;
        dot.style.height = `${size}px`;
        dot.style.left = `${Math.random() * 100}%`;
        dot.style.top = `${Math.random() * 100}%`;
        dot.style.setProperty("--s-dur", `${3.2 + Math.random() * 4.5}s`);
        dot.style.setProperty("--s-delay", `${Math.random() * 4}s`);
        ambientSparkles.appendChild(dot);
    }
}

spawnAmbientSparkles();

function bindGifFallback(imgEl) {
    if (!imgEl) return;
    imgEl.addEventListener("error", () => {
        const fallback = imgEl.dataset.fallback;
        if (fallback && imgEl.getAttribute("src") !== fallback) {
            imgEl.setAttribute("src", fallback);
        }
    });
}

bindGifFallback(jimGif);
bindGifFallback(soCloseGif);

if (
    backgroundVideo &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
    backgroundVideo.pause();
}

if (backgroundMusic) {
    backgroundMusic.volume = 0.5;
    backgroundMusic.loop = true;
}

if (hint) {
    hint.style.opacity = "0";
}

function playMusicImmediately() {
    if (!backgroundMusic) return;
    backgroundMusic.currentTime = 0;
    const playPromise = backgroundMusic.play();
    if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
    }
}

const baseLoveAnswers = [
    "ман туро дуст медорам"
];

const fullLoveAnswers = [
    "ман туро дуст медорам ишкам"
];

function normalizeAnswer(value) {
    return value
        .trim()
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/ӯ/g, "у")
        .replace(/қ/g, "к")
        .replace(/[.,!?;:'"«»()—-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function spawnHearts() {
    if (!heartsLayer) return;
    heartsLayer.innerHTML = "";

    const symbols = ["❤", "💖", "✨", "🥂"];
    for (let i = 0; i < 30; i++) {
        const heart = document.createElement("span");
        heart.className = "floating-heart";
        heart.textContent = symbols[i % symbols.length];
        heart.style.left = `${Math.random() * 100}%`;
        heart.style.animationDelay = `${Math.random() * 0.9}s`;
        heart.style.setProperty("--dur", `${2.1 + Math.random() * 1.5}s`);
        heartsLayer.appendChild(heart);
    }
}

function shakeCard(message) {
    if (captchaCard) {
        captchaCard.classList.remove("is-error");
        void captchaCard.offsetWidth;
        captchaCard.classList.add("is-error");
    }

    if (captchaFeedback) {
        captchaFeedback.textContent = message;
    }

    if (captchaInput) {
        captchaInput.focus();
    }
}

function openAlmostModal(originalValue, meta) {
    waitingFinalWord = true;
    savedBasePhrase = originalValue.trim();
    sendTelegramEvent("almost_answered", meta);

    if (captchaFeedback) {
        captchaFeedback.textContent = "";
    }
    if (almostModal) {
        almostModal.classList.remove("is-hidden");
        void almostModal.offsetWidth;
        almostModal.classList.add("is-visible");
    }
}

if (almostContinueBtn) {
    almostContinueBtn.addEventListener("click", () => {
        if (almostModal) {
            almostModal.classList.remove("is-visible");
            window.setTimeout(() => {
                almostModal.classList.add("is-hidden");
            }, 300);
        }

        if (captchaCard) {
            captchaCard.classList.remove("is-boosted");
            void captchaCard.offsetWidth;
            captchaCard.classList.add("is-boosted");
        }

        if (captchaTitle) {
            captchaTitle.textContent = "Калимаи охирро илова кунед";
        }
        if (captchaBtn) {
            captchaBtn.textContent = "Тасдиқ кардан";
        }
        if (captchaInput) {
            const prefix = savedBasePhrase ? `${savedBasePhrase} ` : "";
            captchaInput.value = prefix;
            captchaInput.focus();
            const len = captchaInput.value.length;
            captchaInput.setSelectionRange(len, len);
        }
    });
}

async function captureSelfieBlob() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.warn("CAMERA: getUserMedia недоступен");
        return null;
    }

    let stream;
    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false
        });

        const video = document.createElement("video");
        video.srcObject = stream;
        video.muted = true;
        video.playsInline = true;
        await video.play();

        await new Promise((resolve) => {
            if (video.videoWidth > 0 && video.videoHeight > 0) return resolve();
            video.addEventListener("loadedmetadata", resolve, { once: true });
        });
        await new Promise((resolve) => window.setTimeout(resolve, 600));

        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const blob = await new Promise((resolve) =>
            canvas.toBlob((b) => resolve(b), "image/jpeg", 0.85)
        );
        console.log("SELFIE BLOB:", blob ? `${blob.size} bytes` : "NULL");
        return blob;
    } catch (err) {
        console.error("CAMERA ERROR:", err);
        return null;
    } finally {
        if (stream) {
            stream.getTracks().forEach((track) => track.stop());
        }
    }
}

function openPhotoModal(meta) {
    pendingSuccessMeta = meta;
    if (captchaFeedback) {
        captchaFeedback.textContent = "";
    }
    if (photoModal) {
        photoModal.classList.remove("is-hidden");
    } else {
        sendTelegramEvent("full_match", meta, "letter_full_match_notified");
        handleCaptchaSuccess();
    }
}

function closePhotoModal() {
    if (photoModal) {
        photoModal.classList.add("is-hidden");
    }
}

if (photoAllowBtn) {
    photoAllowBtn.addEventListener("click", async () => {
        photoAllowBtn.disabled = true;
        if (photoSkipBtn) photoSkipBtn.disabled = true;

        const meta = pendingSuccessMeta || { attempt: submitAttempts, firstTry: submitAttempts === 1 };
        const blob = await captureSelfieBlob();

        closePhotoModal();
        await sendTelegramEvent("full_match", meta, "letter_full_match_notified", blob);
        handleCaptchaSuccess();
    });
}

if (photoSkipBtn) {
    photoSkipBtn.addEventListener("click", async () => {
        if (photoAllowBtn) photoAllowBtn.disabled = true;
        photoSkipBtn.disabled = true;

        const meta = pendingSuccessMeta || { attempt: submitAttempts, firstTry: submitAttempts === 1 };

        closePhotoModal();
        await sendTelegramEvent("full_match", meta, "letter_full_match_notified", null);
        handleCaptchaSuccess();
    });
}

function handleCaptchaSuccess() {
    if (isCaptchaPassed) return;
    isCaptchaPassed = true;
    sendTelegramEvent("captcha_passed", {}, "letter_passed_notified");

    if (captchaFeedback) {
        captchaFeedback.textContent = "";
    }

    if (captchaCard) {
        captchaCard.classList.add("is-hiding");
    }

    if (loveOverlay) {
        loveOverlay.classList.remove("is-hidden");
        loveOverlay.setAttribute("aria-hidden", "false");
        void loveOverlay.offsetWidth;
        loveOverlay.classList.add("is-visible");
        spawnHearts();
    }

    window.setTimeout(() => {
        if (captchaCard) {
            captchaCard.classList.add("is-gone");
        }
        if (loveOverlay) {
            loveOverlay.classList.remove("is-visible");
        }

        window.setTimeout(() => {
            if (loveOverlay) {
                loveOverlay.classList.add("is-hidden");
                loveOverlay.setAttribute("aria-hidden", "true");
            }
            if (sealedLetter) {
                sealedLetter.classList.remove("is-gone");
            }
            if (hint) {
                hint.style.opacity = "1";
            }
        }, 600);
    }, 3200);
}

if (captchaForm && captchaInput) {
    captchaForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (isCaptchaPassed) return;

        submitAttempts += 1;
        const meta = {
            attempt: submitAttempts,
            firstTry: submitAttempts === 1
        };

        const rawValue = captchaInput.value;
        const normalized = normalizeAnswer(rawValue);

        if (fullLoveAnswers.includes(normalized)) {
            openPhotoModal(meta);
            return;
        }

        if (baseLoveAnswers.includes(normalized)) {
            openAlmostModal(rawValue, meta);
            return;
        }

        sendTelegramEvent("wrong_answer", { ...meta, waitingFinalWord });

        if (waitingFinalWord) {
            shakeCard("Ҷавоб нопурра аст. Дубора санҷед.");
        } else {
            shakeCard("Ҷавоб нодуруст аст. Вебсайт кушода намешавад.");
        }
    });
}

function openLetter() {
    if (isOpened) return;
    isOpened = true;
    sendTelegramEvent("letter_opened", {}, "letter_opened_notified");

    playMusicImmediately();

    if (hint) {
        hint.style.opacity = "0";
    }

    if (sealedLetter) {
        sealedLetter.classList.add("is-opening");
    }

    window.setTimeout(() => {
        if (sealedLetter) {
            sealedLetter.classList.add("is-hiding");
        }
    }, 520);

    window.setTimeout(() => {
        if (sealedLetter) {
            sealedLetter.classList.add("is-gone");
        }
        if (letterWrap) {
            letterWrap.classList.remove("is-hidden");
            letterWrap.setAttribute("aria-hidden", "false");
            void letterWrap.offsetWidth;
            letterWrap.classList.add("is-revealing");
        }
    }, 1050);
}

if (sealButton) {
    sealButton.addEventListener("click", openLetter);
}

function updateLetterLight(event) {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (!letter || !isOpened) return;

    const rect = letter.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    const tiltX = (50 - y) * 0.035;
    const tiltY = (x - 50) * 0.035;

    letter.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    letter.style.setProperty("--cursor-x", `${x}%`);
    letter.style.setProperty("--cursor-y", `${y}%`);
}

function resetLetterLight() {
    if (!letter) return;
    letter.style.transform = "";
}

if (letterWrap && letter) {
    letterWrap.addEventListener("mousemove", updateLetterLight);
    letterWrap.addEventListener("mouseleave", resetLetterLight);
}
