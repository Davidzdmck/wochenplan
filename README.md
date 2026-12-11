# Wochenplan

Eine kleine Wochenansicht für Aufgaben — Karten per Hand in die Tage schieben,
Screenshots und Bilder direkt an Aufgaben hängen, Google-Kalender-Termine werden
daneben eingeblendet, Sync zwischen Mac und iPhone über deinen eigenen Google Drive.

Kein Server, kein Build, keine Datenbank, keine laufenden Kosten.
Drei Dateien plus Icons, alles statisch.

---

## 1. Online stellen (GitHub Pages)

1. Repo → **Settings** → **Pages** → Source: `Deploy from a branch`,
   Branch: `main`, Ordner: `/ (root)` → Save.
2. Nach ein paar Minuten läuft die Seite unter:
   `https://DEIN-NAME.github.io/wochenplan/`

> GitHub Pages aus einem **privaten** Repo geht nur mit GitHub Pro.
> Im Repo liegt nichts Persönliches (keine Aufgaben, keine Schlüssel), ein
> öffentliches Repo ist also unkritisch. Die Daten liegen nur im Browser und im
> eigenen Google Drive.

Ab hier funktioniert schon alles — nur eben pro Gerät getrennt gespeichert.
Für Kalender und Sync kommt Schritt 2.

---

## 2. Google verbinden (einmalig, ca. 10 Minuten)

### 2.1 Projekt und APIs

