(() => {
  const videos = [...document.querySelectorAll(".project-card video[data-src]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const visible = new Set();
  const pausedByUser = new WeakSet();

  const load = (video) => {
    if (video.dataset.loaded) return;
    video.poster = video.dataset.poster;
    video.src = video.dataset.src;
    video.muted = true;
    video.dataset.loaded = "true";
  };

  const play = (video) => {
    if (!reducedMotion.matches && !document.hidden && !pausedByUser.has(video)) {
      video.play().catch(() => {
        // Native controls remain available when autoplay is restricted.
      });
    }
  };

  for (const video of videos) {
    video.addEventListener("pause", () => {
      if (visible.has(video) && !document.hidden && !reducedMotion.matches) {
        pausedByUser.add(video);
      }
    });
    video.addEventListener("play", () => pausedByUser.delete(video));
  }

  if (!("IntersectionObserver" in window)) {
    videos.forEach(load);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target: video, isIntersecting } of entries) {
      if (isIntersecting) {
        visible.add(video);
        load(video);
        play(video);
      } else {
        visible.delete(video);
        video.pause();
      }
    }
  }, { threshold: 0.1 });

  videos.forEach((video) => observer.observe(video));

  reducedMotion.addEventListener("change", () => {
    for (const video of visible) {
      if (reducedMotion.matches) video.pause();
      else play(video);
    }
  });

  document.addEventListener("visibilitychange", () => {
    for (const video of visible) {
      if (document.hidden) video.pause();
      else play(video);
    }
  });
})();
