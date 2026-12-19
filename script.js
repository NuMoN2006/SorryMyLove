const backgroundVideo = document.getElementById("backgroundVideo");
const backgroundMusic = document.getElementById("backgroundMusic");
const letter = document.getElementById("letter");
const letterWrap = document.getElementById("letterWrap");
const hint = document.querySelector(".hint");

// ======================================
// 1. НАСТРОЙКИ ФОНОВОГО ВИДЕО
// ======================================

if (
    backgroundVideo &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
    backgroundVideo.pause();
}

// ======================================
// 2. ФОНОВАЯ МУЗЫКА (АВТОЗАПУСК + ПОВТОР)
// ======================================

if (backgroundMusic) {
    backgroundMusic.volume = 0.5;
    backgroundMusic.loop = true;

    const unlockOptions = { capture: true, passive: true };

    function removeUnlockListeners() {
        document.removeEventListener("pointerdown", startMusic, unlockOptions);
        document.removeEventListener("touchstart", startMusic, unlockOptions);
        document.removeEventListener("touchend", startMusic, unlockOptions);
        document.removeEventListener("click", startMusic, { capture: true });
        document.removeEventListener("keydown", startMusic, { capture: true });
        window.removeEventListener("scroll", startMusic, unlockOptions);
    }

    function startMusic() {
        if (!backgroundMusic.paused) {
            removeUnlockListeners();
            return;
        }

        backgroundMusic.play()
            .then(() => {
                removeUnlockListeners();
            })
            .catch(() => {
                // Ждём первого касания или клика пользователя
            });
    }

    // Гарантированный повтор по окончании трека (в дополнение к loop)
    backgroundMusic.addEventListener("ended", () => {
        backgroundMusic.currentTime = 0;
        startMusic();
    });

    // Попытка автозапуска при входе на сайт
    window.addEventListener("DOMContentLoaded", startMusic);
    startMusic();

    // Запуск при первом действии на телефоне или ПК
    document.addEventListener("pointerdown", startMusic, unlockOptions);
    document.addEventListener("touchstart", startMusic, unlockOptions);
    document.addEventListener("touchend", startMusic, unlockOptions);
    document.addEventListener("click", startMusic, { capture: true });
    document.addEventListener("keydown", startMusic, { capture: true });
    window.addEventListener("scroll", startMusic, unlockOptions);

    // Продолжение при возврате во вкладку
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden && backgroundMusic.paused) {
            startMusic();
        }
    });
}

// ======================================
// 3. ЭФФЕКТ НАКЛОНА РОМАНТИЧЕСКОГО ПИСЬМА
// ======================================

function updateLetterLight(event) {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (!letter) return;

    const rect = letter.getBoundingClientRect();

    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    const tiltX = (50 - y) * 0.035;
    const tiltY = (x - 50) * 0.035;

    letter.style.transform =
        `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;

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

// ======================================
// 4. ИСЧЕЗНОВЕНИЕ ПОДСКАЗКИ
// ======================================

if (hint) {
    window.setTimeout(() => {
        hint.style.opacity = "0";
    }, 8500);
}
