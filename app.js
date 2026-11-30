(() => {
  const AMBIENT_VOLUME = 0.15;

  const envelope = document.getElementById("envelope");
  const openEnvelopeBtn = document.getElementById("open-envelope");
  const letter = document.getElementById("carta");
  const oldSeal = document.getElementById("old-letter-seal");
  const openOldBtn = document.getElementById("open-old-letter");
  const oldSheet = document.getElementById("old-letter-sheet");
  const oldSection = document.getElementById("carta-antiga");
  const ambient = document.getElementById("ambient");
  const ambientBar = document.getElementById("ambient-bar");
  const ambientToggle = document.getElementById("ambient-toggle");
  const video = document.getElementById("song-video");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let ambientWanted = true;

  function syncAmbientButton() {
    const on = ambientWanted && !ambient.paused;
    ambientToggle.setAttribute("aria-pressed", on ? "true" : "false");
    ambientToggle.textContent = on ? "Som ambiente ligado" : "Som ambiente";
  }

  async function startAmbient() {
    if (!ambientWanted) return;
    ambient.volume = AMBIENT_VOLUME;
    try {
      await ambient.play();
    } catch {
      // Autoplay blocked until another gesture; toggle still available.
    }
    syncAmbientButton();
  }

  function pauseAmbient() {
    ambient.pause();
    syncAmbientButton();
  }

  function resumeAmbientIfWanted() {
    if (!ambientWanted) return;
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
    ambientBar.hidden = false;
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

  ambientToggle.addEventListener("click", () => {
    ambientWanted = !ambientWanted;
    if (ambientWanted) {
      if (video && !video.paused) {
        // Keep preference on; resume when video stops.
        syncAmbientButton();
      } else {
        startAmbient();
      }
    } else {
      pauseAmbient();
    }
    syncAmbientButton();
  });

  if (video) {
    video.addEventListener("play", () => {
      pauseAmbient();
    });
    video.addEventListener("pause", () => {
      resumeAmbientIfWanted();
    });
    video.addEventListener("ended", () => {
      resumeAmbientIfWanted();
    });
  }

  // Initial a11y state
  openEnvelopeBtn.setAttribute("aria-expanded", "false");
  openOldBtn.setAttribute("aria-expanded", "false");
  syncAmbientButton();
})();
