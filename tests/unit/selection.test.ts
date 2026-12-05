import { describe, expect, it } from 'vitest';
import { clampPage, parsePage, parseSelection, selectionHref } from '@/lib/selection.ts';

describe('parseSelection', () => {
  it('di base sono tutte le notizie', () => {
    expect(parseSelection({})).toEqual({ kind: 'all' });
  });
  it('riconosce stella, feed e cartella', () => {
    expect(parseSelection({ vista: 'stella' })).toEqual({ kind: 'starred' });
    expect(parseSelection({ feed: '12' })).toEqual({ kind: 'feed', id: 12 });
    expect(parseSelection({ cartella: '3' })).toEqual({ kind: 'folder', id: 3 });
  });
  it('il feed vince sulla cartella, la stella su tutto', () => {
    expect(parseSelection({ feed: '2', cartella: '3' })).toEqual({ kind: 'feed', id: 2 });
    expect(parseSelection({ vista: 'stella', feed: '2' })).toEqual({ kind: 'starred' });
  });
  it('valori non validi tornano a tutte', () => {
    for (const bad of ['0', '-1', 'abc', '1.5', '1e3', '9999999999999', '']) {
      expect(parseSelection({ feed: bad })).toEqual({ kind: 'all' });
    }
    expect(parseSelection({ vista: 'altro' })).toEqual({ kind: 'all' });
  });
  it('con un parametro ripetuto usa il primo', () => {
    expect(parseSelection({ feed: ['4', '5'] })).toEqual({ kind: 'feed', id: 4 });
  });
});

describe('pagine', () => {
  it('parsePage: prima pagina se manca o non è valida', () => {
    expect(parsePage({})).toBe(1);
    expect(parsePage({ pagina: '3' })).toBe(3);
    expect(parsePage({ pagina: '0' })).toBe(1);
    expect(parsePage({ pagina: 'x' })).toBe(1);
  });
  it('clampPage: oltre l’ultima mostra l’ultima', () => {
    expect(clampPage(9, 60)).toBe(3);
    expect(clampPage(2, 0)).toBe(1);
    expect(clampPage(2, 26)).toBe(2);
  });
  it('selectionHref: pagina solo se non è la prima', () => {
    expect(selectionHref({ kind: 'all' })).toBe('/');
    expect(selectionHref({ kind: 'all' }, 2)).toBe('/?pagina=2');
    expect(selectionHref({ kind: 'starred' })).toBe('/?vista=stella');
    expect(selectionHref({ kind: 'folder', id: 7 }, 3)).toBe('/?cartella=7&pagina=3');
    expect(selectionHref({ kind: 'feed', id: 9 })).toBe('/?feed=9');
  });
});
