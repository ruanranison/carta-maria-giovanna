(() => {
  const SOFT_VOLUME = 0.008;
  const FADE_IN_MS = 6500;
  const LOOP_FADE_MS = 3200;

  const stage = document.getElementById("stage");
  const envelope = document.getElementById("envelope");
  const openEnvelopeBtn = document.getElementById("open-envelope");
  const letter = document.getElementById("carta");
  const oldSection = document.getElementById("carta-antiga");
  const oldEnvelope = document.getElementById("old-envelope");
  const openOldBtn = document.getElementById("open-old-letter");
  const ambient = document.getElementById("ambient");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let opening = false;
  let openingOld = false;
  let volumeRaf = 0;
  let loopFadingOut = false;
  let ambientWanted = false;

  if (letter) letter.setAttribute("aria-hidden", "true");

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

  function wait(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  async function openMainEnvelope() {
    if (opening) return;
    opening = true;
    openEnvelopeBtn.setAttribute("aria-expanded", "true");
    openEnvelopeBtn.disabled = true;
    startAmbient();

    if (reduceMotion) {
      envelope.classList.add("is-opening", "is-flap-open", "is-letter-rising", "is-expanded");
      document.body.classList.add("is-letter-open");
      stage.setAttribute("aria-label", "Carta");
      letter.setAttribute("aria-hidden", "false");
      letter.focus?.();
      return;
    }

    // Seal releases
    envelope.classList.add("is-opening");
    await wait(280);

    // Flap lifts; pocket is already in front so the paper can leave through the V
    envelope.classList.add("is-flap-open");
    await wait(780);

    // Paper rises from behind the pocket
    envelope.classList.add("is-letter-rising");
    await wait(1250);

    // Chrome fully leaves; same paper becomes the reading sheet
    envelope.classList.add("is-expanded");
    window.scrollTo(0, 0);
    document.body.classList.add("is-letter-open");
    stage.setAttribute("aria-label", "Carta");
    letter.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => window.scrollTo(0, 0));
  }

  async function openOldLetter() {
    if (openingOld || oldEnvelope.classList.contains("is-expanded")) return;
    openingOld = true;
    openOldBtn.setAttribute("aria-expanded", "true");
    openOldBtn.disabled = true;

    if (reduceMotion) {
      oldEnvelope.classList.add("is-opening", "is-flap-open", "is-letter-rising", "is-expanded");
      oldSection.classList.add("is-open");
      return;
    }

    oldEnvelope.classList.add("is-opening");
    await wait(240);
    oldEnvelope.classList.add("is-flap-open");
    await wait(700);
    oldEnvelope.classList.add("is-letter-rising");
    await wait(1100);
    oldEnvelope.classList.add("is-expanded");
    oldSection.classList.add("is-open");
  }

  openEnvelopeBtn.addEventListener("click", () => {
    openMainEnvelope();
  });
  openOldBtn.addEventListener("click", () => {
    openOldLetter();
  });
})();
