import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes } from 'node:crypto';

/**
 * Cifratura a riposo dei dati sensibili (VADEMECUM §4), per ora gli indirizzi dei feed, che possono contenere token
 * personali. AES-256-GCM con una chiave derivata (HKDF) da APP_ENCRYPTION_KEY; per i doppioni un HMAC dell'indirizzo
 * normalizzato, con un'altra chiave derivata, così il database non contiene mai l'indirizzo in chiaro.
 *
 * Formato del cifrato: versione (1 byte) | IV (12) | tag (16) | testo cifrato.
 */
const VERSION = 1;

export function parseMasterKey(value: string | undefined): Buffer {
  if (!value) throw new Error('APP_ENCRYPTION_KEY non è impostata (vedi .env.example).');
  const key = Buffer.from(value, 'base64');
  if (key.length !== 32) throw new Error('APP_ENCRYPTION_KEY deve essere di 32 byte in base64.');
  return key;
}

function derive(master: Buffer, purpose: string): Buffer {
  return Buffer.from(hkdfSync('sha256', master, Buffer.alloc(0), `rob-edicola:${purpose}`, 32));
}

export class SecretBox {
  readonly #encKey: Buffer;
  readonly #hashKey: Buffer;

  constructor(master: Buffer) {
    this.#encKey = derive(master, 'feed-url-enc');
    this.#hashKey = derive(master, 'feed-url-hash');
  }

  static fromEnv(): SecretBox {
    return new SecretBox(parseMasterKey(process.env.APP_ENCRYPTION_KEY));
  }

  encrypt(plain: string): Buffer {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.#encKey, iv);
    const body = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
    return Buffer.concat([Buffer.from([VERSION]), iv, cipher.getAuthTag(), body]);
  }

  decrypt(sealed: Buffer): string {
    if (sealed.length < 29 || sealed[0] !== VERSION) throw new Error('Dato cifrato non valido.');
    const decipher = createDecipheriv('aes-256-gcm', this.#encKey, sealed.subarray(1, 13));
    decipher.setAuthTag(sealed.subarray(13, 29));
    return Buffer.concat([decipher.update(sealed.subarray(29)), decipher.final()]).toString('utf8');
  }

  /** Impronta per trovare i doppioni: stesso indirizzo (normalizzato) → stessa impronta. */
  fingerprint(url: string): Buffer {
    return createHmac('sha256', this.#hashKey).update(normalizeUrl(url)).digest();
  }
}

/** Normalizza un indirizzo per il confronto: schema e host in minuscolo, senza frammento. */
export function normalizeUrl(url: string): string {
  const parsed = new URL(url.trim());
  parsed.hash = '';
  return parsed.toString();
}
