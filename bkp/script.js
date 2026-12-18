/* Edit the event details below. Date/time use India Standard Time (+05:30). */
const EVENT = {
  date: "2027-01-10T18:00:00+05:30",
  calendarDurationHours: 3, // Default calendar slot: 6:00–9:00 PM (change if needed)
  time: "6:00 PM onwards",
  venue: "Seasons 24 Banquets, Dhanori",
  address: "9th Floor, Triaa, Vasantam City Center, Dhanori Rd, Siddartha Nagar, Dhanori, Pune, Maharashtra 411015",
  mapUrl: "", // Optional Google Maps directions link
  rsvpUrl: "", // Optional WhatsApp, phone link, or RSVP form URL
};

const $ = (id) => document.getElementById(id);
const welcome = $("welcome");
const openButton = $("open-invite");
const confettiLayer = $("confetti");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const soundButton = $("sound-button");
const scratchCanvas = $("scratch-canvas");
const scratchArea = $("scratch-area");
const scratchContext = scratchCanvas.getContext("2d", { willReadFrequently: true });
let audioContext;
let musicTimer;
let musicEnabled = false;
let scratching = false;
let lastScratchPoint;

function updateEventDetails() {
  const dateEl = $("event-date");
  const dateNote = $("event-date-note");
  const timeEl = $("event-time");
  const venueEl = $("venue-name");
  const addressEl = $("venue-address");
  const mapLink = $("map-link");
  const mapEmbed = $("map-embed");
  const calendarLink = $("calendar-link");
  const rsvpLink = $("rsvp-link");
  const rsvpPending = $("rsvp-pending");
  const date = EVENT.date ? new Date(EVENT.date) : null;
  const validDate = date && !Number.isNaN(date.getTime());

  if (validDate) {
    dateEl.textContent = new Intl.DateTimeFormat("en", {
      weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata",
    }).format(date);
    dateNote.textContent = "A day sprinkled with birthday magic";
    $("countdown-caption").textContent = "Counting down to Pahal's big day.";
    $("countdown").hidden = false;
    startCountdown(date.getTime());

    const endDate = new Date(date.getTime() + EVENT.calendarDurationHours * 60 * 60 * 1000);
    const calendarDate = (value) => value.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const calendarParams = new URLSearchParams({
      action: "TEMPLATE",
      text: "Pahal's 1st Birthday — Fairytale & Butterfly Celebration",
      dates: `${calendarDate(date)}/${calendarDate(endDate)}`,
      details: "Come celebrate Pahal's first birthday with butterflies, birthday cake and a little fairytale magic. Starts at 6:00 PM India Standard Time.",
      location: `${EVENT.venue}, ${EVENT.address}`,
    });
    calendarLink.href = `https://calendar.google.com/calendar/render?${calendarParams.toString()}`;
  }

  if (EVENT.time.trim()) timeEl.textContent = EVENT.time.trim();
  if (EVENT.venue.trim()) venueEl.textContent = EVENT.venue.trim();
  if (EVENT.address.trim()) addressEl.textContent = EVENT.address.trim();

  const mapUrl = EVENT.mapUrl.trim() || (EVENT.address.trim()
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(EVENT.address.trim())}`
    : "");
  if (mapUrl) {
    mapLink.href = mapUrl;
    mapLink.target = "_blank";
    mapLink.rel = "noreferrer";
    mapLink.hidden = false;
  }
  if (mapEmbed && EVENT.address.trim()) {
    mapEmbed.src = `https://maps.google.com/maps?q=${encodeURIComponent(EVENT.address.trim())}&output=embed`;
  }

  if (EVENT.rsvpUrl.trim()) {
    rsvpLink.href = EVENT.rsvpUrl.trim();
    rsvpLink.target = "_blank";
    rsvpLink.rel = "noreferrer";
    rsvpLink.hidden = false;
    rsvpPending.hidden = true;
  }
}

let countdownInterval;
function startCountdown(target) {
  window.clearInterval(countdownInterval);
  const tick = () => {
    const remaining = Math.max(0, target - Date.now());
    const days = Math.floor(remaining / 86_400_000);
    const hours = Math.floor((remaining / 3_600_000) % 24);
    const minutes = Math.floor((remaining / 60_000) % 60);
    const seconds = Math.floor((remaining / 1_000) % 60);
    $("days").textContent = String(days).padStart(2, "0");
    $("hours").textContent = String(hours).padStart(2, "0");
    $("minutes").textContent = String(minutes).padStart(2, "0");
    $("seconds").textContent = String(seconds).padStart(2, "0");
    if (remaining <= 0) window.clearInterval(countdownInterval);
  };
  tick();
  countdownInterval = window.setInterval(tick, 1000);
}

function showerConfetti(amount = 74) {
  if (reducedMotion) return;
  const colors = ["#cf78b5", "#f2cf78", "#a9c9ed", "#b6d9cf", "#bca4e8", "#f4a5bc"];
  for (let i = 0; i < amount; i += 1) {
    const piece = document.createElement("i");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.setProperty("--fall", `${2.5 + Math.random() * 2.3}s`);
    piece.style.setProperty("--drift", `${Math.random() * 26 - 13}vw`);
    piece.style.setProperty("--spin", `${Math.random() * 1000 + 360}deg`);
    piece.style.width = `${5 + Math.random() * 6}px`;
    piece.style.height = `${8 + Math.random() * 10}px`;
    confettiLayer.append(piece);
    piece.addEventListener("animationend", () => piece.remove(), { once: true });
  }
}

