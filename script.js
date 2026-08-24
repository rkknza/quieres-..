const sparkleLayer = document.querySelector(".sparkle-layer");
const petalField = document.querySelector(".petal-field");
const musicButton = document.getElementById("musicButton");
const romanticAudio = document.getElementById("romanticAudio");
const surpriseButton = document.getElementById("surpriseButton");
const floatingNote = document.getElementById("floatingNote");
const letterButton = document.getElementById("letterButton");
const secretMessage = document.getElementById("secretMessage");
const reasonDisplay = document.getElementById("reasonDisplay");
const reasonImage = document.getElementById("reasonImage");
const reasonTag = document.getElementById("reasonTag");
const reasonTitle = document.getElementById("reasonTitle");
const reasonBody = document.getElementById("reasonBody");
const reasonChips = [...document.querySelectorAll(".reason-chip")];
const noButton = document.getElementById("noButton");
const yesButton = document.getElementById("yesButton");
const proposalStage = document.getElementById("proposalStage");
const answerPanel = document.getElementById("answerPanel");
const toast = document.getElementById("toast");

let audioContext;
let masterGain;
let musicTimer;
let isPlaying = false;
let usingSynthMusic = false;
let toastTimer;

const reasons = [
  {
    tag: "Razon 1",
    title: "Tu forma de ser",
    body:
      "Me gusta como haces que las cosas simples tengan otro brillo. Hay algo en ti que se siente sincero, lindo y dificil de olvidar.",
    image:
      "assets/kitty-heart.jpg",
    alt: "Hello Kitty sosteniendo un corazon rosado",
  },
  {
    tag: "Razon 2",
    title: "Tu sonrisa",
    body:
      "Tu sonrisa tiene esa magia de cambiar el ambiente completo. Si pudiera guardarla en una cancion, sonaria como esta pagina.",
    image:
      "assets/kitty-teamo.jpg",
    alt: "Hello Kitty sosteniendo una nota que dice Te Amo",
  },
  {
    tag: "Razon 3",
    title: "Tu energia",
    body:
      "Hay personas que llegan y hacen que todo se sienta mas vivo. Tu tienes esa energia bonita que dan ganas de cuidar.",
    image:
      "assets/reason-3.svg",
    alt: "Ilustracion de un corazon rosado brillante",
  },
  {
    tag: "Razon 4",
    title: "Lo que despiertas",
    body:
      "Contigo nace esa ilusion dulce de querer intentar, construir, aprender y hacer las cosas bien desde el primer dia.",
    image:
      "assets/reason-4.svg",
    alt: "Ilustracion de un lazo y un corazon rosado",
  },
];

const romanticMessages = [
  "Danae, esta pagina acaba de suspirar por ti.",
  "Renzo preparo esto con nervios bonitos.",
  "Aqui hay mucho rosita y mucho sentimiento.",
  "Dato importante: el boton de Si combina contigo.",
  "La musica empieza cuando tu corazon le da permiso.",
];

function showToast(message) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function createSparkle() {
  const sparkle = document.createElement("span");
  sparkle.className = "sparkle";
  sparkle.style.left = `${Math.random() * 100}%`;
  sparkle.style.top = `${35 + Math.random() * 60}%`;
  sparkle.style.setProperty("--sparkle-x", `${-40 + Math.random() * 80}px`);
  sparkle.style.animationDuration = `${1.6 + Math.random() * 1.8}s`;
  sparkleLayer.appendChild(sparkle);
  sparkle.addEventListener("animationend", () => sparkle.remove());
}

function createPetal() {
  const petal = document.createElement("span");
  petal.className = "petal";
  petal.style.left = `${Math.random() * 100}%`;
  petal.style.width = `${0.7 + Math.random() * 0.75}rem`;
  petal.style.height = `${1 + Math.random() * 1.1}rem`;
  petal.style.opacity = `${0.45 + Math.random() * 0.4}`;
  petal.style.setProperty("--petal-x", `${-120 + Math.random() * 240}px`);
  petal.style.animationDuration = `${7 + Math.random() * 8}s`;
  petal.style.animationDelay = `${Math.random() * 1.3}s`;
  petalField.appendChild(petal);
  petal.addEventListener("animationend", () => petal.remove());
}

function animateCounters() {
  const counters = [...document.querySelectorAll(".counter-number")];
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const counter = entry.target;
        const target = Number(counter.dataset.count);
        const startTime = performance.now();
        const duration = 1300 + target * 3;

        function tick(now) {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          counter.textContent = Math.round(target * eased);
          if (progress < 1) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
        observer.unobserve(counter);
      });
    },
    { threshold: 0.55 },
  );

  counters.forEach((counter) => observer.observe(counter));
}

function setReason(index) {
  const reason = reasons[index];
  reasonChips.forEach((chip) => chip.classList.toggle("active", Number(chip.dataset.reason) === index));
  reasonDisplay.style.opacity = "0";
  reasonDisplay.style.transform = "translateY(8px)";

  window.setTimeout(() => {
    reasonImage.src = reason.image;
    reasonImage.alt = reason.alt;
    reasonTag.textContent = reason.tag;
    reasonTitle.textContent = reason.title;
    reasonBody.textContent = reason.body;
    reasonDisplay.style.opacity = "1";
    reasonDisplay.style.transform = "translateY(0)";
  }, 160);
}

function setupReasonTabs() {
  reasonDisplay.style.transition = "opacity 180ms ease, transform 180ms ease";
  reasonChips.forEach((chip) => {
    chip.addEventListener("click", () => setReason(Number(chip.dataset.reason)));
  });
}

function initializeAudio() {
  if (audioContext) return;
  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.055;
  masterGain.connect(audioContext.destination);
}

