import { GiftExperience } from '/gift-engine.js';

const phoneMount = document.getElementById('phone-mount');
const workspaceSection = document.getElementById('workspace-section');
const editorPanel = document.getElementById('editor-panel');
const savedSection = document.getElementById('saved-section');
const savedGiftsGrid = document.getElementById('saved-gifts-grid');
const savedCountEl = document.getElementById('saved-count');
const mainHeader = document.getElementById('main-header');

const shareDialog = document.getElementById('share-dialog');
const modalQrImg = document.getElementById('modal-qr-img');
const modalShareUrl = document.getElementById('modal-share-url');
const modalCopyBtn = document.getElementById('modal-copy-btn');
const modalDownloadQr = document.getElementById('modal-download-qr');
const modalOpenLink = document.getElementById('modal-open-link');

let currentGift = null;
let experience = null;
let muted = false;

const fieldMap = {
  recipientName: document.getElementById('inp-recipient'),
  passcode: document.getElementById('inp-passcode'),
  occasionTitle: document.getElementById('inp-occasion'),
  countdownMinutes: document.getElementById('inp-countdown'),
  questionText: document.getElementById('inp-question'),
  scratchMessage: document.getElementById('inp-scratch-msg'),
  sketchCaption: document.getElementById('inp-sketch-cap'),
  letterHeading: document.getElementById('inp-letter-title'),
  letterBody: document.getElementById('inp-letter-body'),
  finalCaption: document.getElementById('inp-final-cap'),
  finalSubcaption: document.getElementById('inp-final-sub')
};

const balloonInputs = [0, 1, 2, 3].map((i) => document.getElementById(`inp-b${i}`));
const noteInputs = [0, 1, 2, 3, 4, 5].map((i) => document.getElementById(`inp-n${i}`));
const sketchFileInput = document.getElementById('inp-sketch-file');
const polaroidFilesInput = document.getElementById('inp-polaroid-files');

if (polaroidFilesInput) {
  polaroidFilesInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 11);
    if (!files.length || !currentGift) return;
    const dataUrls = await Promise.all(files.map((file) => new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxSide = 600;
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    })));
    currentGift.polaroidPhotos = dataUrls;
    if (experience) {
      experience.updateData(currentGift);
      experience.goToStage(12);
    }
  });
}