function setSoundButtonState(enabled) {
  musicEnabled = enabled;
  soundButton.classList.toggle("is-playing", enabled);
  soundButton.setAttribute("aria-pressed", String(enabled));
  soundButton.setAttribute("aria-label", enabled ? "Turn birthday music off" : "Turn birthday music on");
  soundButton.title = enabled ? "Turn birthday music off" : "Turn birthday music on";
  soundButton.querySelector("span").textContent = enabled ? "♫" : "♪";
}

function playBell(frequency, startAt, duration = 1.15, volume = 0.022) {
  if (!audioContext) return;
  const oscillator = audioContext.createOscillator();
  const overtone = audioContext.createOscillator();
  const mainGain = audioContext.createGain();
  const overtoneGain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, startAt);
  overtone.type = "sine";
  overtone.frequency.setValueAtTime(frequency * 2.01, startAt);
  mainGain.gain.setValueAtTime(0.0001, startAt);
  mainGain.gain.exponentialRampToValueAtTime(volume, startAt + 0.035);
  mainGain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  overtoneGain.gain.setValueAtTime(0.0001, startAt);
  overtoneGain.gain.exponentialRampToValueAtTime(volume * 0.2, startAt + 0.025);
  overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration * 0.62);
  oscillator.connect(mainGain).connect(audioContext.destination);
  overtone.connect(overtoneGain).connect(audioContext.destination);
  oscillator.start(startAt);
  overtone.start(startAt);
  oscillator.stop(startAt + duration + 0.04);
  overtone.stop(startAt + duration + 0.04);
}

function playMusicPhrase() {
  if (!audioContext || !musicEnabled) return;
  const startAt = audioContext.currentTime + 0.06;
  const melody = [659.25, 783.99, 880, 1046.5, 880, 783.99, 698.46, 880];
  melody.forEach((frequency, index) => playBell(frequency, startAt + index * 0.43, 0.95, 0.012));
  playBell(329.63, startAt, 2.2, 0.006);
  playBell(392, startAt + 2.2, 1.5, 0.005);
}

async function setMusicEnabled(enabled) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    soundButton.title = "Sound is not supported in this browser";
    soundButton.setAttribute("aria-label", "Sound is not supported in this browser");
    return;
  }

  if (!enabled) {
    window.clearInterval(musicTimer);
    if (audioContext && audioContext.state === "running") await audioContext.suspend();
    setSoundButtonState(false);
    return;
  }

  try {
    audioContext ||= new AudioContextClass();
    await audioContext.resume();
    setSoundButtonState(true);
    const now = audioContext.currentTime + 0.05;
    [783.99, 987.77, 1174.66].forEach((frequency, index) => playBell(frequency, now + index * 0.17, 1.1, 0.022));
    playMusicPhrase();
    window.clearInterval(musicTimer);
    musicTimer = window.setInterval(playMusicPhrase, 6500);
  } catch {
    setSoundButtonState(false);
  }
}

function resizeScratchCard() {
  if (!scratchContext || scratchArea.classList.contains("is-revealed")) return;
  const { width, height } = scratchArea.getBoundingClientRect();
  if (!width || !height) return;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  scratchCanvas.width = Math.round(width * pixelRatio);
  scratchCanvas.height = Math.round(height * pixelRatio);
  scratchContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  const foil = scratchContext.createLinearGradient(0, 0, width, height);
  foil.addColorStop(0, "#c9b3e5");
  foil.addColorStop(0.33, "#f9e5f2");
  foil.addColorStop(0.67, "#d7c3ee");
  foil.addColorStop(1, "#efd5dc");
  scratchContext.globalCompositeOperation = "source-over";
  scratchContext.fillStyle = foil;
  scratchContext.fillRect(0, 0, width, height);
  scratchContext.strokeStyle = "rgba(255,255,255,.48)";
  scratchContext.lineWidth = 1;
  for (let x = -height; x < width; x += 13) {
    scratchContext.beginPath();
    scratchContext.moveTo(x, 0);
    scratchContext.lineTo(x + height, height);
    scratchContext.stroke();
  }
  for (let i = 0; i < 35; i += 1) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    scratchContext.fillStyle = i % 3 === 0 ? "rgba(255,248,218,.9)" : "rgba(255,255,255,.64)";
    scratchContext.beginPath();
    scratchContext.arc(x, y, Math.random() * 1.5 + 0.5, 0, Math.PI * 2);
    scratchContext.fill();
  }
  scratchContext.fillStyle = "#745a91";
  scratchContext.textAlign = "center";
  scratchContext.textBaseline = "middle";
  scratchContext.font = "700 11px 'DM Sans', sans-serif";
  scratchContext.fillText("SCRATCH TO REVEAL", width / 2, height / 2);
  scratchContext.fillStyle = "#83689b";
  scratchContext.font = "600 8px 'DM Sans', sans-serif";
  scratchContext.fillText("A LITTLE BIRTHDAY SURPRISE", width / 2, height / 2 + 17);
  scratchContext.fillStyle = "#a06ea8";
  scratchContext.font = "19px Georgia, serif";
  scratchContext.fillText("✧", width / 2, height / 2 - 19);
  scratchContext.globalCompositeOperation = "destination-out";
}

