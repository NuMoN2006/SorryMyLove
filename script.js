const backgroundVideo = document.getElementById("backgroundVideo");
const backgroundMusic = document.getElementById("backgroundMusic");
const audioToggle = document.getElementById("audioToggle");
const audioIcon = document.getElementById("audioIcon");
const audioLabel = document.getElementById("audioLabel");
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
// 2. ФОНОВАЯ МУЗЫКА (ТЕЛЕФОН + ПК)
// ======================================

if (backgroundMusic) {
    backgroundMusic.volume = 0.5;
    backgroundMusic.loop = true;

    let userMuted = false;

    function syncAudioUI(isPlaying) {
        if (!audioToggle || !audioIcon || !audioLabel) return;
        audioToggle.setAttribute("aria-pressed", String(isPlaying));
        audioIcon.textContent = isPlaying ? "🔊" : "🔇";
        audioLabel.textContent = isPlaying ? "Вкл" : "Звук";
    }

    const unlockOptions = { capture: true, passive: true };

    function removeUnlockListeners() {
        document.removeEventListener("pointerdown", startMusic, unlockOptions);
        document.removeEventListener("touchstart", startMusic, unlockOptions);
        document.removeEventListener("touchend", startMusic, unlockOptions);
        document.removeEventListener("click", startMusic, { capture: true });
        document.removeEventListener("keydown", startMusic, { capture: true });
    }

    function startMusic() {
        if (userMuted) return;
        if (!backgroundMusic.paused) {
            syncAudioUI(true);
            removeUnlockListeners();
            return;
        }

        backgroundMusic.play()
            .then(() => {
                syncAudioUI(true);
                removeUnlockListeners();
            })
            .catch(() => {
                syncAudioUI(false);
            });
    }

    // Попытка автозапуска при открытии страницы
    startMusic();

    // Первый тап, клик или клавиша запускают музыку
    document.addEventListener("pointerdown", startMusic, unlockOptions);
    document.addEventListener("touchstart", startMusic, unlockOptions);
    document.addEventListener("touchend", startMusic, unlockOptions);
    document.addEventListener("click", startMusic, { capture: true });
    document.addEventListener("keydown", startMusic, { capture: true });

    // Кнопка ручного включения/выключения
    if (audioToggle) {
        audioToggle.addEventListener("click", (event) => {
            event.stopPropagation();

            if (backgroundMusic.paused) {
                userMuted = false;
                startMusic();
            } else {
                userMuted = true;
                backgroundMusic.pause();
                syncAudioUI(false);
            }
        });
    }

    // Синхронизация при возврате на вкладку
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden && !userMuted && backgroundMusic.paused) {
            startMusic();
        } else {
            syncAudioUI(!backgroundMusic.paused);
        }
    });

    backgroundMusic.addEventListener("play", () => syncAudioUI(true));
    backgroundMusic.addEventListener("pause", () => syncAudioUI(false));
}

// ======================================
// 3. ЭФФЕКТ НАКЛОНА РОМАНТИЧЕСКОГО ПИСЬМА
// ======================================

function updateLetterLight(event) {
    // На телефонах эффект мыши не нужен
    if (window.matchMedia("(pointer: coarse)").matches) return;

    if (!letter) return;

    const rect = letter.getBoundingClientRect();

    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    const tiltX = (50 - y) * 0.035;
    const tiltY = (x - 50) * 0.035;

    // Небольшой наклон письма
    letter.style.transform =
        `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;

    // Положение светового эффекта
    letter.style.setProperty("--cursor-x", `${x}%`);
    letter.style.setProperty("--cursor-y", `${y}%`);
}

// Возвращение письма в исходное положение
function resetLetterLight() {
    if (!letter) return;

    letter.style.transform = "";
}

// Подключение эффектов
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