if (sketchFileInput) {
  sketchFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file || !currentGift) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 640;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        currentGift.sketchImage = c.toDataURL('image/jpeg', 0.85);
        if (experience) {
          experience.updateData(currentGift);
          experience.goToStage(10);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function populateForm(gift) {
  fieldMap.recipientName.value = gift.recipientName || '';
  fieldMap.passcode.value = gift.passcode || '2026';
  fieldMap.occasionTitle.value = gift.occasionTitle || '';
  fieldMap.countdownMinutes.value = gift.countdownMinutes || 217;
  fieldMap.questionText.value = gift.questionText || '';
  fieldMap.scratchMessage.value = gift.scratchMessage || 'Your smile lights up my whole world — and you forever hold my heart!';
  fieldMap.sketchCaption.value = gift.sketchCaption || 'A little sketch of my favorite smile';
  fieldMap.letterHeading.value = gift.letterHeading || '';
  fieldMap.letterBody.value = gift.letterBody || '';
  fieldMap.finalCaption.value = gift.finalCaption || '';
  fieldMap.finalSubcaption.value = gift.finalSubcaption || '';

  (gift.balloonWords || []).forEach((w, i) => {
    if (balloonInputs[i]) balloonInputs[i].value = w;
  });
  (gift.bouquetNotes || []).forEach((n, i) => {
    if (noteInputs[i]) noteInputs[i].value = n;
  });

  document.querySelectorAll('.st-style-card').forEach((card) => {
    card.classList.toggle('active', card.dataset.theme === gift.theme);
  });
}

function readFormIntoGift() {
  currentGift.recipientName = fieldMap.recipientName.value.trim() || 'Butterflyy';
  const rawPin = fieldMap.passcode.value.replace(/\D/g, '').slice(0, 4);
  currentGift.passcode = rawPin.length === 4 ? rawPin : '2026';
  currentGift.occasionTitle = fieldMap.occasionTitle.value.trim() || `Happy Birthday, ${currentGift.recipientName}`;
  currentGift.countdownMinutes = Number(fieldMap.countdownMinutes.value) || 217;
  currentGift.questionText = fieldMap.questionText.value.trim() || "Are you excited for what's next?";
  currentGift.scratchMessage = fieldMap.scratchMessage.value.trim() || 'Your smile lights up my whole world — and you forever hold my heart!';
  currentGift.sketchCaption = fieldMap.sketchCaption.value.trim() || 'A little sketch of my favorite smile';
  currentGift.letterHeading = fieldMap.letterHeading.value.trim() || 'A Message From My Heart';
  currentGift.letterBody = fieldMap.letterBody.value;
  currentGift.finalCaption = fieldMap.finalCaption.value.trim() || 'Lots of love for you';
  currentGift.finalSubcaption = fieldMap.finalSubcaption.value.trim() || '';
  currentGift.balloonWords = balloonInputs.map((el, i) => el.value.trim() || ['You', 'are', 'so', 'special!'][i]);
  currentGift.bouquetNotes = noteInputs.map((el) => el.value.trim());
}

function updateStagePills(stage) {
  document.querySelectorAll('.st-stage-pill').forEach((p) => {
    p.classList.toggle('active', Number(p.dataset.stage) === stage);
  });
}

async function mountPreview(gift) {
  currentGift = { ...gift };
  populateForm(currentGift);
  const giftUrl = `${window.location.origin}/gift/${currentGift.id || 'butterflyy'}`;
  let qrDataUrl = '';
  try {
    const qrRes = await fetch(`/api/qr?text=${encodeURIComponent(giftUrl)}`);
    if (qrRes.ok) qrDataUrl = (await qrRes.json()).dataUrl;
  } catch { /* ignore */ }

  if (experience) experience.destroy();
  experience = new GiftExperience(phoneMount, currentGift, {
    qrDataUrl,
    onStageChange: (stage) => updateStagePills(stage)
  });
  experience.setMuted(muted);
  updateStagePills(1);
}

async function loadSavedGifts() {
  const res = await fetch('/api/gifts');
  const { gifts } = await res.json();
  savedCountEl.textContent = gifts.length;
  savedGiftsGrid.innerHTML = gifts.map((g) => `
    <div class="st-gift-item">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong style="font-size:1.05rem;">${escapeHtml(g.recipientName)}</strong>
        <span style="font-size:0.72rem;background:rgba(255,255,255,0.1);padding:3px 9px;border-radius:999px;">${escapeHtml(g.theme)}</span>
      </div>
      <div style="font-size:0.82rem;color:var(--st-text-muted);">${escapeHtml(g.occasionTitle)}</div>
      <div style="font-size:0.74rem;color:var(--st-text-muted);">Views: ${g.views || 0} | Wishes: ${(g.wishes || []).length}</div>
      ${(g.wishes && g.wishes.length) ? `<div style="font-size:0.76rem;color:#ffd6e5;background:rgba(255,255,255,0.06);padding:6px 8px;border-radius:8px;">Latest wish: "${escapeHtml(g.wishes[0].text)}"</div>` : ''}
      <div class="st-gift-actions">
        <button type="button" class="st-btn-sm primary" data-action="load" data-id="${g.id}">Preview</button>
        <a class="st-btn-sm" href="/gift/${g.id}" target="_blank" rel="noopener">Open</a>
        <button type="button" class="st-btn-sm" data-action="qr" data-id="${g.id}">QR</button>
        ${g.id !== 'butterflyy' ? `<button type="button" class="st-btn-sm" data-action="delete" data-id="${g.id}">Delete</button>` : ''}
      </div>
    </div>
  `).join('');
}

function switchView(view) {
  document.querySelectorAll('.st-tab').forEach((t) => t.classList.toggle('active', t.dataset.view === view));
  if (view === 'preview') {
    savedSection.classList.add('hidden');
    workspaceSection.classList.remove('hidden', 'split');
    editorPanel.classList.add('hidden');
    mainHeader.innerHTML = '<h1>Preview &amp; Choose Style</h1><p>Pick a style — this is how it will look</p>';
  } else if (view === 'customize') {
    savedSection.classList.add('hidden');
    workspaceSection.classList.remove('hidden');
    workspaceSection.classList.add('split');
    editorPanel.classList.remove('hidden');
    mainHeader.innerHTML = '<h1>Customize Your Gift</h1><p>Edit every message and watch the live preview update</p>';
  } else if (view === 'saved') {
    workspaceSection.classList.add('hidden');
    savedSection.classList.remove('hidden');
    mainHeader.innerHTML = '<h1>Saved Gifts</h1><p>Manage your created gift links and QR codes</p>';
    loadSavedGifts();
  }
}

document.querySelectorAll('.st-tab').forEach((tab) => {
  tab.addEventListener('click', () => switchView(tab.dataset.view));
});

// Live form updates
[...Object.values(fieldMap), ...balloonInputs, ...noteInputs].forEach((input) => {
  input.addEventListener('input', () => {
    readFormIntoGift();
    if (experience) experience.updateData(currentGift);
  });
});

// Style switcher
document.querySelectorAll('.st-style-card').forEach((card) => {
  card.addEventListener('click', () => {
    const theme = card.dataset.theme;
    currentGift.theme = theme;
    document.querySelectorAll('.st-style-card').forEach((c) => c.classList.toggle('active', c === card));
    if (experience) experience.setTheme(theme);
  });
});

// Stage quick-jump pills
document.querySelectorAll('.st-stage-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    const stage = Number(pill.dataset.stage);
    if (experience) experience.goToStage(stage);
  });
});

