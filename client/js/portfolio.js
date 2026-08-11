/* ==========================================================================
   CINEMATIC KNOWLEDGE - PORTFOLIO MODULE
   ========================================================================== */

let allVideos = [];

document.addEventListener('DOMContentLoaded', () => {
  loadVideos();
  initFilterButtons();
  initSearchInput();
  initModalListeners();
});

async function loadVideos(category = 'All', search = '') {
  const grid = document.getElementById('videoGrid');
  if (!grid) return;

  grid.innerHTML = `
    <div style="grid-column: 1/-1; text-align: center; padding: 60px; color: var(--text-muted);">
      <div class="shimmer-text" style="font-size: 1.2rem; font-weight: 700;">Loading Cinematic Videos...</div>
    </div>
  `;

  try {
    let url = `/api/videos?category=${encodeURIComponent(category)}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;

    const res = await fetch(url);
    const result = await res.json();

    if (result.success && result.data.length > 0) {
      allVideos = result.data;
      renderVideoGrid(grid, allVideos);
    } else {
      renderEmptyState(grid);
    }
  } catch (error) {
    console.warn('[Portfolio] API offline or error. Rendering fallback static videos.');
    useFallbackVideos(grid, category, search);
  }
}

function renderVideoGrid(container, videos) {
  container.innerHTML = videos.map(video => `
    <div class="video-card fade-in visible" data-id="${video._id}" onclick="openVideoModal('${video._id}')">
      <div class="video-thumbnail">
        <img src="${video.thumbnailUrl}" alt="${video.title}" loading="lazy" />
        <div class="play-overlay">
          <div class="play-btn-circle">▶</div>
        </div>
        <div class="video-badge">${video.category}</div>
        <div class="video-duration">${video.duration || '0:60'}</div>
      </div>
      <div class="video-content">
        <h3 class="video-title">${video.title}</h3>
        <p class="video-desc">${video.description}</p>
        <div class="video-meta">
          <span>👁 ${(video.views || 0).toLocaleString()} views</span>
          <span>${video.platform || 'Instagram'}</span>
        </div>
      </div>
    </div>
  `).join('');
}

function renderEmptyState(container) {
  container.innerHTML = `
    <div style="grid-column: 1/-1; text-align: center; padding: 80px 20px;" class="glass-panel">
      <h3 style="margin-bottom: 12px;">No videos found</h3>
      <p style="margin-bottom: 24px;">New cinematic stories are coming soon in this category.</p>
      <button class="btn btn-primary" onclick="loadVideos('All')">View All Videos</button>
    </div>
  `;
}

function initFilterButtons() {
  const buttons = document.querySelectorAll('.filter-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      buttons.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      const cat = e.target.getAttribute('data-filter') || 'All';
      loadVideos(cat);
    });
  });
}

function initSearchInput() {
  const searchInput = document.getElementById('portfolioSearch');
  if (!searchInput) return;

  let timeout;
  searchInput.addEventListener('input', (e) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      const activeBtn = document.querySelector('.filter-btn.active');
      const category = activeBtn ? activeBtn.getAttribute('data-filter') : 'All';
      loadVideos(category, e.target.value);
    }, 300);
  });
}

/* Dynamic Fullscreen Video Modal */
window.openVideoModal = function(id) {
  const video = allVideos.find(v => v._id === id || v.id === id);
  if (!video) return;

  const modal = document.getElementById('videoModal');
  const modalPlayer = document.getElementById('modalPlayer');
  const modalTitle = document.getElementById('modalTitle');
  const modalCategory = document.getElementById('modalCategory');
  const modalDesc = document.getElementById('modalDesc');
  const modalViews = document.getElementById('modalViews');
  const modalIgBtn = document.getElementById('modalIgBtn');
  const modalYtBtn = document.getElementById('modalYtBtn');

  if (modalPlayer) {
    modalPlayer.src = video.videoUrl;
    modalPlayer.play().catch(e => console.log('Autoplay blocked', e));
  }

  if (modalTitle) modalTitle.textContent = video.title;
  if (modalCategory) modalCategory.textContent = video.category;
  if (modalDesc) modalDesc.textContent = video.description;
  if (modalViews) modalViews.textContent = `${(video.views || 0).toLocaleString()} views • ${video.platform}`;

  if (modalIgBtn) modalIgBtn.href = video.externalUrl || CONFIG.SOCIAL_LINKS.INSTAGRAM;
  if (modalYtBtn) modalYtBtn.href = video.externalUrl || CONFIG.SOCIAL_LINKS.YOUTUBE;

  if (modal) modal.classList.add('active');
};

function initModalListeners() {
  const modal = document.getElementById('videoModal');
  const closeBtn = document.getElementById('modalCloseBtn');

  if (closeBtn && modal) {
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
}

function closeModal() {
  const modal = document.getElementById('videoModal');
  const modalPlayer = document.getElementById('modalPlayer');
  if (modalPlayer) {
    modalPlayer.pause();
    modalPlayer.src = '';
  }
  if (modal) modal.classList.remove('active');
}

function useFallbackVideos(grid, category, search) {
  const fallback = [
    {
      _id: 'v1',
      title: 'The Lost Pyramids of Antarctica: Ice Melt Uncovers Anomaly',
      description: 'Deep below 2 miles of Antarctic ice, recent satellite thermal scans revealed symmetrical geometric structures.',
      category: 'Ancient Mysteries',
      platform: 'Instagram & YouTube',
      thumbnailUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      views: 890000,
      duration: '0:58'
    },
    {
      _id: 'v2',
      title: 'What Happens inside a Black Hole Event Horizon?',
      description: 'Visualizing spaghettification and gravitational time dilation using advanced AI physics simulation rendering.',
      category: 'Space & Science',
      platform: 'YouTube Shorts',
      thumbnailUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      views: 1420000,
      duration: '0:54'
    },
    {
      _id: 'v3',
      title: 'Autonomous AI Neural Swarms in 2030',
      description: 'How bio-synthetic AI chips will enable self-replicating micro-satellites and autonomous deep-space exploration.',
      category: 'AI & Future',
      platform: 'Instagram Reels',
      thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      views: 650000,
      duration: '0:45'
    },
    {
      _id: 'v4',
      title: '5 Forgotten Empires That Dominated the Silk Road',
      description: 'From Sogdia to Parthia: how ancient trade networks generated wealthy, lost civilizations erased by time.',
      category: 'World Facts',
      platform: 'Instagram & YouTube',
      thumbnailUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      views: 420000,
      duration: '0:59'
    },
    {
      _id: 'v5',
      title: 'The Neuroscience of Deep Work & Flow State',
      description: 'How high performers manipulate dopamine and theta brainwaves to achieve 10x creative output.',
      category: 'Knowledge & Success',
      platform: 'YouTube Shorts',
      thumbnailUrl: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=1200&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoylikes.mp4',
      views: 980000,
      duration: '0:52'
    },
    {
      _id: 'v6',
      title: 'Cyberpunk Next-Gen Smart Watch Brand Integration',
      description: 'Spec-commercial showcasing futuristic wearable AI companion technology with high retention visuals.',
      category: 'Brand Content',
      platform: 'Sponsored Campaign',
      thumbnailUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
      views: 1100000,
      duration: '0:48'
    }
  ];

  allVideos = fallback;
  let filtered = fallback;
  if (category && category !== 'All') {
    filtered = filtered.filter(v => v.category.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    filtered = filtered.filter(v => v.title.toLowerCase().includes(search.toLowerCase()));
  }

  if (filtered.length > 0) {
    renderVideoGrid(grid, filtered);
  } else {
    renderEmptyState(grid);
  }
}
