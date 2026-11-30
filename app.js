(() => {
  const SOFT_VOLUME = 0.025;
  const OPEN_MS = 2400;

  const stage = document.getElementById("stage");
  const envelope = document.getElementById("envelope");
  const openEnvelopeBtn = document.getElementById("open-envelope");
  const letter = document.getElementById("carta");
  const oldSeal = document.getElementById("old-letter-seal");
  const openOldBtn = document.getElementById("open-old-letter");
  const oldSheet = document.getElementById("old-letter-sheet");
  const oldSection = document.getElementById("carta-antiga");
  const ambient = document.getElementById("ambient");
  const video = document.getElementById("song-video");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let opening = false;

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

  function finishOpen() {
    stage.classList.add("is-gone");
    letter.hidden = false;
    letter.classList.add("is-revealed");
    document.body.classList.add("is-letter-open");
    window.setTimeout(() => {
      letter.classList.add("is-settled");
    }, 50);
  }

  function openEnvelope() {
    if (opening) return;
    opening = true;
    openEnvelopeBtn.setAttribute("aria-expanded", "true");
    openEnvelopeBtn.disabled = true;
    startAmbient();

    if (reduceMotion) {
      finishOpen();
      return;
    }

    envelope.classList.add("is-opening");
    stage.classList.add("is-opening");

    // Seal breaks → flap → letter rises → settle into full letter
    window.setTimeout(() => envelope.classList.add("is-flap-open"), 280);
    window.setTimeout(() => envelope.classList.add("is-letter-rising"), 720);
    window.setTimeout(() => {
      envelope.classList.add("is-letter-unfold");
      stage.classList.add("is-handoff");
    }, 1400);
    window.setTimeout(() => {
      finishOpen();
    }, OPEN_MS);
  }

  function openOldLetter() {
    if (oldSection.classList.contains("is-opening") || oldSection.classList.contains("is-open")) {
      return;
    }
    oldSection.classList.add("is-opening");
    openOldBtn.disabled = true;
    openOldBtn.setAttribute("aria-expanded", "true");

    if (reduceMotion) {
      oldSection.classList.add("is-open");
      oldSeal.hidden = true;
      oldSheet.hidden = false;
      return;
    }

    oldSeal.classList.add("is-breaking");
    window.setTimeout(() => {
      oldSeal.hidden = true;
      oldSheet.hidden = false;
      oldSection.classList.add("is-open");
    }, 420);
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
