(() => {
  const SOFT_VOLUME = 0.025;
  const OPEN_MS = 2500;
  const OLD_OPEN_MS = 2100;

  const stage = document.getElementById("stage");
  const envelope = document.getElementById("envelope");
  const openEnvelopeBtn = document.getElementById("open-envelope");
  const letter = document.getElementById("carta");
  const oldSection = document.getElementById("carta-antiga");
  const oldEnvelope = document.getElementById("old-envelope");
  const openOldBtn = document.getElementById("open-old-letter");
  const oldSheet = document.getElementById("old-letter-sheet");
  const ambient = document.getElementById("ambient");
  const video = document.getElementById("song-video");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let opening = false;
  let openingOld = false;

  if (video) {
    video.volume = SOFT_VOLUME;
  }

  async function startAmbient() {
    ambient.volume = SOFT_VOLUME;
    try {
      await ambient.play();
    } catch {
      // Browser may block until another gesture.
    }
  }

  function pauseAmbient() {
    ambient.pause();
  }

  function resumeAmbient() {
    if (video && !video.paused) return;
    startAmbient();
  }

  function runEnvelopeOpen(envEl, { onDone, duration }) {
    if (reduceMotion) {
      onDone();
      return;
    }

    envEl.classList.add("is-opening");
    window.setTimeout(() => envEl.classList.add("is-flap-open"), 260);
    window.setTimeout(() => envEl.classList.add("is-letter-rising"), 700);
    window.setTimeout(() => envEl.classList.add("is-letter-unfold"), 1350);
    window.setTimeout(onDone, duration);
  }

  function finishMainOpen() {
    stage.classList.add("is-gone");
    letter.hidden = false;
    letter.classList.add("is-revealed");
    document.body.classList.add("is-letter-open");
  }

  function openEnvelope() {
    if (opening) return;
    opening = true;
    openEnvelopeBtn.setAttribute("aria-expanded", "true");
    openEnvelopeBtn.disabled = true;
    startAmbient();
    stage.classList.add("is-opening");

    runEnvelopeOpen(envelope, {
      duration: OPEN_MS,
      onDone: () => {
        stage.classList.add("is-handoff");
        window.setTimeout(finishMainOpen, reduceMotion ? 0 : 420);
      },
    });
  }

  function openOldLetter() {
    if (openingOld || oldSection.classList.contains("is-open")) return;
    openingOld = true;
    openOldBtn.setAttribute("aria-expanded", "true");
    openOldBtn.disabled = true;

    runEnvelopeOpen(oldEnvelope, {
      duration: OLD_OPEN_MS,
      onDone: () => {
        oldSection.classList.add("is-open");
        oldSheet.hidden = false;
        // Keep a beat so the open envelope is seen, then paper takes over
        window.setTimeout(() => {
          oldEnvelope.style.display = "none";
        }, reduceMotion ? 0 : 380);
      },
    });
  }

  openEnvelopeBtn.addEventListener("click", openEnvelope);
  openOldBtn.addEventListener("click", openOldLetter);

  if (video) {
    video.addEventListener("play", () => {
      video.volume = SOFT_VOLUME;
      pauseAmbient();
    });
    video.addEventListener("pause", resumeAmbient);
    video.addEventListener("ended", resumeAmbient);
  }
})();
