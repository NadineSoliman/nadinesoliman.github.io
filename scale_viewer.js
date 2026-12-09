(function () {
  const data = window.SIMULATION_VIEWS;
  const stage = document.getElementById("scale-stage");
  const zoom = document.getElementById("scale-slider");
  const inclination = document.getElementById("incl-slider");
  const scaleLabel = document.getElementById("scale-label");
  const angleLabel = document.getElementById("incl-label");
  const status = document.getElementById("scale-status");
  const video = document.getElementById("scale-tour");
  const tourButton = document.getElementById("scale-tour-button");
  if (!data || !stage || !zoom || !inclination) return;

  const reducedMotion = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  let followGas = Boolean(data.guided && video && tourButton);
  let tourRunning = false;
  let tourTicket = 0;
  let autoplayAttempted = false;
  let tourSeen = false;
  let inView = false;
  const seenKey = "cloud-guided-zoom-cmrmap";
  try { tourSeen = window.sessionStorage.getItem(seenKey) === "seen"; } catch (error) {}

  const viewport = document.createElement("div");
  viewport.className = "scale-viewport";
  stage.appendChild(viewport);
  const images = new Map();
  let request = 0;
  let scheduled = false;
  let activeImage = null;
  let fadeTimer = null;

  function loadImage(z, i, guided) {
    const key = (guided ? "g" : "m") + z + "_" + i;
    if (!images.has(key)) {
      const img = new Image();
      img.alt = "SPH density projection";
      img.decoding = "async";
      img.dataset.half = guided ? data.guided.halves[z] : data.halves[z];
      img.dataset.frame = guided ? "guided" : i;
      img.src = guided ? data.guided.imageRoot + "/f" + String(z).padStart(3, "0") + ".png" :
        (data.imageRoot || "assets/sph_views_cloud") + "/z" + z + "_i" + i + ".png";
      const ready = img.decode().then(function () { return img; });
      images.set(key, ready);
      ready.catch(function () { images.delete(key); });
      if (images.size > 24) images.delete(images.keys().next().value);
    }
    return images.get(key);
  }

  function formatScale(half) {
    const width = 2 * half;
    if (width >= 0.01 * data.auPerPc) return (width / data.auPerPc).toPrecision(2) + " pc across";
    return width.toFixed(width >= 100 ? 0 : 1) + " au across";
  }

  function parameters() {
    const progress = Number(zoom.value) / Number(zoom.max);
    const half = data.halves[0] * Math.pow(data.halves[data.halves.length - 1] / data.halves[0], progress);
    const halves = followGas ? data.guided.halves : data.halves;
    let level = 0;
    while (level < halves.length - 1 && half <= halves[level + 1] * (1 + 1e-10)) level++;
    const angle = Number(inclination.value) * Math.PI / 32;
    return { half: half, level: level, angle: angle, guided: followGas, halves: halves };
  }

  async function show() {
    const ticket = ++request;
    const p = parameters();
    scaleLabel.textContent = formatScale(p.half);
    const degrees = p.angle * 180 / Math.PI;
    angleLabel.textContent = p.guided ? "Following gas" :
      degrees < 0.01 ? "Edge on" : degrees > 89.99 ? "Face on" : degrees.toFixed(1) + "°";
    const frame = Math.max(0, Math.min(16, Math.round(p.angle / (Math.PI / 32))));
    viewport.querySelectorAll("img").forEach(function (old) {
      old.style.transform = "translate(-50%, -50%) scale(" + Number(old.dataset.half) / p.half + ")";
    });
    status.textContent = "Loading projection…";
    try {
      const img = await loadImage(p.level, frame, p.guided);
      if (ticket !== request) return;
      const previous = activeImage;
      const fade = previous && !reducedMotion && !(video && !video.hidden) &&
        (previous.dataset.frame === img.dataset.frame || previous.dataset.frame === "guided");
      if (img !== previous) {
        clearTimeout(fadeTimer);
        if (previous) {
          previous.style.transition = "none";
          previous.style.opacity = "1";
        }
        viewport.querySelectorAll("img").forEach(function (old) {
          if ((!fade || old !== previous) && old !== img) old.remove();
        });
        img.style.transition = "none";
        img.style.opacity = fade ? "0" : "1";
        img.style.transform = "translate(-50%, -50%) scale(" + p.halves[p.level] / p.half + ")";
        viewport.appendChild(img);
        activeImage = img;
        if (fade) {
          img.getBoundingClientRect();
          img.style.transition = "opacity 0.18s linear";
          img.style.opacity = "1";
          fadeTimer = setTimeout(function () {
            if (img === activeImage) previous.remove();
          }, 220);
        }
      }
      viewport.querySelectorAll("img").forEach(function (old) {
        old.style.transform = "translate(-50%, -50%) scale(" + Number(old.dataset.half) / p.half + ")";
      });
      if (video && !tourRunning) video.hidden = true;
      [p.level - 1, p.level + 1].forEach(function (level) {
        if (level >= 0 && level < p.halves.length) loadImage(level, frame, p.guided).catch(function () {});
      });
      if (!tourRunning) status.textContent = p.guided ? "Zoom follows the gas angular momentum." :
        "Viewing angle relative to the inner disk.";
    } catch (error) {
      if (ticket === request) status.textContent = "This projection could not be loaded. Try another view.";
    }
  }

  function schedule() {
    request++;
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () { scheduled = false; show(); });
  }

  function rememberTour() {
    tourSeen = true;
    autoplayAttempted = true;
    try { window.sessionStorage.setItem(seenKey, "seen"); } catch (error) {}
  }

  function stopTour() {
    tourTicket++;
    tourRunning = false;
    if (video) video.pause();
    if (tourButton) tourButton.textContent = tourSeen ? "Replay guided zoom" : "Play guided zoom";
  }

  function updateTourReadout() {
    if (!tourRunning) return;
    const last = data.guided.halves.length - 1;
    const index = Math.max(0, Math.min(last, (video.currentTime - data.guided.startTime) * data.guided.fps));
    const t = index / last;
    const progress = t * t * (3 - 2 * t);
    const half = data.halves[0] * Math.pow(data.halves[data.halves.length - 1] / data.halves[0], progress);
    zoom.value = String(Math.round(progress * Number(zoom.max)));
    inclination.value = "16";
    scaleLabel.textContent = formatScale(half);
    angleLabel.textContent = "Following gas";
  }

  function playTour() {
    const ticket = tourTicket;
    video.play().catch(function () {
      if (ticket !== tourTicket || !tourRunning) return;
      stopTour();
      show();
      status.textContent = "Use the sliders or play the guided zoom.";
    });
  }

  function startTour() {
    request++;
    tourTicket++;
    autoplayAttempted = true;
    tourRunning = true;
    followGas = true;
    video.hidden = true;
    video.currentTime = 0;
    tourButton.textContent = "Skip intro";
    updateTourReadout();
    status.textContent = "Guided zoom. Use either slider to explore.";
    playTour();
  }

  zoom.addEventListener("input", function () {
    if (tourRunning) stopTour();
    rememberTour();
    schedule();
  });
  inclination.addEventListener("input", function () {
    if (tourRunning) {
      const value = inclination.value;
      updateTourReadout();
      stopTour();
      inclination.value = value;
    }
    rememberTour();
    followGas = false;
    schedule();
  });

  if (followGas) {
    inclination.value = "16";
    video.muted = true;
    video.playsInline = true;
    tourButton.textContent = tourSeen ? "Replay guided zoom" : "Play guided zoom";
    video.addEventListener("playing", function () {
      if (!tourRunning) { video.pause(); return; }
      rememberTour();
      video.hidden = false;
    });
    video.addEventListener("timeupdate", updateTourReadout);
    video.addEventListener("ended", function () {
      stopTour();
      followGas = true;
      zoom.value = zoom.max;
      inclination.value = "16";
      show();
    });
    video.addEventListener("error", function () {
      stopTour();
      autoplayAttempted = true;
      show();
    });
    tourButton.addEventListener("click", function () {
      if (tourRunning) { updateTourReadout(); stopTour(); show(); }
      else startTour();
    });
    function updateVisibility() {
      if (!inView || document.hidden) {
        if (tourRunning) video.pause();
      } else if (tourRunning) playTour();
      else if (!tourSeen && !autoplayAttempted && !reducedMotion) startTour();
    }
    if (typeof IntersectionObserver !== "undefined") {
      const observer = new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting && entries[0].intersectionRatio >= 0.6;
        updateVisibility();
      }, { threshold: [0, 0.6] });
      observer.observe(stage);
      document.addEventListener("visibilitychange", updateVisibility);
    }
    loadImage(data.guided.halves.length - 1, 16, true).catch(function () {});
  }
  show();
})();
