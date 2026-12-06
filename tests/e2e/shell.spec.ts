import { expect, test, type Page } from '@playwright/test';

const bg = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test.describe('ossatura e elenco', () => {
  test('home: titolo, menu laterale con i contatori e voce corrente', async ({ page }) => {
    const res = await page.goto('/');
    expect(res?.headers()['cache-control']).toContain('no-store');
    await expect(page.getByRole('heading', { level: 1, name: 'Tutte le notizie' })).toBeVisible();
    await expect(page.locator('.nav-item[aria-current="page"]')).toHaveText(/Tutte le notizie/);
    await expect(page.getByRole('link', { name: /Feed con 60 notizie \(paginazione\), 60 non lette/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Feed in errore.*in errore/ })).toBeVisible();
    await expect(page.locator('.sidebar-footer')).toHaveText(/^v\d+\.\d+\.\d+ · EU · Test · Sviluppata da Omnidea$/);
    // nessun elemento del browser: niente attributo title (ui.md §1)
    expect(await page.locator('[title]').count()).toBe(0);
  });

  test('il primo Tab mostra «Vai al contenuto»', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Vai al contenuto' })).toBeFocused();
  });

  test('paginazione nell’indirizzo, pagina corrente segnata, oltre l’ultima mostra l’ultima', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Feed con 60 notizie/ }).click();
    await expect(page.getByText('Notizie 1–25 di 60 · pagina 1 di 3')).toBeVisible();
    await page.getByRole('link', { name: 'Successiva' }).click();
    await expect(page).toHaveURL(/pagina=2/);
    await expect(page.getByRole('link', { name: 'Pagina 2' })).toHaveAttribute('aria-current', 'page');
    const url = new URL(page.url());
    url.searchParams.set('pagina', '99');
    await page.goto(url.toString());
    await expect(page.getByText('Notizie 51–60 di 60 · pagina 3 di 3')).toBeVisible();
    await expect(page.locator('.pagination [aria-disabled="true"]', { hasText: 'Successiva' })).toBeVisible();
  });

  test('casi limite: HTML insidioso come testo, notizia senza titolo, stato vuoto', async ({ page }) => {
    let dialogs = 0;
    page.on('dialog', () => dialogs++);
    await page.goto('/');
    await page.getByRole('link', { name: /Feed con HTML insidioso/ }).click();
    await expect(page.getByRole('heading', { name: '<b>Titolo con tag</b> & entità &amp; accenti àèìòù' })).toBeVisible();
    await expect(page.getByText('Testo con tag, <entità> e 📰 emoji.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Senza titolo' })).toBeVisible();
    expect(dialogs).toBe(0);
    await page.getByRole('link', { name: /^Tutto letto/ }).click();
    await expect(page.getByRole('heading', { name: 'Tutto letto', level: 2 })).toBeVisible();
  });

  test('con stella mostra anche le notizie di un feed cancellato', async ({ page }) => {
    await page.goto('/?vista=stella');
    await expect(page.getByText('Feed cancellato', { exact: true })).toBeVisible();
    await expect(page.getByText('2 notizie con la stella')).toBeVisible();
  });

  test('404 per un feed che non esiste e per una pagina sbagliata', async ({ page }) => {
    expect((await page.goto('/?feed=999999'))?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Pagina non trovata' })).toBeVisible();
    expect((await page.goto('/non-esiste'))?.status()).toBe(404);
  });
});