1. [console.cloud.google.com](https://console.cloud.google.com) öffnen, oben ein **neues Projekt** anlegen (Name egal).
2. **APIs & Dienste → Bibliothek**: diese beiden aktivieren
   - **Google Calendar API**
   - **Google Drive API**

### 2.2 Zustimmungsbildschirm

**APIs & Dienste → OAuth-Zustimmungsbildschirm**

- Nutzertyp: **Extern**
- App-Name: `Wochenplan`, Support-Mail: deine Adresse
- **Zielgruppe → Testnutzer**: deine eigene Google-Adresse eintragen

> Die App bleibt im Testmodus — das ist für den Eigengebrauch genau richtig.
> Beim ersten Login kommt deshalb „Google hat diese App nicht überprüft".
> → **Erweitert** → **Weiter zu Wochenplan (unsicher)**. Das ist deine eigene App.

### 2.3 Client-ID erzeugen

**APIs & Dienste → Anmeldedaten → Anmeldedaten erstellen → OAuth-Client-ID**

- Anwendungstyp: **Webanwendung**
- **Autorisierte JavaScript-Quellen:**
  ```
  https://DEIN-NAME.github.io
  ```
- **Autorisierte Weiterleitungs-URIs:** (mit Schrägstrich am Ende!)
  ```
  https://DEIN-NAME.github.io/wochenplan/
  ```

Die erzeugte Client-ID (`…apps.googleusercontent.com`) kopieren.

### 2.4 Eintragen

Die App öffnen → Zahnrad oben rechts → **Google Client-ID** einfügen → Feld verlassen →
**Mit Google verbinden**.

Die exakt passende Weiterleitungs-URI steht im Einstellungs-Dialog nochmal grau
darunter — die muss zeichengenau in der Console stehen.

> Alternativ fest eintragen: in `index.html` die Zeile
> `var DEFAULT_CLIENT_ID = '';` ausfüllen. Dann ist sie auf jedem Gerät schon da.

Auf dem zweiten Gerät dasselbe: öffnen, Client-ID eintragen (oder sie steht schon
in der Datei), mit demselben Google-Konto anmelden — fertig, beide sind synchron.

---

## 3. Auf den Homescreen

**iPhone:** Seite in **Safari** öffnen → Teilen-Symbol → *Zum Home-Bildschirm*.
Danach startet sie ohne Browserleiste wie eine App.

**Mac:** In Safari *Ablage → Zum Dock hinzufügen*, in Chrome das Install-Symbol in der Adressleiste.

---

## Bedienung

| | |
|---|---|
| Aufgabe anlegen | Unten in der Spalte ins Feld tippen, **Enter** |
| Verschieben | Karte ziehen — am Mac direkt, am iPhone kurz halten, dann ziehen |
| Zwischen Tagen (iPhone) | Karte an den Bildschirmrand ziehen, es scrollt weiter |
| Bearbeiten | Karte antippen → Text, Notiz, Tag |
| Erledigt | Kästchen links |
| Woche wechseln | Pfeile oben, oder **←** / **→**; **t** springt auf heute |
| Inbox | Ganz links: alles ohne festen Tag |
| Screenshot als Aufgabe (Mac) | **⌘⇧⌃4** (Screenshot in die Zwischenablage), dann über der gewünschten Spalte **⌘V**. Ohne Maus über einer Spalte landet er in der Inbox |
| Screenshot in eine Spalte | Ins „+ Aufgabe"-Feld klicken, Titel tippen, **⌘V** |
| Bild an eine Aufgabe | Aufgabe öffnen und **⌘V**, oder Datei aus dem Finder auf die Karte ziehen, oder **+ Bild** |
| Bild aus dem Finder als neue Aufgabe | Datei auf eine Spalte ziehen |
| Bild groß ansehen | Aufgabe öffnen, Bild antippen. **Esc** schließt |
| Bild am iPhone | Aufgabe öffnen → **+ Bild** → Fotos oder Kamera |

In den Einstellungen: erledigte Aufgaben ausblenden, Kalender ein/aus,
Wochenende ein/aus, Export als JSON (nur Text, ohne Bilder).

---

## Wie es technisch funktioniert

- **Aufgaben** liegen zuerst in `localStorage` — die App läuft also auch offline.
- **Sync** schreibt dieselben Daten als eine JSON-Datei in den *App-Ordner* deines
  Google Drive (`appDataFolder`). Der ist für dich unsichtbar und für andere Apps
  nicht lesbar. Zusammengeführt wird pro Aufgabe: die zuletzt geänderte Version
  gewinnt. Gelöschtes bleibt 30 Tage als Marker liegen, damit es nicht vom anderen
  Gerät zurückkommt.
- **Bilder** werden beim Einfügen auf maximal 1800 px verkleinert (JPEG), damit ein
  Retina-Screenshot nicht 5 MB groß ist. Lokal liegen sie in IndexedDB, für den Sync
  als einzelne Dateien im selben App-Ordner. Die Aufgabe merkt sich nur die Datei-ID,
  das andere Gerät lädt das Bild beim ersten Anzeigen nach. Entfernte Bilder werden
  auch im Drive gelöscht. Ohne Google-Verbindung bleiben Bilder auf dem Gerät.
- **Kalender** wird nur gelesen (`calendar.readonly`), nichts wird geschrieben.
  Termine werden nicht gespeichert, nur eine Stunde lang zwischengespeichert.
- **Login** läuft über einen normalen OAuth-Redirect statt über ein Popup — Popups
  machen in iOS-Homescreen-Apps Ärger. Der Zugriff gilt eine Stunde und wird danach
  still erneuert (kurzes Aufblitzen).
- **Sync-Zeitpunkte:** ~2 s nach einer Änderung, beim Öffnen der App und bei jedem
  Zurückwechseln zur App.

## Wenn etwas klemmt

| Problem | Ursache |
|---|---|
| `redirect_uri_mismatch` | URI in der Console stimmt nicht exakt — Schrägstrich am Ende prüfen |
| „App nicht überprüft" | Normal im Testmodus → *Erweitert* → *Weiter zu …* |
| Login-Schleife | Drittanbieter-Cookies für `accounts.google.com` erlauben |
| Keine Termine | Calendar API aktiviert? In Google Kalender müssen die Kalender sichtbar sein |
| Alte Version nach Update | Die App cacht sich selbst: in `sw.js` die Zeile `var V = 'wp-v2'` hochzählen |
| Bild zeigt nur graue Fläche | Auf diesem Gerät noch nicht geladen und nicht mit Google verbunden |
| Sync muss jede Stunde neu verbunden werden | Mehrere Google-Konten im Browser. Die App merkt sich das Konto beim ersten Kalender-Laden, „Kalender anzeigen" muss dafür an sein |

## Änderungen

Alles steckt in `index.html` (HTML, CSS, JS in einer Datei, kommentiert).
Nach einer Änderung in `sw.js` die Version hochzählen, sonst zeigt die Homescreen-App
noch die alte Fassung.
