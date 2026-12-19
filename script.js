const backgroundVideo = document.getElementById("backgroundVideo");
const backgroundMusic = document.getElementById("backgroundMusic");
const letter = document.getElementById("letter");
const letterWrap = document.getElementById("letterWrap");
const hint = document.querySelector(".hint");

// Настройки видео
if (
  backgroundVideo &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  backgroundVideo.pause();
}

// Настройки музыки
if (backgroundMusic) {
  backgroundMusic.volume = 0.5;

  // Пробуем запустить музыку автоматически
  function startMusic() {
    backgroundMusic.play()
      .then(() => {
        // Музыка успешно запущена
        document.removeEventListener("click", startMusic);
        document.removeEventListener("touchstart", startMusic);
        document.removeEventListener("keydown", startMusic);
      })
      .catch((error) => {
        console.log("Браузер пока не разрешил запуск музыки.", error);
      });
  }

  // Попытка запуска при открытии сайта
  startMusic();

  // Если автозапуск заблокирован, ждём первого действия пользователя
  document.addEventListener("click", startMusic);
  document.addEventListener("touchstart", startMusic);
  document.addEventListener("keydown", startMusic);
}

// Эффект освещения и наклона письма
function updateLetterLight(event) {
  if (window.matchMedia("(pointer: coarse)").matches) return;

  const rect = letter.getBoundingClientRect();

  const x = ((event.clientX - rect.left) / rect.width) * 100;
  const y = ((event.clientY - rect.top) / rect.height) * 100;

  const tiltX = (50 - y) * 0.035;
  const tiltY = (x - 50) * 0.035;

  letter.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;

  letter.style.setProperty("--cursor-x", `${x}%`);
  letter.style.setProperty("--cursor-y", `${y}%`);
}

// Возвращение письма в исходное положение
function resetLetterLight() {
  letter.style.transform = "";
}

// Управление эффектами письма
if (letterWrap && letter) {
  letterWrap.addEventListener("mousemove", updateLetterLight);
  letterWrap.addEventListener("mouseleave", resetLetterLight);
}

// Скрытие подсказки через 8,5 секунд
if (hint) {
  window.setTimeout(() => {
    hint.style.opacity = "0";
  }, 8500);
}