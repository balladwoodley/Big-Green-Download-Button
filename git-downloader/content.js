// Big Green Download Button v2.1 — Fixed + Pretentious
(function () {
  'use strict';

  // ─── Platform Detection ───────────────────────────────────────────────────

  function getPlatform() {
    const h = location.hostname;
    if (h === 'github.com')    return 'github';
    if (h === 'gitlab.com')    return 'gitlab';
    if (h === 'bitbucket.org') return 'bitbucket';
    return null;
  }

  // ─── Branch Detection (GitHub) ────────────────────────────────────────────
  // Tries multiple selectors since GitHub's DOM changes constantly

  function detectGitHubBranch(pathParts) {
    // If URL has explicit branch in path, use that
    if ((pathParts[2] === 'tree' || pathParts[2] === 'blob') && pathParts[3]) {
      return decodeURIComponent(pathParts[3]);
    }

    // Try DOM selectors (GitHub keeps changing these)
    const selectors = [
      '[data-testid="branch-picker-ref-name"]',
      'span[data-menu-button] span.css-truncate-target',
      '.branch-select-menu button .css-truncate-target',
      'summary[data-hotkey="w"] span.css-truncate-target',
      '.ref-selector-button .filter-item',
      'button[aria-label*="branch"] .css-truncate-target',
      '.branch-name',
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && el.textContent.trim()) return el.textContent.trim();
    }

    // Try meta tag
    const meta = document.querySelector('meta[name="octolytics-dimension-ref_name"]') ||
                 document.querySelector('meta[name="current-branch"]');
    if (meta && meta.content) return meta.content;

    // Fallback: 'HEAD' works fine for the archive URL format we use
    return 'HEAD';
  }

  // ─── Page Info Parsers ────────────────────────────────────────────────────

  function parseGitHub() {
    const path = location.pathname.split('/').filter(Boolean);
    if (path.length < 2) return null;

    const [owner, repo] = path;
    // Reject non-repo pages: settings, marketplace, orgs, etc.
    if (!owner || !repo) return null;
    // These sub-paths are not repo pages
    const nonRepoTopLevel = ['settings', 'marketplace', 'explore', 'topics', 'trending', 'login', 'join'];
    if (nonRepoTopLevel.includes(owner)) return null;

    const segment = path[2]; // 'tree', 'blob', 'issues', 'pulls', etc.

    // Determine page type
    const isFile   = segment === 'blob' && path.length >= 5;
    const isTree   = segment === 'tree' && path.length >= 4;
    const isRoot   = path.length === 2 || (!segment) ||
                     (segment && !['blob','tree','issues','pulls','actions','projects','wiki',
                                   'security','pulse','graphs','settings','releases','packages',
                                   'discussions','compare','network','stargazers','watchers',
                                   'forks','commits','branches','tags','archive','find'].includes(segment));

    // Only inject on repo browsing pages
    if (!isFile && !isTree && !isRoot) return null;

    const ref = detectGitHubBranch(path);

    // subdir: the folder path when browsing inside a tree
    const subdir = isTree && path.length > 4 ? path.slice(4).join('/') : '';
    const filePath = isFile ? path.slice(4).join('/') : '';

    // ⚠ KEY FIX: Don't use /refs/heads/ — use /archive/refs/heads/ only if ref != HEAD
    // For HEAD, GitHub's /archive/HEAD.zip always works regardless of default branch name
    const zipUrl = ref === 'HEAD'
      ? `https://github.com/${owner}/${repo}/archive/HEAD.zip`
      : `https://github.com/${owner}/${repo}/archive/refs/heads/${encodeURIComponent(ref)}.zip`;

    return {
      platform: 'github',
      type: isFile ? 'file' : 'repo',
      owner, repo, ref, subdir, filePath,
      label: `${owner}/${repo}`,
      color: '#1a7f37',
      accentColor: '#116329',
      emoji: '🐙',
      zipUrl,
      rawUrl: isFile
        ? `https://raw.githubusercontent.com/${owner}/${repo}/${ref}/${filePath}`
        : null,
      apiSubdirBase: `https://api.github.com/repos/${owner}/${repo}/contents/`,
    };
  }

  function parseGitLab() {
    const path = location.pathname.split('/').filter(Boolean);
    if (path.length < 2) return null;

    const sepIdx = path.indexOf('-');
    const repoParts = sepIdx === -1 ? path : path.slice(0, sepIdx);
    if (repoParts.length < 2) return null;

    const owner    = repoParts.slice(0, -1).join('/');
    const repo     = repoParts[repoParts.length - 1];
    const fullRepo = repoParts.join('/');

    let ref = 'main';
    const branchEl = document.querySelector(
      '.ref-selector-button .gl-button-text, .branch-title .ref-name, [data-testid="ref-selector"] button'
    );
    if (branchEl) ref = branchEl.textContent.trim();

    const afterSep = sepIdx !== -1 ? path.slice(sepIdx + 1) : [];
    const viewType = afterSep[0];
    if (afterSep[1]) ref = decodeURIComponent(afterSep[1]);

    const isFile  = viewType === 'blob';
    const subdir  = viewType === 'tree' && afterSep.length > 2 ? afterSep.slice(2).join('/') : '';
    const filePath = isFile && afterSep.length > 2 ? afterSep.slice(2).join('/') : '';

    if (!viewType && path.length > 2) return null; // non-repo page

    return {
      platform: 'gitlab',
      type: isFile ? 'file' : 'repo',
      owner, repo, ref, subdir, filePath,
      label: fullRepo,
      color: '#e24329',
      accentColor: '#c0381f',
      emoji: '🦊',
      zipUrl: `https://gitlab.com/${fullRepo}/-/archive/${ref}/${repo}-${ref}.zip`,
      rawUrl: isFile ? `https://gitlab.com/${fullRepo}/-/raw/${ref}/${filePath}` : null,
    };
  }

  function parseBitbucket() {
    const path = location.pathname.split('/').filter(Boolean);
    if (path.length < 2) return null;
    const [owner, repo] = path;
    if (!owner || !repo) return null;

    const isSrc   = path[2] === 'src';
    const isFile  = isSrc && path.length > 4 && !location.pathname.endsWith('/');
    const isRepo  = path.length === 2 || isSrc;
    if (!isRepo) return null;

    let ref = 'HEAD';
    if (isSrc && path[3]) ref = decodeURIComponent(path[3]);
    else {
      const branchEl = document.querySelector('[data-testid="branch-name"], .branch-name');
      if (branchEl) ref = branchEl.textContent.trim();
    }

    const filePath = isSrc && path.length > 4 ? path.slice(4).join('/') : '';
    const subdir   = isSrc && !isFile && path.length > 4 ? path.slice(4).join('/') : '';

    return {
      platform: 'bitbucket',
      type: isFile ? 'file' : 'repo',
      owner, repo, ref, subdir, filePath,
      label: `${owner}/${repo}`,
      color: '#0052cc',
      accentColor: '#0041a3',
      emoji: '🪣',
      zipUrl: `https://bitbucket.org/${owner}/${repo}/get/${ref}.zip`,
      rawUrl: isFile ? `https://bitbucket.org/${owner}/${repo}/raw/${ref}/${filePath}` : null,
    };
  }

  function getPageInfo() {
    const p = getPlatform();
    if (p === 'github')    return parseGitHub();
    if (p === 'gitlab')    return parseGitLab();
    if (p === 'bitbucket') return parseBitbucket();
    return null;
  }

  // ─── JSZip loader ─────────────────────────────────────────────────────────

  let jsZipLoading = false;
  function loadJSZip() {
    return new Promise((resolve, reject) => {
      if (window.JSZip) { resolve(); return; }
      if (jsZipLoading) {
        const t = setInterval(() => { if (window.JSZip) { clearInterval(t); resolve(); } }, 100);
        return;
      }
      jsZipLoading = true;
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
      s.onload = resolve;
      s.onerror = () => reject(new Error('Failed to load JSZip'));
      document.head.appendChild(s);
    });
  }

  // ─── GitHub Subfolder Download ────────────────────────────────────────────

  async function fetchAllFiles(owner, repo, ref, dirPath, token) {
    const headers = { 'Accept': 'application/vnd.github.v3+json' };
    if (token) headers['Authorization'] = `token ${token}`;
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${dirPath}?ref=${encodeURIComponent(ref)}`;
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`GitHub API ${res.status}: ${res.statusText}`);
    const items = await res.json();
    let files = [];
    for (const item of items) {
      if (item.type === 'file') {
        files.push(item);
      } else if (item.type === 'dir') {
        files = files.concat(await fetchAllFiles(owner, repo, ref, item.path, token));
      }
    }
    return files;
  }

  async function downloadSubfolder(info, updateStatus, resetBtn) {
    const token = await new Promise(r =>
      chrome.storage.local.get('ghToken', d => r(d.ghToken || ''))
    );
    try {
      await loadJSZip();
      const zip = new window.JSZip();

      updateStatus('🔍 Surveying the directory…');
      const files = await fetchAllFiles(info.owner, info.repo, info.ref, info.subdir, token);

      if (!files.length) {
        updateStatus('⚠️ Folder appears empty.');
        resetBtn();
        return;
      }

      let done = 0;
      updateStatus(`⬇️ Acquiring ${files.length} file(s)…`);

      await Promise.all(files.map(async file => {
        const headers = token ? { Authorization: `token ${token}` } : {};
        const r = await fetch(file.download_url, { headers });
        const blob = await r.blob();
        const zipPath = file.path.startsWith(info.subdir + '/')
          ? file.path.slice(info.subdir.length + 1) : file.path;
        zip.file(zipPath, blob);
        done++;
        updateStatus(`⬇️ ${done} / ${files.length} files…`);
      }));

      updateStatus('📦 Compressing…');
      const content = await zip.generateAsync({ type: 'blob' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(content);
      a.download = `${info.repo}-${info.subdir.split('/').pop()}.zip`;
      a.click();
      URL.revokeObjectURL(a.href);
      updateStatus(`✅ Done!`);
      resetBtn();
      setTimeout(() => updateStatus(''), 4000);
    } catch (err) {
      let msg = err.message || 'Unknown error';
      if (msg.includes('403')) msg = '⚠️ Rate limited — add a token in the popup.';
      else if (msg.includes('404')) msg = '⚠️ Not found. Check branch name.';
      else msg = `⚠️ ${msg}`;
      updateStatus(msg);
      resetBtn();
    }
  }

  // ─── Bar UI ───────────────────────────────────────────────────────────────

  function createBar(info) {
    const bar = document.createElement('div');
    bar.id = 'ghd-bar';
    bar.setAttribute('data-ghd', 'true');
    bar.style.setProperty('--ghd-color', info.color);
    bar.style.setProperty('--ghd-accent', info.accentColor || info.color);

    if (info.type === 'file') {
      const fileName = info.filePath.split('/').pop();
      const ext = fileName.includes('.') ? fileName.split('.').pop().toLowerCase() : '';

      bar.innerHTML = `
        <div class="ghd-shimmer"></div>
        <div class="ghd-inner">
          <span class="ghd-label">
            <span class="ghd-platform-badge">${info.emoji}</span>
            Behold: <strong>${fileName}</strong>
          </span>
          <div class="ghd-actions">
            <a class="ghd-btn ghd-btn-primary" href="${info.rawUrl}" download="${fileName}">
              <span class="ghd-btn-icon">⬇</span>
              <span class="ghd-btn-text">Download File</span>
            </a>
            <a class="ghd-btn ghd-btn-secondary" href="${info.zipUrl}" download="">
              <span class="ghd-btn-icon">📦</span>
              <span class="ghd-btn-text">Whole Repo</span>
            </a>
          </div>
          <span class="ghd-hint">${getFileHint(ext)}</span>
          <button class="ghd-close" title="Begone">✕</button>
        </div>
      `;
    } else {
      const hasSubdir = !!info.subdir;
      const folderName = hasSubdir ? info.subdir.split('/').pop() : info.repo;

      bar.innerHTML = `
        <div class="ghd-shimmer"></div>
        <div class="ghd-inner">
          <span class="ghd-label">
            <span class="ghd-platform-badge">${info.emoji}</span>
            ${hasSubdir
              ? `Subfolder <strong>${folderName}/</strong> in <strong>${info.label}</strong>`
              : `You are looking at <strong>${info.label}</strong>`
            }
          </span>
          <div class="ghd-actions">
            <a class="ghd-btn ghd-btn-primary" href="${info.zipUrl}">
              <span class="ghd-btn-icon ghd-spin-on-hover">⬇</span>
              <span class="ghd-btn-text">Download Full Repo ZIP</span>
              <span class="ghd-btn-sub">no terminal required, obviously</span>
            </a>
            ${hasSubdir && info.platform === 'github' ? `
            <button class="ghd-btn ghd-btn-accent" id="ghd-subfolder-btn">
              <span class="ghd-btn-icon">📁</span>
              <span class="ghd-btn-text">Download "${folderName}" Only</span>
              <span class="ghd-btn-sub">fetches via API, zips locally</span>
            </button>
            ` : ''}
          </div>
          <span class="ghd-status" id="ghd-status"></span>
          <span class="ghd-hint">A <strong>.zip</strong> you can open like any folder</span>
          <button class="ghd-close" title="Begone">✕</button>
        </div>
      `;

      if (hasSubdir && info.platform === 'github') {
        const subBtn  = bar.querySelector('#ghd-subfolder-btn');
        const statusEl = bar.querySelector('#ghd-status');
        subBtn.addEventListener('click', () => {
          subBtn.disabled = true;
          downloadSubfolder(
            info,
            msg => { statusEl.textContent = msg; },
            ()  => { subBtn.disabled = false; }
          );
        });
      }
    }

    bar.querySelector('.ghd-close').addEventListener('click', () => {
      bar.style.animation = 'ghd-slide-out 0.3s ease forwards';
      setTimeout(() => bar.remove(), 300);
    });

    return bar;
  }

  function getFileHint(ext) {
    const images = ['png','jpg','jpeg','gif','svg','webp','ico'];
    const code   = ['js','ts','py','rb','go','rs','java','c','cpp','cs','php','html','css','json','yaml','yml','sh','md'];
    if (images.includes(ext)) return `You can also right-click the image and "Save image as"`;
    if (code.includes(ext))   return `Saves the raw <strong>.${ext}</strong> to your Downloads`;
    return `Saves directly — no git, no terminal, no ceremony`;
  }

  // ─── Injection ────────────────────────────────────────────────────────────

  function inject() {
    const old = document.getElementById('ghd-bar');
    if (old) old.remove();

    const info = getPageInfo();
    if (!info) return;

    const bar = createBar(info);

    // GitHub-specific: inject right before the repo header
    const anchors = [
      () => document.querySelector('#repository-container-header'),
      () => document.querySelector('main > div:first-child'),
      () => document.querySelector('[data-pjax-container]'),
      () => document.querySelector('#js-repo-pjax-container'),
      () => document.querySelector('.repository-content'),
      () => document.querySelector('main'),
      () => document.querySelector('.project-home-panel'),    // GitLab
      () => document.querySelector('#content-body'),          // GitLab
      () => document.querySelector('.repo-summary'),          // Bitbucket
      () => document.querySelector('#main-content'),
    ];

    for (const fn of anchors) {
      const el = fn();
      if (el) {
        el.insertAdjacentElement('beforebegin', bar);
        // Trigger entrance animation
        requestAnimationFrame(() => bar.classList.add('ghd-visible'));
        return;
      }
    }
    document.body.prepend(bar);
    requestAnimationFrame(() => bar.classList.add('ghd-visible'));
  }

  // ─── SPA Navigation ───────────────────────────────────────────────────────

  let lastUrl = location.href;
  function maybeReinject() {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      setTimeout(inject, 500);
    }
  }

  new MutationObserver(maybeReinject).observe(
    document.querySelector('head') || document.documentElement,
    { childList: true, subtree: false }
  );
  window.addEventListener('popstate', () => setTimeout(inject, 500));

  const _push = history.pushState.bind(history);
  history.pushState = function (...a) { _push(...a); setTimeout(inject, 500); };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inject);
  } else {
    inject();
  }

  // ─── Popup bridge ─────────────────────────────────────────────────────────

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === 'GET_PAGE_INFO') {
      sendResponse(getPageInfo());
      return true;
    }
    if (msg.type === 'DOWNLOAD_SUBFOLDER') {
      const info = getPageInfo();
      if (!info || !info.subdir) return;
      const btn = document.getElementById('ghd-subfolder-btn');
      if (btn && !btn.disabled) btn.click();
    }
  });

})();
