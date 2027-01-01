import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/totp.js', import.meta.url), 'utf8');
const { base32, totp, otpauthURI, newSecret } = vm.runInThisContext(`(() => {${src}; return { base32, totp, otpauthURI, newSecret }; })()`);
const key = new TextEncoder().encode('12345678901234567890');

test('RFC 6238 SHA-1 vectors (last 6 digits)', async () => {
  for (const [t, code] of [[59, '287082'], [1111111109, '081804'], [1111111111, '050471'], [1234567890, '005924'], [2000000000, '279037'], [20000000000, '353130']])
    assert.equal(await totp(key, t), code);
});
test('RFC 4648 base32 vectors (unpadded)', () => {
  for (const [s, out] of [['', ''], ['f', 'MY'], ['fo', 'MZXQ'], ['foo', 'MZXW6'], ['foob', 'MZXW6YQ'], ['fooba', 'MZXW6YTB'], ['foobar', 'MZXW6YTBOI']])
    assert.equal(base32(new TextEncoder().encode(s)), out);
});
test('secrets are 160-bit and differ', () => {
  assert.equal(newSecret().length, 20);
  assert.notDeepEqual(newSecret(), newSecret());
});
test('URI escapes names', () => {
  const u = new URL(otpauthURI(key, 'Zoë & Bob?'));
  assert.equal(decodeURIComponent(u.pathname.split(':')[1]), 'Zoë & Bob?');
  assert.equal(u.searchParams.get('secret'), base32(key));
});
