(() => {
  const SOFT_VOLUME = 0.06;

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

  function openEnvelope() {
    if (reduceMotion) {
      envelope.classList.add("is-gone");
    } else {
      envelope.classList.add("is-opening");
      window.setTimeout(() => envelope.classList.add("is-gone"), 700);
    }
    letter.hidden = false;
    document.body.classList.add("is-letter-open");
    startAmbient();
    openEnvelopeBtn.setAttribute("aria-expanded", "true");
  }

  function openOldLetter() {
    oldSection.classList.add("is-open");
    oldSeal.hidden = true;
    oldSheet.hidden = false;
    openOldBtn.setAttribute("aria-expanded", "true");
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