test.describe('menu del profilo e preferenze', () => {
  test('tema chiaro e scuro: si applica subito e resta dopo il ricaricamento', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    expect(await bg(page)).toBe('rgb(244, 244, 246)');
    await page.getByRole('button', { name: /Menu del profilo/ }).click();
    await page.getByRole('menuitem', { name: 'Impostazioni' }).click();
    await page.getByRole('radio', { name: 'Scuro' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect.poll(() => bg(page)).toBe('rgb(31, 32, 35)');
    await page.keyboard.press('Escape');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await bg(page)).toBe('rgb(31, 32, 35)');
  });

  test('Automatico segue il sistema', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'auto');
    expect(await bg(page)).toBe('rgb(31, 32, 35)');
    await page.emulateMedia({ colorScheme: 'light' });
    expect(await bg(page)).toBe('rgb(244, 244, 246)');
  });

  test('Riduci le animazioni porta a zero i token del movimento', async ({ page }) => {
    await page.goto('/');
    // il CSS minimizzato può scrivere 200ms come .2s: si confronta in millisecondi
    const token = () =>
      page.evaluate(() => {
        const v = getComputedStyle(document.documentElement).getPropertyValue('--motion-base').trim();
        return v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000;
      });
    expect(await token()).toBe(200);
    await page.getByRole('button', { name: /Menu del profilo/ }).click();
    await page.getByRole('menuitem', { name: 'Impostazioni' }).click();
    const sw = page.getByRole('switch', { name: 'Riduci le animazioni' });
    await expect(sw).toHaveAttribute('aria-checked', 'false');
    await sw.click();
    await expect(sw).toHaveAttribute('aria-checked', 'true');
    expect(await token()).toBe(0);
    await page.reload();
    expect(await token()).toBe(0);
  });

  test('menu con la tastiera: frecce, Esc e fuoco che torna all’avatar', async ({ page }) => {
    await page.goto('/');
    const avatar = page.getByRole('button', { name: /Menu del profilo/ });
    await avatar.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Impostazioni' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Guida' })).toBeFocused();
    await page.keyboard.press('End');
    await expect(page.getByRole('menuitem', { name: 'Informazioni' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(avatar).toBeFocused();
  });

  test('chiudendo una modale aperta dal menu il fuoco torna all’avatar', async ({ page }) => {
    await page.goto('/');
    const avatar = page.getByRole('button', { name: /Menu del profilo/ });
    await avatar.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter'); // Impostazioni
    await expect(page.getByRole('dialog', { name: 'Impostazioni' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Impostazioni' })).toBeHidden();
    await expect(avatar).toBeFocused();
    await avatar.click();
    await page.getByRole('menuitem', { name: 'Informazioni' }).click();
    await page.getByRole('dialog', { name: 'Informazioni' }).getByRole('button', { name: 'Chiudi' }).click();
    await expect(avatar).toBeFocused();
  });

  test('«Leggi la guida» chiude la modale Informazioni', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Menu del profilo/ }).click();
    await page.getByRole('menuitem', { name: 'Informazioni' }).click();
    await page.getByRole('link', { name: 'Leggi la guida' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Guida di rob-edicola' })).toBeVisible();
    await expect(page.getByRole('dialog')).toBeHidden();
    await page.getByRole('link', { name: 'Guida per l’amministratore' }).click();
    await expect(page).toHaveURL(/guida\/amministrazione/);
  });

  test('Informazioni: versione, regione, build e Copia', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    await page.getByRole('button', { name: /Menu del profilo/ }).click();
    await page.getByRole('menuitem', { name: 'Informazioni' }).click();
    const dialog = page.getByRole('dialog', { name: 'Informazioni' });
    await expect(dialog).toContainText('EU · Test');
    await expect(dialog).toContainText(/v\d+\.\d+\.\d+/);
    await dialog.getByRole('button', { name: 'Copia' }).click();
    await expect(dialog.getByRole('button', { name: 'Copiato' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^rob-edicola v\d+\.\d+\.\d+ · EU · Test · build locale$/);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('la guida si apre dal menu e mostra anche quella per l’amministratore', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Menu del profilo/ }).click();
    await page.getByRole('menuitem', { name: 'Guida' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Guida di rob-edicola' })).toBeVisible();
    await page.getByRole('link', { name: 'Guida per l’amministratore' }).click();
    await expect(page.getByRole('heading', { level: 1, name: /guida per l'amministratore/ })).toBeVisible();
    expect((await page.goto('/guida/sviluppatore'))?.status()).toBe(404);
  });
});

test.describe('telefono', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('niente scorrimento orizzontale; il menu si apre da ☰ e si chiude con Esc', async ({ page }) => {
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    const sidebar = page.locator('#sidebar');
    await expect(sidebar).toBeHidden();
    await page.getByRole('button', { name: 'Apri il menu' }).click();
    await expect(sidebar).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sidebar).toBeHidden();
    await page.getByRole('button', { name: 'Apri il menu' }).click();
    await page.getByRole('link', { name: /Feed fuori cartella/ }).click();
    await expect(page).toHaveURL(/feed=/);
    await expect(sidebar).toBeHidden();
  });
});

test.describe('server', () => {
  test('controllo di salute, manifest e intestazioni', async ({ request }) => {
    const health = await request.get('/api/health');
    expect(health.status()).toBe(200);
    expect(await health.json()).toMatchObject({ status: 'ok', database: 'ok', region: 'EU · Test' });
    const manifest = await request.get('/manifest.webmanifest');
    expect(manifest.headers()['cache-control']).toBe('no-cache');
    expect(await manifest.json()).toMatchObject({ short_name: 'Edicola', display: 'standalone' });
    const home = await request.get('/');
    // il menu laterale è nell'HTML del server (il ritardo di React 19 sui blocchi sospesi si vede solo a schermo)
    const html = await home.text();
    expect(html).toContain('aria-label="Tutte le notizie, ');
    expect(html).toContain('Feed fuori cartella');
    expect(home.headers()['x-powered-by']).toBeUndefined();
    expect(home.headers()['referrer-policy']).toBe('no-referrer');
  });
});
