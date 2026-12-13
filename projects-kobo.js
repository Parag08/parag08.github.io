(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------- category filter */
  const filterButtons = [...document.querySelectorAll('[data-kobo-filter]')];
  const cards = [...document.querySelectorAll('.kobo-card[data-category]')];

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.koboFilter;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      cards.forEach((card) => {
        const match = cat === 'all' || card.dataset.category === cat;
        card.hidden = !match;
        if (match && !reduced) {
          card.animate(
            [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
            { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          );
        }
      });
    });
  });

  /* ------------------------------------------ video viewport auto-pause & toggle */
  const mediaBlocks = [...document.querySelectorAll('.kobo-media')];
  const videos = mediaBlocks.map((m) => m.querySelector('video')).filter(Boolean);

  if (reduced) {
    videos.forEach((v) => v.pause());
  } else if ('IntersectionObserver' in window) {
    const videoObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const v = entry.target;
        if (v.dataset.userPaused === '1') return;
        if (entry.isIntersecting) v.play().catch(() => {});
        else v.pause();
      });
    }, { threshold: 0.2 });
    videos.forEach((v) => videoObs.observe(v));
  }

  /* --------------------------------------------------------- demo video lightbox */
  const dialog = document.querySelector('[data-kobo-lightbox]');
  const lbVideo = dialog?.querySelector('video');
  const lbTitle = dialog?.querySelector('[data-lb-title]');
  const lbCaption = dialog?.querySelector('[data-lb-caption]');
  const lbClose = dialog?.querySelector('[data-lb-close]');

  mediaBlocks.forEach((block) => {
    const video = block.querySelector('video');
    const toggleBtn = block.querySelector('[data-video-toggle]');
    const expandBtn = block.querySelector('[data-video-expand]');
    const card = block.closest('.kobo-card');

    if (video && toggleBtn) {
      const syncBtn = () => {
        const paused = video.paused;
        toggleBtn.setAttribute('aria-label', paused ? 'Play demo' : 'Pause demo');
        toggleBtn.textContent = paused ? '▶ Play' : '❚❚ Pause';
      };
      video.addEventListener('play', syncBtn);
      video.addEventListener('pause', syncBtn);
      toggleBtn.addEventListener('click', () => {
        if (video.paused) {
          video.dataset.userPaused = '0';
          video.play().catch(() => {});
        } else {
          video.dataset.userPaused = '1';
          video.pause();
        }
      });
      syncBtn();
    }

    if (video && expandBtn && dialog && lbVideo) {
      expandBtn.addEventListener('click', () => {
        lbVideo.src = video.currentSrc || video.getAttribute('src') || '';
        lbVideo.currentTime = video.currentTime || 0;
        if (lbTitle) lbTitle.textContent = card?.querySelector('h3')?.textContent || 'Demo';
        if (lbCaption) lbCaption.textContent = card?.querySelector('.kobo-caption')?.textContent || '';
        dialog.showModal();
        lbVideo.play().catch(() => {});
      });
    }
  });

  if (dialog && lbVideo) {
    const closeLightbox = () => {
      lbVideo.pause();
      dialog.close();
    };
    lbClose?.addEventListener('click', closeLightbox);
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeLightbox();
    });
    dialog.addEventListener('close', () => lbVideo.pause());
  }
})();
