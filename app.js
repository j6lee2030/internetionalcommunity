let posts = [];
let savedPostIds = new Set();
let view = 'feed';
let profile = loadProfile();

function loadProfile() {
  try {
    const raw = localStorage.getItem('ih_profile');
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  const userId = 'user_' + Math.random().toString(36).slice(2, 10);
  return { nickname: '', userId, avatar: null, anonymous: false, school: '' };
}

function saveProfile(p) {
  profile = p;
  localStorage.setItem('ih_profile', JSON.stringify(p));
}

function getAuthorDisplay() {
  if (profile.anonymous) return 'Anonymous';
  return (profile.nickname || '').trim() || 'Anonymous';
}

const feed = document.getElementById('feed');
const postInput = document.getElementById('post-input');
const postBtn = document.getElementById('post-btn');

postBtn.addEventListener('click', addPost);
postInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    addPost();
  }
});

document.getElementById('channels-btn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  document.getElementById('channels-menu')?.classList.toggle('open');
});
document.addEventListener('click', () => {
  document.getElementById('channels-menu')?.classList.remove('open');
});
document.querySelector('.channels-menu')?.addEventListener('click', (e) => e.stopPropagation());

document.querySelectorAll('.nav-link[data-view]').forEach((btn) => {
  btn.addEventListener('click', () => setView(btn.dataset.view));
});

function addPost() {
  const text = postInput.value.trim();
  if (!text) return;

  const post = {
    id: Date.now(),
    content: text,
    timestamp: new Date(),
    comments: [],
    likes: 0,
    liked: false,
    author: getAuthorDisplay(),
    avatar: profile.anonymous ? null : (profile.avatar || null),
    school: (profile.school || '').trim()
  };
  posts.unshift(post);
  postInput.value = '';
  render();
}

function toggleLike(postId) {
  const post = posts.find((p) => p.id === postId);
  if (!post) return;
  post.likes = post.likes || 0;
  post.liked = !post.liked;
  post.likes += post.liked ? 1 : -1;
  render();
}

function toggleSave(postId) {
  if (savedPostIds.has(postId)) savedPostIds.delete(postId);
  else savedPostIds.add(postId);
  render();
}

function setView(v) {
  view = v;
  document.querySelectorAll('.nav-link[data-view]').forEach((el) => el.classList.toggle('active', el.dataset.view === view));
  render();
}

function addComment(postId, inputEl) {
  const text = inputEl.value.trim();
  if (!text) return;

  const post = posts.find((p) => p.id === postId);
  if (!post) return;

  post.comments.push({
    text,
    timestamp: new Date(),
    author: getAuthorDisplay(),
    avatar: profile.anonymous ? null : (profile.avatar || null),
    school: (profile.school || '').trim()
  });
  inputEl.value = '';
  render();
}

function render() {
  const displayPosts = view === 'saved' ? posts.filter((p) => savedPostIds.has(p.id)) : posts;

  if (displayPosts.length === 0) {
    feed.innerHTML =
      view === 'saved'
        ? '<p class="empty-state">No saved posts yet. Click the star on any post to save it.</p>'
        : '<p class="empty-state">No posts yet. Be the first to share something!</p>';
    return;
  }

  feed.innerHTML = displayPosts
    .map(
      (post) => {
        const author = post.author || 'Anonymous';
        const avatar = post.avatar;
        const school = (post.school || '').trim();
        const isAnon = author === 'Anonymous';
        const headerContent = isAnon
          ? `Anonymous${school ? `<br><span class="post-school">${escapeHtml(school)}</span>` : ''}`
          : `<strong>${escapeHtml(author)}</strong>${school ? `<br><span class="post-school">${escapeHtml(school)}</span>` : ''}`;
        const headerAvatar = avatar ? `<img class="post-avatar" src="${avatar}" alt="" />` : '<div class="post-avatar-placeholder"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/></svg></div>';
        const CONTENT_LIMIT = 150;
        const content = post.content || '';
        const truncated = content.length > CONTENT_LIMIT ? content.slice(0, CONTENT_LIMIT) + '...' : content;
        return `
    <article class="post post-card" data-id="${post.id}">
      <div class="post-header">
        ${headerAvatar}
        <div class="post-author-wrap"><span class="post-author">${headerContent}</span></div>
      </div>
      <p class="post-content post-content-truncated">${escapeHtml(truncated)}</p>
      <p class="post-meta">${formatDate(post.timestamp)} · ${post.comments.length} comments</p>
      <button type="button" class="view-post-btn">View post</button>
    </article>
  `;
      }
    )
    .join('');

  feed.querySelectorAll('.post-card, .view-post-btn').forEach((el) => {
    const postId = Number(el.closest('.post')?.dataset.id);
    if (postId) {
      el.addEventListener('click', (e) => {
        if (e.target.closest('.view-post-btn')) e.stopPropagation();
        openPostDetail(postId);
      });
    }
  });
}

