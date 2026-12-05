import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { SecretBox, normalizeUrl, parseMasterKey } from '@/lib/crypto.ts';

const box = new SecretBox(randomBytes(32));

describe('SecretBox', () => {
  it('cifra e decifra; il cifrato non contiene il testo', () => {
    const url = 'https://privato.example/rss?token=abc123';
    const sealed = box.encrypt(url);
    expect(sealed.includes(Buffer.from('abc123'))).toBe(false);
    expect(box.decrypt(sealed)).toBe(url);
  });
  it('due cifrature dello stesso testo sono diverse (IV casuale)', () => {
    expect(box.encrypt('x').equals(box.encrypt('x'))).toBe(false);
  });
  it('un cifrato alterato o con un’altra chiave è rifiutato', () => {
    const sealed = box.encrypt('https://a.example/feed');
    sealed[sealed.length - 1] ^= 1;
    expect(() => box.decrypt(sealed)).toThrow();
    expect(() => new SecretBox(randomBytes(32)).decrypt(box.encrypt('y'))).toThrow();
    expect(() => box.decrypt(Buffer.from([2, 0, 0]))).toThrow('non valido');
  });
  it('l’impronta trova i doppioni anche con host in maiuscolo o frammento', () => {
    expect(box.fingerprint('https://A.example/feed#x').equals(box.fingerprint('https://a.example/feed'))).toBe(true);
    expect(box.fingerprint('https://a.example/feed').equals(box.fingerprint('https://a.example/altro'))).toBe(false);
  });
  it('chiavi diverse danno impronte diverse', () => {
    expect(new SecretBox(randomBytes(32)).fingerprint('https://a.example/').equals(box.fingerprint('https://a.example/'))).toBe(false);
  });
});

describe('parseMasterKey', () => {
  it('chiede 32 byte in base64', () => {
    expect(parseMasterKey(randomBytes(32).toString('base64'))).toHaveLength(32);
    expect(() => parseMasterKey(undefined)).toThrow('non è impostata');
    expect(() => parseMasterKey(randomBytes(16).toString('base64'))).toThrow('32 byte');
  });
});

describe('normalizeUrl', () => {
  it('toglie spazi e frammento', () => {
    expect(normalizeUrl('  https://Example.example/Feed#top ')).toBe('https://example.example/Feed');
  });
});