function revealDate() {
  if (scratchArea.classList.contains("is-revealed")) return;
  scratchArea.classList.add("is-revealed");
  scratchCanvas.setAttribute("aria-label", `Party date revealed: ${$("event-date").textContent}`);
  playRevealChime();
  showerConfetti(38);
}

function playRevealChime() {
  if (!audioContext || !musicEnabled) return;
  const startAt = audioContext.currentTime + 0.04;
  [880, 1046.5, 1318.5].forEach((frequency, index) => playBell(frequency, startAt + index * 0.14, 1.05, 0.026));
}

function scratchPoint(event) {
  const rect = scratchCanvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

function eraseScratch(point) {
  scratchContext.save();
  scratchContext.globalCompositeOperation = "destination-out";
  scratchContext.lineWidth = 36;
  scratchContext.lineCap = "round";
  scratchContext.lineJoin = "round";
  scratchContext.beginPath();
  if (lastScratchPoint) {
    scratchContext.moveTo(lastScratchPoint.x, lastScratchPoint.y);
    scratchContext.lineTo(point.x, point.y);
    scratchContext.stroke();
  } else {
    scratchContext.arc(point.x, point.y, 19, 0, Math.PI * 2);
    scratchContext.fill();
  }
  scratchContext.restore();
  lastScratchPoint = point;
}

function checkScratchProgress() {
  const pixels = scratchContext.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
  let sampled = 0;
  let cleared = 0;
  for (let alpha = 3; alpha < pixels.length; alpha += 64) {
    sampled += 1;
    if (pixels[alpha] < 100) cleared += 1;
  }
  if (sampled && cleared / sampled >= 0.36) revealDate();
}

scratchCanvas.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  scratching = true;
  lastScratchPoint = null;
  scratchCanvas.setPointerCapture(event.pointerId);
  eraseScratch(scratchPoint(event));
});
scratchCanvas.addEventListener("pointermove", (event) => {
  if (scratching) eraseScratch(scratchPoint(event));
});
scratchCanvas.addEventListener("pointerup", () => {
  if (!scratching) return;
  scratching = false;
  lastScratchPoint = null;
  checkScratchProgress();
});
scratchCanvas.addEventListener("pointercancel", () => {
  scratching = false;
  lastScratchPoint = null;
});
scratchCanvas.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    revealDate();
  }
});
soundButton.addEventListener("click", () => setMusicEnabled(!musicEnabled));

openButton.addEventListener("click", () => {
  if (welcome.dataset.state) return;
  welcome.dataset.state = "open";
  welcome.classList.add("is-unwrapping");
  showerConfetti(96);
  setMusicEnabled(true);
  window.setTimeout(() => { welcome.classList.add("is-revealing"); playRevealChime(); showerConfetti(44); }, 1300);
  window.setTimeout(() => welcome.classList.add("is-opening"), 4300);
  window.setTimeout(() => welcome.remove(), 5550);
});

$("sparkle-button").addEventListener("click", () => showerConfetti(46));

if ("IntersectionObserver" in window && !reducedMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.13 });
  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
} else {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
}

updateEventDetails();
resizeScratchCard();
window.addEventListener("resize", resizeScratchCard);

/* Enhancements: flying butterflies and flip cards */
function launchButterfly() {
  if (reducedMotion || document.hidden) return;
  const fly = document.createElement("span");
  const symbols = ["🦋", "🦋", "✨", "🌸"];
  fly.className = "fly";
  fly.textContent = symbols[Math.floor(Math.random() * symbols.length)];
  fly.style.top = `${10 + Math.random() * 75}vh`;
  fly.style.setProperty("--t", `${8 + Math.random() * 6}s`);
  document.body.append(fly);
  fly.addEventListener("animationend", () => fly.remove(), { once: true });
}
openButton.addEventListener("click", () => {
  launchButterfly();
  window.setInterval(launchButterfly, 3200);
}, { once: true });

document.querySelectorAll(".flip-card").forEach((card) => {
  card.addEventListener("click", () => {
    const flipped = card.getAttribute("aria-pressed") !== "true";
    card.setAttribute("aria-pressed", String(flipped));
    if (flipped) showerConfetti(18);
  });
});

/* Split the finale text into letters for the staggered reveal */
function splitLetters(el) {
  const text = el.textContent;
  el.textContent = "";
  [...text].forEach((char, index) => {
    const span = document.createElement("span");
    span.className = "letter";
    span.style.setProperty("--i", index);
    span.textContent = char === " " ? "\u00a0" : char;
    el.append(span);
  });
}
splitLetters($("finale-name"));
splitLetters($("finale-title"));