function openPostDetail(postId) {
  const post = posts.find((p) => p.id === postId);
  if (!post) return;
  const modal = document.getElementById('post-modal');
  const author = post.author || 'Anonymous';
  const avatar = post.avatar;
  const school = (post.school || '').trim();
  const isAnon = author === 'Anonymous';
  const headerContent = isAnon
    ? `Anonymous${school ? `<br><span class="post-school">${escapeHtml(school)}</span>` : ''}`
    : `<strong>${escapeHtml(author)}</strong>${school ? `<br><span class="post-school">${escapeHtml(school)}</span>` : ''}`;
  const headerAvatar = avatar ? `<img class="post-avatar" src="${avatar}" alt="" />` : '<div class="post-avatar-placeholder"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/></svg></div>';
  const commentsHtml = (post.comments || [])
    .map((c) => {
      const ca = c.author || 'Anonymous';
      const cav = c.avatar;
      const cschool = (c.school || '').trim();
      const cHeaderContent = ca === 'Anonymous'
        ? `Anonymous${cschool ? `<br><span class="comment-school">${escapeHtml(cschool)}</span>` : ''}`
        : `${escapeHtml(ca)}${cschool ? `<br><span class="comment-school">${escapeHtml(cschool)}</span>` : ''}`;
      const cAvatar = cav ? `<img class="comment-avatar" src="${cav}" alt="" />` : '<div class="comment-avatar-placeholder"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/></svg></div>';
      return `<div class="comment"><div class="comment-avatar-wrap">${cAvatar}</div><div class="comment-body"><div class="comment-author">${cHeaderContent} · ${formatDate(c.timestamp)}</div><div>${escapeHtml(c.text)}</div></div></div>`;
    })
    .join('');
  document.getElementById('post-modal-body').innerHTML = `
    <div class="post-header">
      ${headerAvatar}
      <div class="post-author-wrap"><span class="post-author">${headerContent}</span></div>
    </div>
    <p class="post-content">${escapeHtml(post.content)}</p>
    <p class="post-meta">${formatDate(post.timestamp)}</p>
    <div class="post-actions">
      <button type="button" class="action-btn like-btn ${post.liked ? 'active' : ''}" data-post-id="${post.id}">♥ ${post.likes || 0}</button>
      <button type="button" class="action-btn save-btn ${savedPostIds.has(post.id) ? 'active' : ''}" data-post-id="${post.id}">☆</button>
      <span class="comment-count">💬 ${post.comments.length}</span>
    </div>
    <div class="comments">
      ${commentsHtml}
      <div class="comment-input-row">
        <input type="text" placeholder="Add a comment..." data-post-id="${post.id}" />
        <button type="button" data-post-id="${post.id}">Comment</button>
      </div>
    </div>
  `;
  modal.classList.add('open');
  modal.querySelector('.like-btn')?.addEventListener('click', () => { toggleLike(post.id); openPostDetail(post.id); });
  modal.querySelector('.save-btn')?.addEventListener('click', () => { toggleSave(post.id); openPostDetail(post.id); });
  const commentBtn = modal.querySelector('.comment-input-row button');
  const commentInput = modal.querySelector('.comment-input-row input');
  if (commentBtn && commentInput) {
    const doComment = () => { addComment(post.id, commentInput); openPostDetail(post.id); };
    commentBtn.addEventListener('click', doComment);
    commentInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doComment(); });
  }
}

document.getElementById('post-modal-close')?.addEventListener('click', closePostDetail);
document.getElementById('post-modal')?.addEventListener('click', (e) => {
  if (e.target.id === 'post-modal') closePostDetail();
});

function closePostDetail() {
  document.getElementById('post-modal').classList.remove('open');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(d) {
  const date = d instanceof Date ? d : new Date(d);
  const now = new Date();
  const diff = now - date;
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return date.toLocaleDateString();
}

// Profile modal
const modal = document.getElementById('profile-modal');
const profileBtn = document.getElementById('profile-btn');
const profileClose = document.getElementById('profile-close');
const profileCancel = document.getElementById('profile-cancel');
const profileSave = document.getElementById('profile-save');
const profileNickname = document.getElementById('profile-nickname');
const profileSchool = document.getElementById('profile-school');
const profileUserid = document.getElementById('profile-userid');
const profilePreview = document.getElementById('profile-preview');
const avatarInput = document.getElementById('avatar-input');
const anonymousToggle = document.getElementById('anonymous-toggle');
const headerAvatar = document.getElementById('header-avatar');

function openProfileModal() {
  profileNickname.value = profile.nickname || '';
  profileSchool.value = profile.school || '';
  profileUserid.value = profile.userId || '';
  anonymousToggle.setAttribute('aria-checked', profile.anonymous ? 'true' : 'false');
  if (profile.avatar) {
    profilePreview.src = profile.avatar;
    profilePreview.classList.add('has-img');
  } else {
    profilePreview.src = '';
    profilePreview.classList.remove('has-img');
  }
  modal.classList.add('open');
}

function closeProfileModal() {
  modal.classList.remove('open');
}

profileBtn.addEventListener('click', openProfileModal);
profileClose.addEventListener('click', closeProfileModal);
profileCancel.addEventListener('click', closeProfileModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeProfileModal();
});

anonymousToggle.addEventListener('click', () => {
  const on = anonymousToggle.getAttribute('aria-checked') === 'true';
  anonymousToggle.setAttribute('aria-checked', (!on).toString());
});

avatarInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file || !file.type.startsWith('image/')) return;
  const r = new FileReader();
  r.onload = () => {
    profilePreview.src = r.result;
    profilePreview.classList.add('has-img');
  };
  r.readAsDataURL(file);
});

profileSave.addEventListener('click', () => {
  const nickname = profileNickname.value.trim();
  const school = profileSchool.value.trim();
  const userId = profile.userId || 'user_' + Math.random().toString(36).slice(2, 10);
  const avatar = profilePreview.classList.contains('has-img') ? profilePreview.src : null;
  const anonymous = anonymousToggle.getAttribute('aria-checked') === 'true';
  saveProfile({ ...profile, nickname, school, userId, avatar, anonymous });
  updateHeaderAvatar();
  closeProfileModal();
});

function updateHeaderAvatar() {
  if (profile.avatar) {
    headerAvatar.src = profile.avatar;
    headerAvatar.alt = profile.nickname || 'Profile';
    headerAvatar.classList.add('has-img');
  } else {
    headerAvatar.src = '';
    headerAvatar.alt = '';
    headerAvatar.classList.remove('has-img');
  }
}

updateHeaderAvatar();
render();
