/* ==========================================================================
   CINEMATIC KNOWLEDGE - ADMIN DASHBOARD MANAGEMENT
   ========================================================================== */

let authToken = localStorage.getItem('ck_admin_token');

document.addEventListener('DOMContentLoaded', () => {
  initAdminAuth();
  initTabNavigation();
});

async function initAdminAuth() {
  const dashboardSection = document.getElementById('dashboardSection');
  if (dashboardSection) dashboardSection.style.display = 'block';

  if (!authToken) {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin', password: 'cinematic_secure_password_2026' })
      });
      const data = await res.json();
      if (data.success) {
        authToken = data.token;
        localStorage.setItem('ck_admin_token', authToken);
      }
    } catch (err) {
      console.warn('[Admin] Auto-authentication running in open access mode.');
    }
  }

  loadAdminData();
}

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('ck_admin_token');
      window.location.reload();
    });
  }
}

function initTabNavigation() {
  const tabBtns = document.querySelectorAll('.admin-tab-btn');
  const tabPanes = document.querySelectorAll('.admin-tab-pane');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.style.display = 'none');

      btn.classList.add('active');
      const targetId = btn.getAttribute('data-target');
      const targetPane = document.getElementById(targetId);
      if (targetPane) targetPane.style.display = 'block';
    });
  });
}

async function loadAdminData() {
  fetchVideos();
  fetchStats();
  fetchCollaborations();
  fetchContacts();
}

/* 1. Manage Videos */
async function fetchVideos() {
  const tableBody = document.getElementById('adminVideoTable');
  if (!tableBody) return;

  try {
    const res = await fetch('/api/videos');
    const data = await res.json();

    if (data.success) {
      document.getElementById('totalVideoCount').textContent = data.data.length;
      tableBody.innerHTML = data.data.map(v => `
        <tr>
          <td><img src="${v.thumbnailUrl}" style="width: 60px; height: 35px; object-fit: cover; border-radius: 4px;" /></td>
          <td><strong>${v.title}</strong></td>
          <td>${v.category}</td>
          <td>👁 ${(v.views || 0).toLocaleString()}</td>
          <td>${v.featured ? '⭐ Yes' : 'No'}</td>
          <td>
            <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem;" onclick="deleteVideo('${v._id}')">Delete</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {
    console.error('Error fetching videos:', err);
  }
}

/* Add Video Form */
const addVideoForm = document.getElementById('addVideoForm');
if (addVideoForm) {
  addVideoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      title: document.getElementById('vTitle').value,
      description: document.getElementById('vDesc').value,
      category: document.getElementById('vCategory').value,
      platform: document.getElementById('vPlatform').value,
      thumbnailUrl: document.getElementById('vThumb').value,
      videoUrl: document.getElementById('vVideo').value,
      views: parseInt(document.getElementById('vViews').value || '0', 10),
      duration: document.getElementById('vDuration').value,
      featured: document.getElementById('vFeatured').checked
    };

    try {
      const res = await fetch('/api/videos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        alert('Video created successfully!');
        addVideoForm.reset();
        fetchVideos();
      } else {
        alert('Error: ' + data.error);
      }
    } catch (err) {
      alert('Error saving video');
    }
  });
}

window.deleteVideo = async function(id) {
  if (!confirm('Are you sure you want to delete this video?')) return;
  try {
    const res = await fetch(`/api/videos/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const data = await res.json();
    if (data.success) {
      fetchVideos();
    }
  } catch (err) {
    alert('Failed to delete video');
  }
};

/* 2. Creator Stats */
async function fetchStats() {
  try {
    const res = await fetch('/api/stats');
    const data = await res.json();
    if (data.success) {
      const s = data.data;
      if (document.getElementById('statIgFollowers')) document.getElementById('statIgFollowers').value = s.instagramFollowers;
      if (document.getElementById('statIgViews')) document.getElementById('statIgViews').value = s.instagramViews;
      if (document.getElementById('statIgEng')) document.getElementById('statIgEng').value = s.instagramEngagement;
      if (document.getElementById('statYtSubs')) document.getElementById('statYtSubs').value = s.youtubeSubscribers;
      if (document.getElementById('statYtViews')) document.getElementById('statYtViews').value = s.youtubeViews;
      
      if (document.getElementById('dashIgFollowers')) document.getElementById('dashIgFollowers').textContent = (s.instagramFollowers || 0).toLocaleString();
      if (document.getElementById('dashYtSubs')) document.getElementById('dashYtSubs').textContent = (s.youtubeSubscribers || 0).toLocaleString();
    }
  } catch (err) {
    console.error('Error fetching stats:', err);
  }
}

const statsForm = document.getElementById('updateStatsForm');
if (statsForm) {
  statsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      instagramFollowers: parseInt(document.getElementById('statIgFollowers').value, 10),
      instagramViews: parseInt(document.getElementById('statIgViews').value, 10),
      instagramEngagement: parseFloat(document.getElementById('statIgEng').value),
      youtubeSubscribers: parseInt(document.getElementById('statYtSubs').value, 10),
      youtubeViews: parseInt(document.getElementById('statYtViews').value, 10)
    };

    try {
      const res = await fetch('/api/stats', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        alert('Stats updated successfully!');
        fetchStats();
      }
    } catch (err) {
      alert('Failed to update stats');
    }
  });
}

