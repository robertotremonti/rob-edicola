# rob-edicola guide

rob-edicola is your personal news reader: a server collects the news from the sites you follow, even when your devices
are off, and this app shows it to you on iPhone and Mac.

This is the first version: it shows folders, feeds and unread news. The other features arrive one at a time (see
"Coming next" at the end).

The app interface is in Italian; names of menus and buttons are quoted as they appear.

## How the page is laid out

- **At the top** the bar with the app name (it takes you back to the start) and, on the right, your **avatar**, which
  opens the profile menu.
- **On the left** the menu with:
  - **Tutte le notizie** (all news), with the number of unread items;
  - **Con stella** (starred), the news you kept, with their number;
  - the **folders**, each with its feeds and the number of unread items. A feed with a yellow triangle is suspended,
    one with a red circle is failing: for now this is only shown, feed management arrives with the import.
- **In the middle** the chosen news, newest first: title, source, when it was published and the first lines. There are
  25 items per page: at the bottom you find *Precedente* (previous), *Successiva* (next) and the page numbers.

On the phone the left menu opens with ☰ at the top left and closes with the X, by tapping outside or by choosing an
item.

## Light or dark theme

Profile menu → **Impostazioni** (settings) → **Tema**: *Chiaro* (light), *Scuro* (dark) or *Automatico* (follows the
system, the starting choice). The change is immediate, with nothing to save.

In the same panel, **Riduci le animazioni** (reduce motion) removes movements and fades. By default it follows the
system setting.

For now preferences stay in the browser where you choose them: with personal sign-in they will be remembered on all
your devices.

## Version and support

- At the bottom of the left menu there is the line with **version**, server **region** and developer (Omnidea).
- Profile menu → **Informazioni** (about) also shows the build; the **Copia** (copy) button copies these details to
  paste into a support request.

## Demo mode

If you see "Modalità demo" at the top of the page, feeds and news are made up: they are there to show the app.

## Frequently asked questions

**Why does a folder have no number?** There is nothing to read in that folder: the number disappears at zero.

**Where are the news I already read?** The lists show unread news. Starred news stays visible in *Con stella*, read or
not.

**Does a starred item disappear if I delete its feed?** No: starred news stays forever, with the name of its source.

**Can I open a news item?** Not yet: the news viewer arrives with one of the next versions.

## Coming next

1. Passkey sign-in (Face ID / Touch ID).
2. Folders and feeds, OPML list import.
3. Automatic feed checks.
4. Reading: opening news, read and unread.
5. Full article in reader mode.
6. Star and automatic cleanup of old news.
7. App on the Home screen and offline reading.
8. Notifications and badge.
9. OPML list export.
