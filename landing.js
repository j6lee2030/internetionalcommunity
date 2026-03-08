document.getElementById('report-btn')?.addEventListener('click', () => {
  const subject = prompt('What would you like to report? (Content, user, or other)');
  if (subject) {
    const details = prompt('Please provide more details:');
    if (details) {
      alert('Thank you for your report. Our team will review it shortly.');
    }
  }
});

let selectedSchool = null;

const schoolsModal = document.getElementById('schools-modal');
const schoolsTrigger = document.getElementById('schools-trigger');
const schoolsClose = document.getElementById('schools-modal-close');
const schoolSearch = document.getElementById('school-search-input');
const schoolTypeBtns = document.querySelectorAll('.school-type-btn');
const schoolsList = document.getElementById('schools-list');

schoolsTrigger?.addEventListener('click', () => schoolsModal?.classList.add('open'));
schoolsClose?.addEventListener('click', () => schoolsModal?.classList.remove('open'));
schoolsModal?.addEventListener('click', (e) => { if (e.target === schoolsModal) schoolsModal.classList.remove('open'); });

function filterSchools() {
  const type = document.querySelector('.school-type-btn.active')?.dataset.type || 'all';
  const query = (schoolSearch?.value || '').toLowerCase();
  schoolsList?.querySelectorAll('li').forEach((li) => {
    const matchesType = type === 'all' || li.dataset.type === type;
    const text = li.textContent.toLowerCase();
    const matchesSearch = !query || text.includes(query);
    li.classList.toggle('hidden', !matchesType || !matchesSearch);
  });
}

schoolSearch?.addEventListener('input', filterSchools);
schoolTypeBtns?.forEach((btn) => {
  btn.addEventListener('click', () => {
    schoolTypeBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    filterSchools();
  });
});

// School click -> verify modal
schoolsList?.addEventListener('click', (e) => {
  const li = e.target.closest('li[data-name]');
  if (!li) return;
  e.preventDefault();
  selectedSchool = {
    name: li.dataset.name,
    location: li.dataset.location,
    img: li.dataset.img
  };
  document.getElementById('verify-school-img').src = selectedSchool.img;
  document.getElementById('verify-school-img').alt = selectedSchool.name;
  document.getElementById('verify-school-name').textContent = selectedSchool.name;
  document.getElementById('verify-school-location').textContent = selectedSchool.location;
  schoolsModal?.classList.remove('open');
  document.getElementById('verify-modal')?.classList.add('open');
});

document.getElementById('verify-modal-close')?.addEventListener('click', () => {
  document.getElementById('verify-modal')?.classList.remove('open');
});
document.getElementById('verify-modal')?.addEventListener('click', (e) => {
  if (e.target.id === 'verify-modal') document.getElementById('verify-modal').classList.remove('open');
});
document.getElementById('verify-no')?.addEventListener('click', () => {
  document.getElementById('verify-modal')?.classList.remove('open');
  schoolsModal?.classList.add('open');
});
document.getElementById('verify-yes')?.addEventListener('click', () => {
  document.getElementById('verify-modal')?.classList.remove('open');
  document.getElementById('signin-modal')?.classList.add('open');
});

// Sign in modal
document.getElementById('signin-modal-close')?.addEventListener('click', () => {
  document.getElementById('signin-modal')?.classList.remove('open');
  document.getElementById('signin-actions').classList.remove('hidden');
  document.getElementById('signin-loading').classList.add('hidden');
});
document.getElementById('signin-modal')?.addEventListener('click', (e) => {
  if (e.target.id === 'signin-modal') {
    document.getElementById('signin-modal').classList.remove('open');
    document.getElementById('signin-actions').classList.remove('hidden');
    document.getElementById('signin-loading').classList.add('hidden');
  }
});

document.getElementById('signin-google')?.addEventListener('click', async () => {
  document.getElementById('signin-actions').classList.add('hidden');
  document.getElementById('signin-loading').classList.remove('hidden');

  if (typeof supabase !== 'undefined' && supabase?.auth) {
    try {
      const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
      if (error) throw error;
    } catch (err) {
      console.error(err);
      document.getElementById('signin-actions').classList.remove('hidden');
      document.getElementById('signin-loading').classList.add('hidden');
      alert('Sign-in failed. Make sure Supabase is configured. See supabase-config.js');
    }
  } else {
    setTimeout(() => {
      document.getElementById('signin-actions').classList.remove('hidden');
      document.getElementById('signin-loading').classList.add('hidden');
      window.location.href = 'feed.html';
    }, 1500);
  }
});