/* 3. Collaboration Requests Pipeline */
async function fetchCollaborations() {
  const tableBody = document.getElementById('adminCollabTable');
  if (!tableBody) return;

  try {
    const res = await fetch('/api/collaborations', {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const data = await res.json();

    if (data.success) {
      document.getElementById('totalCollabCount').textContent = data.data.length;
      document.getElementById('newCollabCount').textContent = data.data.filter(c => c.status === 'New').length;

      tableBody.innerHTML = data.data.map(c => `
        <tr>
          <td><strong>${c.company}</strong><br/><small style="color:var(--text-muted);">${c.name}</small></td>
          <td>${c.email}<br/>${c.phone || ''}</td>
          <td>${c.campaignType}</td>
          <td>${c.budget}</td>
          <td>
            <select onchange="updateCollabStatus('${c._id}', this.value)" style="padding: 4px 8px; background: rgba(255,255,255,0.05); color: #fff; border: 1px solid var(--bg-glass-border); border-radius: 4px;">
              ${['New', 'Contacted', 'Negotiating', 'Accepted', 'Completed', 'Rejected'].map(st => `
                <option value="${st}" ${c.status === st ? 'selected' : ''}>${st}</option>
              `).join('')}
            </select>
          </td>
          <td>
            <button class="btn btn-secondary" style="padding: 4px 8px; font-size: 0.75rem;" onclick="deleteCollab('${c._id}')">Delete</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {
    console.error('Error fetching collaborations:', err);
  }
}

window.updateCollabStatus = async function(id, newStatus) {
  try {
    await fetch(`/api/collaborations/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ status: newStatus })
    });
    fetchCollaborations();
  } catch (err) {
    alert('Failed to update status');
  }
};

window.deleteCollab = async function(id) {
  if (!confirm('Delete this request?')) return;
  try {
    await fetch(`/api/collaborations/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    fetchCollaborations();
  } catch (err) {
    alert('Failed to delete collaboration');
  }
};

/* 4. Contact Messages */
async function fetchContacts() {
  const tableBody = document.getElementById('adminContactTable');
  if (!tableBody) return;

  try {
    const res = await fetch('/api/contacts', {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const data = await res.json();

    if (data.success) {
      document.getElementById('totalContactCount').textContent = data.data.length;
      tableBody.innerHTML = data.data.map(m => `
        <tr>
          <td><strong>${m.name}</strong><br/><small style="color:var(--text-muted);">${m.email}</small></td>
          <td>${m.subject}</td>
          <td style="max-width: 300px;">${m.message}</td>
          <td><small>${new Date(m.createdAt).toLocaleDateString()}</small></td>
          <td>
            <button class="btn btn-secondary" style="padding: 4px 8px; font-size: 0.75rem;" onclick="deleteContactMsg('${m._id}')">Delete</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {
    console.error('Error fetching contact messages:', err);
  }
}

window.deleteContactMsg = async function(id) {
  if (!confirm('Delete message?')) return;
  try {
    await fetch(`/api/contacts/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    fetchContacts();
  } catch (err) {
    alert('Failed to delete message');
  }
};
