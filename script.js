```javascript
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
// 2. ФОНОВАЯ МУЗЫКА
// ======================================

if (backgroundMusic) {

    // Громкость музыки
    backgroundMusic.volume = 0.5;

    // Повторное воспроизведение
    backgroundMusic.loop = true;

    // Запуск музыки
    function startMusic() {

        if (!backgroundMusic.paused) return;

        backgroundMusic.play()
            .then(() => {

                // Убираем обработчики после успешного запуска
                document.removeEventListener("click", startMusic);
                document.removeEventListener("touchstart", startMusic);
                document.removeEventListener("keydown", startMusic);

                console.log("Музыка успешно запущена.");

            })
            .catch(() => {

                console.log(
                    "Браузер заблокировал автозапуск. Ожидание действия пользователя."
                );

            });
    }

    // Пробуем включить музыку сразу при открытии сайта
    startMusic();

    // Если браузер запретил автозапуск,
    // ждём первого взаимодействия с сайтом
    document.addEventListener("click", startMusic);
    document.addEventListener("touchstart", startMusic);
    document.addEventListener("keydown", startMusic);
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
```
