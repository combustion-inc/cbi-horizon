/* Shopify Files native player. Splide remains responsible for movement and timing. */
(() => {
  if (customElements.get('cbi-movie')) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const movies = new Set();
  // A popup can restore focus programmatically. Show the bar for keyboard navigation only.
  let usingKeys = false;
  document.addEventListener('keydown', e => { usingKeys = e.key === 'Tab'; }, true);
  document.addEventListener('pointerdown', () => { usingKeys = false; }, true);
  // Fail closed to manual playback if visibility cannot be determined.
  const saveData = !!navigator.connection?.saveData;
  const syncAll = () => movies.forEach(movie => movie.sync());
  const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const entry of entries) {
      const movie = entry.target;
      movie.visibleRatio = entry.isIntersecting ? entry.intersectionRatio : 0;
      movie.sync();
    }
  }, { threshold: [0, 0.12, 0.5] });

  class Movie extends HTMLElement {
    get inView() { return this.visibleRatio >= (this.highlight ? 0.5 : 0.12); }
    connectedCallback() {
      this.video = this.querySelector('video');
      if (!this.video || movies.has(this)) return;
      movies.add(this);
      this.events = new AbortController();
      const { signal } = this.events;
      const video = this.video;
      this.auto = this.hasAttribute('data-auto');
      this.timed = this.hasAttribute('data-timed');
      this.bar = this.querySelector('.cbi-bar');
      this.stopping = false;
      this.button = this.querySelector('.cbi-play');
      this.visibleRatio = 0;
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
        if (!this.stopping && !video.ended && video.paused) {
          if (!this.bar || video.webkitDisplayingFullscreen || !video.muted) this.selfPaused = true;
          if (this.bar && this.inView && !document.hidden && !this.selfPaused) this.setAttribute('data-needs-play', '');
        }
        this.stopping = false;
      }, { signal });
      video.addEventListener('ended', () => {
        // Keep the last frame until the next slide takes over.
        if (this.highlight) {
          this.sync();
          return;
        }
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
      this.setupBar(signal);
      if (observer) observer.observe(this);
    }
    // Keep the system player for explicit playback. Inline loops get a bottom strip
    // so WebKit never paints its central transport buttons on top of the footage.
    setupBar(signal) {
      const bar = this.bar;
      if (!bar) return;
      const video = this.video;
      const play = bar.querySelector('[data-play]');
      const sound = bar.querySelector('[data-audio]');
      const seek = bar.querySelector('input');
      const clock = bar.querySelector('.cbi-clock');
      const cc = bar.querySelector('[data-cc]');
      const expand = bar.querySelector('[data-expand]');
      const on = (target, name, fn) => target.addEventListener(name, fn, { signal });
      const stamp = n => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');
      const refresh = () => {
        const muted = video.muted || video.volume === 0;
        play.setAttribute('aria-label', video.paused ? play.dataset.playLabel : play.dataset.pauseLabel);
        sound.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
        bar.toggleAttribute('data-playing', !video.paused);
        bar.toggleAttribute('data-muted', muted);
        if (cc) cc.setAttribute('aria-pressed', String(video.textTracks[0]?.mode === 'showing'));
        if (!video.paused) this.removeAttribute('data-needs-play');
      };
      const progress = () => {
        const d = video.duration;
        seek.disabled = !(d > 0 && Number.isFinite(d));
        if (seek.disabled) return;
        const t = video.currentTime;
        seek.value = Math.round(1000 * t / d);
        seek.style.setProperty('--cbi-progress', (100 * t / d) + '%');
        clock.textContent = stamp(Math.ceil(Math.max(0, d - t)));
        seek.setAttribute('aria-valuetext', stamp(t) + ' / ' + stamp(d));
      };
      let timer, touch = false;
      const hide = () => {
        clearTimeout(timer);
        this.removeAttribute('data-show-bar');
      };
      const reveal = () => {
        clearTimeout(timer);
        this.setAttribute('data-show-bar', '');
        if (touch) timer = setTimeout(hide, 3000);
      };
      on(this, 'pointerenter', e => {
        if (e.pointerType === 'mouse') { touch = false; reveal(); }
      });
      on(this, 'pointerleave', e => { if (e.pointerType === 'mouse') hide(); });
      on(this, 'pointerdown', e => {
        touch = e.pointerType !== 'mouse';
        this.removeAttribute('data-bar-keys');
      });
      on(bar, 'focusin', () => this.toggleAttribute('data-bar-keys', usingKeys));
      on(bar, 'focusout', e => {
        if (!bar.contains(e.relatedTarget)) {
          this.removeAttribute('data-bar-keys');
          if (!touch && !this.matches(':hover')) hide();
        }
      });
      on(this, 'keydown', e => { if (e.key === 'Escape') hide(); });
      on(bar, 'click', e => { if (e.detail) reveal(); });
      on(bar, 'pointerup', reveal);
      const toggle = () => {
        this.manual = true;
        this.selfPaused = !video.paused;
        if (video.paused) this.start(true);
        else {
          video.autoplay = false;
          video.pause();
        }
      };
      on(video, 'click', e => {
        if (video.paused && this.hasAttribute('data-needs-play')) {
          toggle();
          hide();
        } else if (touch || e.pointerType === 'touch') {
          if (this.hasAttribute('data-show-bar')) hide();
          else reveal();
        } else {
          toggle();
        }
      });
      on(play, 'click', toggle);
      on(sound, 'click', () => {
        if (video.volume === 0) video.volume = 1;
        video.muted = !video.muted;
        refresh();
      });
      on(seek, 'input', () => {
        if (!seek.disabled) video.currentTime = video.duration * seek.valueAsNumber / 1000;
        reveal();
      });
      if (cc) {
        on(cc, 'click', () => {
          const track = video.textTracks[0];
          if (track) track.mode = track.mode === 'showing' ? 'disabled' : 'showing';
          refresh();
        });
        if (video.textTracks) on(video.textTracks, 'change', refresh);
      }
      const canExpand = document.fullscreenEnabled && this.requestFullscreen;
      expand.hidden = !canExpand && !video.webkitEnterFullscreen;
      on(expand, 'click', () => {
        if (document.fullscreenElement === this) document.exitFullscreen().catch(() => {});
        else if (canExpand) this.requestFullscreen().catch(() => {});
        else if (video.readyState) video.webkitEnterFullscreen?.();
      });
      on(this, 'fullscreenchange', () => {
        expand.setAttribute('aria-label', document.fullscreenElement === this ? 'Exit full screen' : 'Full screen');
      });
      for (const evt of ['playing', 'play', 'pause', 'volumechange', 'ended']) on(video, evt, refresh);
      for (const evt of ['timeupdate', 'loadedmetadata', 'durationchange']) on(video, evt, progress);
      on(video, 'error', () => { bar.hidden = true; });
      signal.addEventListener('abort', hide, { once: true });
      refresh();
      progress();
      bar.hidden = false;
      this.toggleAttribute('data-needs-play', !observer || motion.matches || saveData);
    }
    disconnectedCallback() {
      if (!movies.delete(this)) return;
      this.events.abort();
      if (this.bar) this.video.autoplay = false;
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
        if (user && this.video.controls && !this.video.paused) this.video.focus({ preventScroll: true });
      }).catch(error => {
        if (this.failed || !this.video.paused) return;
        if (error?.name === 'NotAllowedError') this.highlight?.blocked(this);
        if (this.bar && this.inView && !document.hidden && !this.selfPaused) this.setAttribute('data-needs-play', '');
        this.removeAttribute('data-started');
        if (this.button) this.button.hidden = false;
      });
    }
    sync() {
      if (!movies.has(this) || document.pictureInPictureElement === this.video ||
          document.fullscreenElement === this || document.fullscreenElement === this.video || this.video.webkitDisplayingFullscreen) return;
      const visible = this.inView && !document.hidden && this.getClientRects().length;
      if (!observer) {
        if (document.hidden) this.stop();
        return;
      }
      const canAuto = this.auto && this.video.muted && !this.selfPaused && !motion.matches && !saveData;
      if (this.bar) {
        // Give Safari the native autoplay signal only for visible, eligible muted loops.
        this.video.autoplay = Boolean(visible && canAuto);
        if (!canAuto && this.video.paused && !this.selfPaused) this.setAttribute('data-needs-play', '');
      }
      if (!visible || (this.timed && (!this.running || this.highlight?.moving))) {
        this.removeAttribute('data-show-bar');
        this.stop();
      } else if (this.highlight && this.video.ended) {
        this.highlight.advance(this);
      } else if (this.timed || canAuto) {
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

  // On mobile the active video determines the slide length, including on repeat visits.
  function connectHighlights(splide, refresh) {
    const root = splide.root;
    if (root.id !== 'highlights' || !observer) return;
    const toggle = root.querySelector('.splide__toggle');
    const clock = splide.Components.Autoplay;
    const clips = [...root.querySelectorAll('li.splide__slide:not(.splide__slide--clone) cbi-movie[data-timed]')];
    if (!toggle || !clock || !clips.length || clips.length !== splide.length) return;
    const mobile = matchMedia('(max-width: 749px)');
    const loops = clips.map(clip => clip.video.loop);
    const enabled = () => toggle.classList.contains('is-active');
    const current = clip => mobile.matches && clips[splide.index] === clip && enabled();
    const playback = {
      moving: false,
      advance(clip) {
        if (current(clip) && !this.moving) splide.go('>');
      },
      blocked(clip) {
        if (current(clip) && clip.inView && !document.hidden) {
          clock.pause();
          queueMicrotask(refresh);
        }
      }
    };
    // Splide keeps its buttons and swipe handling. Suspend only the automatic timer.
    const suspend = () => {
      if (mobile.matches && !clock.isPaused()) clock.pause(false);
    };
    const configure = () => {
      clips.forEach((clip, i) => {
        clip.highlight = mobile.matches ? playback : null;
        clip.video.loop = mobile.matches ? false : loops[i];
      });
      if (mobile.matches) {
        suspend();
        const first = clips[0];
        const poster = first.nextElementSibling;
        if (poster?.tagName === 'IMG') {
          poster.loading = 'eager';
          poster.fetchPriority = 'high';
        }
        if (!saveData && !motion.matches) first.video.preload = 'metadata';
      } else if (enabled()) {
        clock.play();
      }
      queueMicrotask(refresh);
    };
    // A swipe can settle on the same slide. Resume it there or start the chosen one.
    splide.on('move scroll dragging', () => { playback.moving = true; });
    splide.on('moved scrolled dragged', () => {
      playback.moving = false;
      if (mobile.matches) queueMicrotask(refresh);
    });
    splide.on('autoplay:play', suspend);
    mobile.addEventListener?.('change', configure);
    splide.on('destroy', () => {
      mobile.removeEventListener?.('change', configure);
      clips.forEach((clip, i) => {
        clip.highlight = null;
        clip.video.loop = loops[i];
      });
    });
    configure();
  }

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
        connectHighlights(splide, refresh);
      });
      splide.on('destroy', () => root.querySelector('.splide__toggle')?.removeEventListener('click', afterToggle));
      splide.on('ready moved scrolled refresh resized hidden autoplay:play autoplay:pause', () => queueMicrotask(refresh));
      splide.on('move', () => root.querySelectorAll('cbi-movie[data-slide]').forEach(movie => movie.stop()));
    }
  };
})();
