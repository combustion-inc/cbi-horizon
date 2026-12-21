/* Shopify Files native player. Splide remains responsible for movement and timing. */
(() => {
  if (customElements.get('cbi-movie')) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const movies = new Set();
  // Fail closed to manual playback if visibility cannot be determined.
  const saveData = !!navigator.connection?.saveData;
  const syncAll = () => movies.forEach(movie => movie.sync());
  const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const entry of entries) {
      const movie = entry.target;
      movie.inView = entry.isIntersecting && entry.intersectionRatio >= 0.12;
      movie.sync();
    }
  }, { threshold: [0, 0.12] });

  class Movie extends HTMLElement {
    connectedCallback() {
      this.video = this.querySelector('video');
      if (!this.video || movies.has(this)) return;
      movies.add(this);
      this.events = new AbortController();
      const { signal } = this.events;
      const video = this.video;
      this.auto = this.hasAttribute('data-auto');
      this.timed = this.hasAttribute('data-timed');
      this.button = this.querySelector('.cbi-play');
      this.inView = false;
      this.selfPaused = false;
      this.failed = false;
      this.manual = false;
      video.addEventListener('pointerdown', () => { this.manual = true; }, { signal });
      video.addEventListener('keydown', () => { this.manual = true; }, { signal });
      if (video.defaultMuted) video.muted = true;
      if (this.button) {
        this.button.hidden = !video.paused;
        this.button.addEventListener('click', () => {
          this.selfPaused = false;
          this.manual = true;
          this.start(true);
        }, { signal });
      }
      video.addEventListener('play', () => {
        this.selfPaused = false;
        this.toggleAttribute('data-started', true);
        if (this.button) this.button.hidden = true;
        if (!video.muted) this.quietOthers();
      }, { signal });
      video.addEventListener('volumechange', () => {
        if (!video.muted && !video.paused) this.quietOthers();
      }, { signal });
      video.addEventListener('pause', () => {
        if (!this.stopping && !video.ended && video.paused) this.selfPaused = true;
        this.stopping = false;
      }, { signal });
      video.addEventListener('ended', () => {
        this.selfPaused = true;
        this.removeAttribute('data-started');
        if (this.button) this.button.hidden = false;
      }, { signal });
      const fail = () => {
        this.failed = true;
        this.removeAttribute('data-started');
        if (this.button) this.button.hidden = true;
        const link = this.querySelector('.cbi-video-link');
        if (link) link.hidden = false;
      };
      video.addEventListener('error', fail, { signal });
      video.querySelector('source:last-of-type')?.addEventListener('error', fail, { signal });
      // Some clients require text/vtt even when the theme CDN sends octet-stream.
      const track = video.querySelector('track');
      this.trackSource = track?.src;
      track?.addEventListener('error', async () => {
        try {
          const response = await fetch(track.src, { signal });
          if (!response.ok) return;
          const body = await response.text();
          if (signal.aborted || !body.trimStart().startsWith('WEBVTT')) return;
          this.trackURL = URL.createObjectURL(new Blob([body], { type: 'text/vtt' }));
          track.src = this.trackURL;
        } catch { /* The native player can still play if a track is offline. */ }
      }, { once: true, signal });
      if (observer) observer.observe(this);
    }
    disconnectedCallback() {
      if (!movies.delete(this)) return;
      this.events.abort();
      if (this.trackURL) {
        const track = this.video.querySelector('track');
        if (track) track.src = this.trackSource;
        URL.revokeObjectURL(this.trackURL);
        this.trackURL = null;
      }
      if (observer) observer.unobserve(this);
      this.video.pause();
    }
    quietOthers() {
      for (const movie of movies) {
        if (movie !== this && !movie.video.muted) movie.stop();
      }
    }
    stop() {
      if (!this.video.paused) {
        this.stopping = true;
        this.video.pause();
      }
    }
    start(user) {
      if (this.failed || !this.video.paused) return;
      this.video.play().then(() => {
        if (user && !this.video.paused) this.video.focus({ preventScroll: true });
      }).catch(() => {
        if (this.failed || !this.video.paused) return;
        this.removeAttribute('data-started');
        if (this.button) this.button.hidden = false;
      });
    }
    sync() {
      if (!movies.has(this) || document.pictureInPictureElement === this.video ||
          document.fullscreenElement === this.video || this.video.webkitDisplayingFullscreen) return;
      const visible = this.inView && !document.hidden && this.getClientRects().length;
      if (!observer) {
        if (document.hidden) this.stop();
        return;
      }
      if (!visible || (this.timed && !this.running)) {
        this.stop();
      } else if (this.timed || (this.auto && this.video.muted && !this.selfPaused && !motion.matches && !saveData)) {
        this.start(false);
      } else if (this.auto && motion.matches && this.video.muted && !this.manual) {
        this.stop();
      }
    }
  }
  customElements.define('cbi-movie', Movie);
  document.addEventListener('visibilitychange', syncAll);
  window.addEventListener('pageshow', syncAll);
  motion.addEventListener?.('change', syncAll);

  window.CbiMovies = {
    connect(splide) {
      const root = splide.root;
      // Splide can leave a sliver of the previous recipe onscreen after a resize.
      // Its audio must stop even if the observer still sees part of the frame.
      const refresh = () => {
        for (const movie of root.querySelectorAll('li[aria-hidden="true"] cbi-movie[data-slide]:not([data-timed])')) {
          movie.stop();
        }
        // Splide pauses its clock while a pagination button has focus.
        // Only an explicit pause should freeze the selected movie as well.
        const toggle = root.querySelector('.splide__toggle');
        const playing = toggle ? toggle.classList.contains('is-active') :
          splide.Components.Autoplay && !splide.Components.Autoplay.isPaused();
        for (const movie of root.querySelectorAll('cbi-movie[data-timed]')) {
          const slide = movie.closest('.splide__slide');
          const active = slide.classList.contains('is-active') && !slide.classList.contains('splide__slide--clone');
          movie.running = active && playing;
          if (!active && movie.hasAttribute('data-started')) {
            movie.removeAttribute('data-started');
            if (movie.video?.readyState) movie.video.currentTime = 0;
          }
          movie.sync();
        }
      };
      const afterToggle = () => queueMicrotask(refresh);
      splide.on('ready', () => {
        // A click during a focus pause doesn't emit another autoplay:pause.
        root.querySelector('.splide__toggle')?.addEventListener('click', afterToggle);
        if (saveData && root.querySelector('cbi-movie[data-timed]')) splide.Components.Autoplay.pause();
      });
      splide.on('destroy', () => root.querySelector('.splide__toggle')?.removeEventListener('click', afterToggle));
      splide.on('ready moved refresh resized hidden autoplay:play autoplay:pause', () => queueMicrotask(refresh));
      splide.on('move', () => root.querySelectorAll('cbi-movie[data-slide]').forEach(movie => movie.stop()));
    }
  };
})();
