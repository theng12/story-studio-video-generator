import {
  DEFAULTS,
  getSettings,
  saveSettings,
  getGatewayToken,
  saveGatewayToken,
} from '../lib/config.js';
import { gatewayBinding } from '../lib/gateway-client.js';
import { gatewayConnectionState } from '../lib/gateway-worker.js';
import { initTheme, setTheme } from '../lib/theme.js';

const $ = (id) => document.getElementById(id);
const FIELDS = [
  'theme',
  'mode',
  'gatewayUrl',
  'gatewayWorkerId',
];

// Advanced fallback ids; discovery on the live page wins, these only fill a miss.
const RPC_FIELDS = {
  rpcIdGenerateImage: 'generateImage', rpcIdUploadImage: 'uploadImage',
  rpcIdTextToVideo: 'textToVideo', rpcIdImageToVideo: 'imageToVideo',
  rpcIdCheckVideo: 'checkVideo', rpcIdGetMedia: 'getMedia', rpcIdCredits: 'credits',
};

let autoSaveTimer = null;
let savedTimer = null;
let gatewayVerified = null;

function showStatus(message, kind = '') {
  const status = $('status');
  status.textContent = message;
  status.className = `muted small ${kind}`.trim();
  clearTimeout(savedTimer);
  if (kind === 'ok') {
    savedTimer = setTimeout(() => {
      status.textContent = '';
    }, 4000);
  }
}

function fields() {
  return {
    baseUrl: $('gatewayUrl').value.trim(),
    workerId: $('gatewayWorkerId').value.trim(),
    token: $('gatewayToken').value.trim(),
  };
}

// The three states the person can tell apart: not configured, saved (not proven), verified.
async function refreshGatewayState() {
  const input = fields();
  let fingerprint = '';
  if (input.baseUrl && input.workerId && input.token) {
    fingerprint = await gatewayBinding({
      gatewayUrl: input.baseUrl, gatewayWorkerId: input.workerId, gatewayToken: input.token,
    }).catch(() => '');
  }
  const state = gatewayConnectionState({ ...input, verified: gatewayVerified, fingerprint });
  const el = $('gatewayState');
  el.textContent = state.text;
  el.dataset.state = state.key;
}

async function loadGatewayVerified() {
  gatewayVerified = (await chrome.storage.local.get('gatewayVerified')).gatewayVerified || null;
}

async function save() {
  try {
    const patch = Object.fromEntries(
      FIELDS.map((field) => {
        const element = $(field);
        return [field, element.type === 'checkbox' ? element.checked : element.value.trim()];
      })
    );
    const rpcIds = { ...(await getSettings()).rpcIds };
    for (const [id, name] of Object.entries(RPC_FIELDS)) {
      const value = ($(id)?.value || '').trim();
      if (value) rpcIds[name] = value;
    }
    patch.rpcIds = rpcIds;
    await Promise.all([
      saveSettings(patch),
      saveGatewayToken($('gatewayToken').value),
    ]);
    await chrome.runtime.sendMessage({ type: 'gatewayModeChanged' }).catch(() => {});
    await refreshGatewayState();
    showStatus('✓ Saved', 'ok');
  } catch (error) {
    showStatus(`Couldn’t save: ${error.message}`, 'failed');
  }
}

async function testConnection() {
  showStatus('Testing Gateway Studio…');
  await save();
  try {
    const health = await chrome.runtime.sendMessage({ type: 'gatewayTest' });
    if (!health?.ok) throw new Error('Gateway Studio is unreachable.');
    // The token's authenticated identity wins over anything typed, so the two cannot disagree.
    const settings = await getSettings();
    $('gatewayWorkerId').value = settings.gatewayWorkerId || health.workerId || '';
    await loadGatewayVerified();
    await refreshGatewayState();
    showStatus(`✓ Connected — worker ${health.workerId} can claim work.`, 'ok');
  } catch (error) {
    await refreshGatewayState();
    showStatus(error.message, 'failed');
  }
}

// Flow lives at a fixed address, and its origin permission is already declared.
// A moved Flow deployment is a code change, not a settings field.
async function requestFlowAccess() {
  const origins = ['https://flow.google.com/*'];
  if (await chrome.permissions.contains({ origins }).catch(() => false)) return;
  await chrome.permissions.request({ origins }).catch(() => {});
}

function scheduleSave() {
  clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(save, 400);
}

async function load() {
  await initTheme();
  const [settings, gatewayToken, stored] = await Promise.all([
    getSettings(),
    getGatewayToken(),
    chrome.storage.local.get('gatewayVerified'),
  ]);
  gatewayVerified = stored.gatewayVerified || null;
  for (const field of FIELDS) {
    const element = $(field);
    if (element.type === 'checkbox') element.checked = settings[field] === true;
    else element.value = settings[field] ?? DEFAULTS[field] ?? '';
  }
  for (const [id, name] of Object.entries(RPC_FIELDS)) {
    if ($(id)) $(id).value = settings.rpcIds?.[name] || '';
  }
  $('gatewayToken').value = gatewayToken || '';

  $('theme').addEventListener('change', () => setTheme($('theme').value));
  $('save').addEventListener('click', save);
  $('testGateway').addEventListener('click', testConnection);
  $('toggleToken').addEventListener('click', () => {
    const token = $('gatewayToken');
    token.type = token.type === 'password' ? 'text' : 'password';
    $('toggleToken').textContent = token.type === 'password' ? 'Show token' : 'Hide token';
  });
  $('copyToken').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('gatewayToken').value);
      showStatus('Token copied', 'ok');
    } catch {
      $('gatewayToken').type = 'text';
      $('toggleToken').textContent = 'Hide token';
      showStatus('Select the token and copy it.', 'failed');
    }
  });
  $('mode').addEventListener('change', () => {
    if ($('mode').value !== 'gateway') requestFlowAccess();
  });

  for (const id of FIELDS) {
    const element = $(id);
    element.addEventListener(element.tagName === 'SELECT' ? 'change' : 'input', scheduleSave);
  }
  for (const id of ['gatewayUrl', 'gatewayWorkerId', 'gatewayToken']) {
    $(id).addEventListener('input', refreshGatewayState);
  }
  await refreshGatewayState();
}

document.addEventListener('DOMContentLoaded', () => {
  load().catch((error) => showStatus(error.message, 'failed'));
});