function playTone(frequency, startTime, duration, type = "sine", gain = 0.7) {
  const oscillator = audioContext.createOscillator();
  const noteGain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  noteGain.gain.setValueAtTime(0.0001, startTime);
  noteGain.gain.exponentialRampToValueAtTime(gain, startTime + 0.03);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(noteGain);
  noteGain.connect(masterGain);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.04);
}

function scheduleMelody() {
  if (!isPlaying) return;

  const now = audioContext.currentTime + 0.05;
  const notes = [392, 440, 523.25, 659.25, 587.33, 523.25, 440, 392];
  const bass = [196, 220, 261.63, 329.63];
  const step = 0.34;

  notes.forEach((frequency, index) => {
    playTone(frequency, now + index * step, 0.26, "sine", 0.62);
    if (index % 2 === 0) playTone(frequency * 2, now + index * step + 0.02, 0.18, "triangle", 0.12);
  });

  bass.forEach((frequency, index) => {
    playTone(frequency, now + index * step * 2, 0.5, "triangle", 0.22);
  });

  musicTimer = window.setTimeout(scheduleMelody, notes.length * step * 1000);
}

async function toggleMusic() {
  isPlaying = !isPlaying;
  musicButton.classList.toggle("is-playing", isPlaying);
  musicButton.setAttribute("aria-pressed", String(isPlaying));
  musicButton.querySelector(".music-label").textContent = isPlaying ? "Sonando" : "Musica";

  if (isPlaying) {
    try {
      usingSynthMusic = false;
      romanticAudio.volume = 0.48;
      await romanticAudio.play();
      showToast("Cancion de amor activada para Danae y Renzo.");
    } catch (error) {
      usingSynthMusic = true;
      initializeAudio();
      if (audioContext.state === "suspended") await audioContext.resume();
      showToast("Cancion romantica activada para Danae y Renzo.");
      scheduleMelody();
    }
  } else {
    romanticAudio.pause();
    window.clearTimeout(musicTimer);
    usingSynthMusic = false;
    showToast("Musica pausada, pero el amor sigue.");
  }
}

function releaseHeartBurst(x, y, amount = 18) {
  for (let index = 0; index < amount; index += 1) {
    const heart = document.createElement("span");
    heart.className = "burst-heart";
    heart.textContent = index % 3 === 0 ? "♡" : "♥";
    heart.style.left = `${x}px`;
    heart.style.top = `${y}px`;
    heart.style.setProperty("--heart-x", `${-130 + Math.random() * 260}px`);
    heart.style.setProperty("--heart-y", `${-180 + Math.random() * 120}px`);
    heart.style.setProperty("--heart-r", `${-90 + Math.random() * 180}deg`);
    heart.style.animationDelay = `${Math.random() * 120}ms`;
    document.body.appendChild(heart);
    heart.addEventListener("animationend", () => heart.remove());
  }
}

function moveNoButton() {
  const stageRect = proposalStage.getBoundingClientRect();
  const buttonRect = noButton.getBoundingClientRect();
  const maxX = Math.max(stageRect.width - buttonRect.width - 16, 16);
  const maxY = Math.max(stageRect.height - buttonRect.height - 16, 16);
  const nextX = 8 + Math.random() * maxX;
  const nextY = 8 + Math.random() * maxY;

  noButton.style.left = `${nextX}px`;
  noButton.style.top = `${nextY}px`;
  noButton.textContent = ["No", "¿Segura?", "Piensalo", "Mejor si", "Ups"][Math.floor(Math.random() * 5)];
}

function celebrateYes() {
  const rect = yesButton.getBoundingClientRect();
  answerPanel.classList.add("show");
  releaseHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 34);
  showToast("¡Respuesta guardada en el corazon de Renzo!");

  if (!isPlaying) toggleMusic();

  for (let index = 0; index < 24; index += 1) {
    window.setTimeout(createSparkle, index * 55);
  }
}

function setupProposalButtons() {
  noButton.addEventListener("mouseenter", moveNoButton);
  noButton.addEventListener("focus", moveNoButton);
  noButton.addEventListener("click", (event) => {
    moveNoButton();
    releaseHeartBurst(event.clientX, event.clientY, 9);
    showToast("Ese boton esta muy timido hoy.");
  });

  yesButton.addEventListener("click", celebrateYes);
}

function setupSurprises() {
  surpriseButton.addEventListener("click", (event) => {
    const message = romanticMessages[Math.floor(Math.random() * romanticMessages.length)];
    floatingNote.querySelector("strong").textContent = message;
    releaseHeartBurst(event.clientX, event.clientY, 20);
    showToast(message);
  });

  letterButton.addEventListener("click", () => {
    secretMessage.classList.toggle("show");
    letterButton.textContent = secretMessage.classList.contains("show")
      ? "Guardar mensaje secreto"
      : "Leer mensaje secreto";
  });
}

function setupFloatingEffects() {
  window.setInterval(createSparkle, 620);
  window.setInterval(createPetal, 900);

  document.addEventListener("pointermove", (event) => {
    if (Math.random() > 0.88) {
      const sparkle = document.createElement("span");
      sparkle.className = "sparkle";
      sparkle.style.left = `${event.clientX}px`;
      sparkle.style.top = `${event.clientY}px`;
      sparkle.style.setProperty("--sparkle-x", `${-18 + Math.random() * 36}px`);
      sparkle.style.animationDuration = "1.15s";
      sparkleLayer.appendChild(sparkle);
      sparkle.addEventListener("animationend", () => sparkle.remove());
    }
  });
}

musicButton.addEventListener("click", toggleMusic);
setupReasonTabs();
setupProposalButtons();
setupSurprises();
setupFloatingEffects();
animateCounters();
