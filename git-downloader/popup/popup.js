'use strict';

const platformMeta = {
  github:    { emoji: '🐙', color: '#1a7f37' },
  gitlab:    { emoji: '🦊', color: '#e24329' },
  bitbucket: { emoji: '🪣', color: '#0052cc' },
};

// ─── Token ────────────────────────────────────────────────────────────────────

const tokenInput  = document.getElementById('token-input');
const tokenSave   = document.getElementById('token-save');
const tokenStatus = document.getElementById('token-status');

chrome.storage.local.get('ghToken', (data) => {
  if (data.ghToken) {
    tokenInput.value = data.ghToken;
    showTokenStatus('✓ Token active', 'ok');
  }
});

tokenSave.addEventListener('click', () => {
  const val = tokenInput.value.trim();
  if (!val) {
    chrome.storage.local.remove('ghToken');
    showTokenStatus('Token removed.', '');
    return;
  }
  chrome.storage.local.set({ ghToken: val }, () => {
    showTokenStatus('✓ Saved!', 'ok');
    setTimeout(() => showTokenStatus('', ''), 2500);
  });
});

function showTokenStatus(msg, cls) {
  tokenStatus.textContent = msg;
  tokenStatus.className = 'token-status' + (cls ? ' ' + cls : '');
}

// ─── Init ─────────────────────────────────────────────────────────────────────

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return showUnsupported();

  const url = tab.url || '';
  const isSupported = url.includes('github.com') || url.includes('gitlab.com') || url.includes('bitbucket.org');
  if (!isSupported) return showUnsupported();

  let info = null;
  try {
    info = await chrome.tabs.sendMessage(tab.id, { type: 'GET_PAGE_INFO' });
  } catch (_) {
    // Content script not injected yet — happens if tab was open before extension install
    // or if the page doesn't match content_scripts patterns
  }

  document.getElementById('page-loading').classList.add('hidden');

  if (!info) return showUnsupported();
  renderPageInfo(info, tab.id);
}

function showUnsupported() {
  document.getElementById('page-loading').classList.add('hidden');
  document.getElementById('page-unsupported').classList.remove('hidden');
}

// ─── Render ───────────────────────────────────────────────────────────────────

function renderPageInfo(info, tabId) {
  const meta = platformMeta[info.platform] || { emoji: '📁', color: '#555' };

  document.getElementById('platform-badge').textContent = meta.emoji;
  document.getElementById('repo-label').textContent = info.label;
  document.getElementById('branch-name').textContent = info.ref;

  if (info.subdir) {
    document.getElementById('subdir-row').classList.remove('hidden');
    document.getElementById('subdir-name').textContent = info.subdir;
  }
  if (info.filePath) {
    document.getElementById('file-row').classList.remove('hidden');
    document.getElementById('file-name').textContent = info.filePath.split('/').pop();
  }

  const actions = document.getElementById('download-actions');
  actions.innerHTML = '';

  if (info.type === 'file') {
    const fileName = info.filePath.split('/').pop();

    const rawBtn = mkLink('dl-btn dl-btn-primary', info.rawUrl, `⬇ Download ${fileName}`);
    rawBtn.download = fileName;
    actions.appendChild(rawBtn);

    const zipBtn = mkLink('dl-btn dl-btn-secondary', info.zipUrl, '📦 Whole repo as ZIP');
    actions.appendChild(zipBtn);

  } else {
    const zipBtn = mkLink('dl-btn dl-btn-primary', info.zipUrl, '⬇ Download Full Repo ZIP');
    actions.appendChild(zipBtn);

    if (info.subdir && info.platform === 'github') {
      const folderName = info.subdir.split('/').pop();
      const sfBtn = document.createElement('button');
      sfBtn.className = 'dl-btn dl-btn-accent';
      sfBtn.textContent = `📁 Download "${folderName}" folder only`;

      const statusEl = document.getElementById('subfolder-status');
      statusEl.classList.remove('hidden');

      sfBtn.addEventListener('click', () => {
        sfBtn.disabled = true;
        statusEl.textContent = '⬇ Downloading… watch the page bar.';
        chrome.tabs.sendMessage(tabId, { type: 'DOWNLOAD_SUBFOLDER' });
        setTimeout(() => { sfBtn.disabled = false; }, 2000);
      });

      actions.appendChild(sfBtn);
    }
  }

  document.getElementById('page-info').classList.remove('hidden');
}

function mkLink(className, href, text) {
  const a = document.createElement('a');
  a.className = className;
  a.href = href;
  a.target = '_blank';
  a.textContent = text;
  return a;
}

init();
