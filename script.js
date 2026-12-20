const backgroundVideo = document.getElementById("backgroundVideo");
const backgroundMusic = document.getElementById("backgroundMusic");
const sealButton = document.getElementById("sealButton");
const sealedLetter = document.getElementById("sealedLetter");
const letter = document.getElementById("letter");
const letterWrap = document.getElementById("letterWrap");
const hint = document.getElementById("hint");

const TRACK_ENDPOINT = "https://mylove-telegram.numon-ishmatov2006.workers.dev/api/opened";

let isOpened = false;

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

function playMusicImmediately() {
    if (!backgroundMusic) return;
    backgroundMusic.currentTime = 0;
    const playPromise = backgroundMusic.play();
    if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
    }
}

function notifyOpened() {
    const params = new URLSearchParams(window.location.search);
    const recipient = (params.get("to") || "unknown").trim().slice(0, 40);

    const payload = JSON.stringify({
        recipient,
        openedAt: new Date().toISOString(),
        page: window.location.pathname || "/",
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
        platform: navigator.platform || ""
    });

    fetch(TRACK_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true
    }).catch(() => {});
}

function openLetter() {
    if (isOpened) return;
    isOpened = true;

    playMusicImmediately();
    notifyOpened();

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
