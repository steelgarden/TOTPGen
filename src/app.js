const $ = (id) => document.getElementById(id);
let secret = null, names = [], scanning = 0, timer = null;

function show(step) {
  for (const s of document.querySelectorAll('main > section')) s.hidden = s.id !== step;
  scrollTo(0, 0);
  $(step).querySelector('h1').focus();
}

function drawQR(text) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount(), quiet = 4;
  let d = '';
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      if (qr.isDark(y, x)) d += `M${x + quiet} ${y + quiet}h1v1h-1z`;
  $('qr').setAttribute('viewBox', `0 0 ${n + 2 * quiet} ${n + 2 * quiet}`);
  $('qr-path').setAttribute('d', d);
}

function showScan(i) {
  scanning = i;
  const me = names[i], other = names[1 - i], uri = otpauthURI(secret, other);
  $('scan-count').textContent = `Scan ${i + 1} of 2`;
  $('scan-title').textContent = `${me}, scan this`;
  $('scan-hint').textContent = `Use your authenticator app, not the camera app. It will be saved as “${other}”.`;
  $('scan-next').textContent = i === 0 ? `${me} has it. Next: ${other}` : `${me} has it. Check codes`;
  $('open-app').href = uri;
  $('key').textContent = base32(secret).match(/.{4}/g).join(' ');
  $('no-scan').open = false;
  drawQR(uri);
  show('scan');
}

async function tick() {
  if (!secret) return;
  const now = Date.now() / 1000, code = await totp(secret, now);
  if (!secret) return; // wiped while we were computing
  $('half-a').textContent = code.slice(0, 3);
  $('half-b').textContent = code.slice(3);
  $('left').textContent = `New code in ${PERIOD - Math.floor(now % PERIOD)}s`;
}

function wipe() {
  clearInterval(timer);
  if (secret) secret.fill(0);
  secret = null;
  names = [];
  $('names').reset();
  $('open-app').removeAttribute('href');
  $('qr-path').removeAttribute('d');
  for (const id of ['key', 'half-a', 'half-b', 'left', 'scan-title', 'scan-hint', 'scan-next']) $(id).textContent = '';
}

function onlineStatus() {
  $('net').textContent = navigator.onLine
    ? 'For extra safety, turn on airplane mode now. This page is already loaded and works without a connection.'
    : 'You’re offline. Stay that way until you’ve closed this tab.';
  $('net').classList.toggle('offline', !navigator.onLine);
}

$('names').addEventListener('submit', (e) => {
  e.preventDefault();
  names = [$('name-a').value.trim(), $('name-b').value.trim()];
  const bad = !names[0] || !names[1] || names[0].toLowerCase() === names[1].toLowerCase();
  $('name-error').hidden = !bad;
  if (bad) return;
  secret = newSecret();
  showScan(0);
});
$('scan-next').addEventListener('click', () => {
  if (scanning === 0) return showScan(1);
  tick();
  timer = setInterval(tick, 500);
  show('check');
});
$('scan-back').addEventListener('click', () => {
  if (scanning === 1) return showScan(0);
  wipe();
  show('start');
});
$('check-back').addEventListener('click', () => {
  clearInterval(timer);
  showScan(0);
});
$('finish').addEventListener('click', () => { wipe(); show('done'); });
$('again').addEventListener('click', () => show('start'));
addEventListener('pagehide', () => { wipe(); show('start'); }); // don't survive in the back/forward cache
addEventListener('online', onlineStatus);
addEventListener('offline', onlineStatus);
onlineStatus();

if (!globalThis.crypto?.subtle) {
  $('unsupported').hidden = false;
  $('begin').disabled = true;
}
