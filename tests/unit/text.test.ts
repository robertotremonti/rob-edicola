import { describe, expect, it } from 'vitest';
import { htmlToText, textSnippet } from '@/lib/text.ts';

describe('htmlToText', () => {
  it('toglie tag, script e stili e decodifica le entità', () => {
    expect(
      htmlToText('<script>alert("x")</script><p onclick="x()">Testo <em>con</em> tag, &lt;entità&gt; &amp; &#x1F4F0;</p><style>p{}</style>'),
    ).toBe('Testo con tag, <entità> & 📰');
  });
  it('vuoto o mancante diventa stringa vuota', () => {
    expect(htmlToText(null)).toBe('');
    expect(htmlToText('')).toBe('');
  });
  it('un blocco script o style senza chiusura (testo tagliato) non finisce nell’anteprima', () => {
    expect(htmlToText('<p>Prima</p><style>.a{color:red}.b{')).toBe('Prima');
    expect(htmlToText('<p>Testo</p><SCRIPT type="x">var a = 1;')).toBe('Testo');
  });
  it('codici non validi non rompono il testo', () => {
    expect(htmlToText('a &#99999999; b &unknown; c')).toBe('a b &unknown; c');
  });
});

describe('textSnippet', () => {
  it('taglia a una parola intera con i puntini', () => {
    expect(textSnippet('<p>uno due tre quattro cinque</p>', 14)).toBe('uno due tre…');
  });
  it('lascia intero un testo corto', () => {
    expect(textSnippet('<p>breve</p>', 20)).toBe('breve');
  });
});