// Phone controls
const soundBtn = document.getElementById('ctrl-sound');
soundBtn.addEventListener('click', () => {
  muted = !muted;
  if (experience) experience.setMuted(muted);
  soundBtn.innerHTML = muted
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`
    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
});

const playBtn = document.getElementById('ctrl-play');
playBtn.addEventListener('click', () => {
  if (!experience) return;
  const playing = experience.toggleAutoPlay();
  playBtn.innerHTML = playing
    ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`
    : `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
});

document.getElementById('ctrl-full').addEventListener('click', () => {
  const id = currentGift?.id || 'butterflyy';
  window.open(`/gift/${id}`, '_blank', 'noopener');
});

async function saveAndShowQr() {
  readFormIntoGift();
  const res = await fetch('/api/gifts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(currentGift)
  });
  if (!res.ok) return;
  const { id, gift, shareUrl, qrDataUrl } = await res.json();
  currentGift = gift;
  if (experience) experience.setQrDataUrl(qrDataUrl);
  showQrModal(shareUrl, qrDataUrl);
  loadSavedGifts();
}

function showQrModal(shareUrl, qrDataUrl) {
  modalQrImg.src = qrDataUrl;
  modalShareUrl.textContent = shareUrl;
  modalDownloadQr.href = qrDataUrl;
  modalOpenLink.href = shareUrl;
  shareDialog.showModal();
}

document.getElementById('generate-gift-btn').addEventListener('click', saveAndShowQr);
document.getElementById('strip-save-btn').addEventListener('click', saveAndShowQr);

modalCopyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(modalShareUrl.textContent);
    modalCopyBtn.textContent = 'Copied!';
    setTimeout(() => { modalCopyBtn.textContent = 'Copy Link'; }, 1500);
  } catch { /* ignore */ }
});

document.getElementById('modal-close-btn').addEventListener('click', () => shareDialog.close());
shareDialog.addEventListener('click', (e) => {
  if (e.target === shareDialog) shareDialog.close();
});

savedGiftsGrid.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const { action, id } = btn.dataset;
  if (action === 'load') {
    const res = await fetch(`/api/gifts/${id}`);
    if (res.ok) {
      const { gift } = await res.json();
      await mountPreview(gift);
      switchView('preview');
    }
  } else if (action === 'qr') {
    const shareUrl = `${window.location.origin}/gift/${id}`;
    const res = await fetch(`/api/qr?text=${encodeURIComponent(shareUrl)}`);
    if (res.ok) {
      const { dataUrl } = await res.json();
      showQrModal(shareUrl, dataUrl);
    }
  } else if (action === 'delete') {
    const res = await fetch(`/api/gifts/${id}`, { method: 'DELETE' });
    if (res.ok) loadSavedGifts();
  }
});

function escapeHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Initial boot
(async function boot() {
  const res = await fetch('/api/gifts/butterflyy');
  if (res.ok) {
    const { gift } = await res.json();
    await mountPreview(gift);
  }
  loadSavedGifts();
})();
