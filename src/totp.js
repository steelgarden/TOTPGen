// RFC 4226 / 6238 using the browser's own crypto. Defaults (SHA-1, 6 digits,
// 30 s) are deliberate: many authenticator apps silently ignore anything else.
const PERIOD = 30;
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

const newSecret = () => crypto.getRandomValues(new Uint8Array(20)); // 160 bits

function base32(bytes) {
  let out = '', buf = 0, bits = 0;
  for (const b of bytes) {
    buf = (buf << 8) | b;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += B32[(buf >>> bits) & 31];
    }
    buf &= (1 << bits) - 1;
  }
  return bits ? out + B32[(buf << (5 - bits)) & 31] : out;
}

async function totp(secret, seconds) {
  const msg = new DataView(new ArrayBuffer(8));
  msg.setBigUint64(0, BigInt(Math.floor(seconds / PERIOD)));
  const key = await crypto.subtle.importKey('raw', secret, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const mac = new DataView(await crypto.subtle.sign('HMAC', key, msg.buffer));
  const offset = mac.getUint8(19) & 15;
  return String((mac.getUint32(offset) & 0x7fffffff) % 1e6).padStart(6, '0');
}

// The entry is named after the OTHER person, since that's who you look up.
function otpauthURI(secret, otherPerson) {
  const e = encodeURIComponent;
  return `otpauth://totp/${e('Phone check')}:${e(otherPerson)}` +
    `?secret=${base32(secret)}&issuer=${e('Phone check')}&algorithm=SHA1&digits=6&period=${PERIOD}`;
}
