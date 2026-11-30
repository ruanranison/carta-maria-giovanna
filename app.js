(() => {
  const SOFT_VOLUME = 0.018;
  const FADE_IN_MS = 6500;
  const LOOP_FADE_MS = 3200;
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
  let volumeRaf = 0;
  let loopFadingOut = false;
  let ambientWanted = false;

  if (video) {
    video.volume = SOFT_VOLUME;
  }

  function cancelVolumeAnim() {
    if (volumeRaf) {
      cancelAnimationFrame(volumeRaf);
      volumeRaf = 0;
    }
  }

  function animateVolume(audio, target, ms) {
    cancelVolumeAnim();
    const start = audio.volume;
    const delta = target - start;
    if (Math.abs(delta) < 0.0005 || ms <= 0) {
      audio.volume = target;
      return;
    }
    const t0 = performance.now();
    function frame(now) {
      const p = Math.min(1, (now - t0) / ms);
      const eased = p * p * (3 - 2 * p);
      audio.volume = Math.max(0, Math.min(1, start + delta * eased));
      if (p < 1) {
        volumeRaf = requestAnimationFrame(frame);
      } else {
        volumeRaf = 0;
      }
    }
    volumeRaf = requestAnimationFrame(frame);
  }

  async function startAmbient() {
    if (!ambient) return;
    ambientWanted = true;
    loopFadingOut = false;
    ambient.volume = 0;
    try {
      await ambient.play();
      animateVolume(ambient, SOFT_VOLUME, reduceMotion ? 0 : FADE_IN_MS);
    } catch {
      // Browser may block until another gesture.
    }
  }

  function pauseAmbient() {
    ambientWanted = false;
    cancelVolumeAnim();
    if (ambient) ambient.pause();
  }

  function resumeAmbient() {
    if (video && !video.paused) return;
    startAmbient();
  }

  if (ambient) {
    ambient.addEventListener("timeupdate", () => {
      if (!ambientWanted || ambient.paused || !ambient.duration || loopFadingOut) return;
      const remain = ambient.duration - ambient.currentTime;
      if (remain > 0 && remain <= LOOP_FADE_MS / 1000) {
        loopFadingOut = true;
        animateVolume(ambient, 0, Math.max(200, remain * 1000));
      }
    });

    ambient.addEventListener("seeked", () => {
      if (!ambientWanted || ambient.paused) return;
      if (ambient.currentTime < 0.35 && loopFadingOut) {
        ambient.volume = 0;
        animateVolume(ambient, SOFT_VOLUME, reduceMotion ? 0 : FADE_IN_MS);
        loopFadingOut = false;
      }
    });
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
