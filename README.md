# Kistenkrieg

Koop-Panzerspiel fürs Handy. Zu zweit gegen Wellen von Feindpanzern in Arenen aus Kisten, Stahl, Wasser und Büschen. Touch-Joystick zum Fahren, roter Knopf zum Schießen.

## So spielt ihr online
1. Die Seite öffnen (GitHub Pages oder direkt die Render-Adresse), Handy quer halten.
2. **Online zu zweit → Spiel erstellen.** Es erscheint ein Code aus 4 Buchstaben.
3. **Link schicken** an deinen Bruder. Er öffnet den Link und tippt **Beitreten** (oder gibt den Code von Hand ein).
4. Sobald er drin ist, geht es los. Wer erstellt hat, fährt Grün, wer beitritt, fährt Blau.

**Regeln:** Ein Treffer und dein Panzer ist zerstört. Ihr teilt euch die Leben (allein 5, zu zweit 8). Das Magazin hat 3 Schuss, die du schnell hintereinander abfeuern kannst. Ist es leer, dauert das Nachladen 2,2 Sekunden. Schießt du nicht, lädt jeder fehlende Schuss einzeln nach. Die Patronen siehst du unter deinem Panzer und als Ring um den Feuerknopf. Alle Gegner eines Levels stehen von Anfang an auf dem Feld. Flitzer, Panzer, Raketen und Splitter fallen nach einem Treffer, nur der Brocken und der Koloss halten mehr aus. Jedes Level wird etwas schwerer: mehr Gegner, schnellere Gegner, mehr schwere Typen. Zu Beginn zeigt das Spiel kurz, welche und wie viele Gegner es sind.

**Steuerung:** Linker Stick fährt, rechter Stick dreht den Turm, der rote Knopf feuert. Lässt du den Ziel-Stick los, bleibt der Turm in der Richtung stehen. Zeigt er grob auf einen Gegner, hilft eine leichte Zielhilfe. Unter *Einstellungen → Knöpfe anordnen* zieht jeder Fahren, Zielen und Feuer an die Stelle, die ihm passt, und macht sie größer oder kleiner. Es gibt ein eigenes Layout für allein/online und eins für zwei an einem Handy. Wer mag, schaltet "Automatisch schießen" ein, dann feuert der Turm, sobald der Ziel-Stick ganz ausgelenkt ist. Das Gegnertempo steht auf 40 % und ist dort ebenfalls einstellbar.

**Lenkung und Zielen:** Unter *Einstellungen* (Menü oder Pause) stellst du getrennt ein, wie direkt der Panzer und wie schnell der Turm auf deinen Daumen reagiert, jeweils von ruhig und genau bis schnell und direkt. Die Zielhilfe lässt sich dort abschalten. Die Einstellung gilt pro Handy.

**Abpraller:** Kugeln prallen an Stahlwänden und am Rand ab, deine bis zu zweimal, die der Gegner einmal. Die gestrichelte Ziellinie zeigt die Bahn samt Abprall. Ein Abschuss über die Bande gibt 50 Bonuspunkte. Friendly Fire ist an: Deine Kugeln treffen auch deinen Bruder, direkt oder über die Bande. Dich selbst trifft deine eigene Kugel nicht. Holzkisten schlucken die Kugel und gehen kaputt.

**Statistik:** Jedes Handy speichert deine Spiele dauerhaft (im Browser), auch online. Im Menü unter *Statistik* stehen Highscore, bestes Level, Durchschnitt, Treffsicherheit, Abschüsse pro Tod, Abpraller-Anteil, beste Serie, Bosse, Spielzeit, Abschüsse nach Gegnertyp, Lieblings-Extras, der Verlauf der letzten Spiele und das Duell der Brüder (wer im Koop-Spiel mehr Punkte holt). Dort trägst du auch deinen Namen ein, der dann über deinem Panzer steht.

Pause gilt für beide. Bricht die Verbindung kurz ab, verbindet sich das Spiel von selbst neu.

Der Gratis-Server von Render schläft nach etwa 15 Minuten ohne Spieler ein. Der erste Aufruf danach braucht bis zu einer Minute, das Spiel zeigt dann „Server wird geweckt“.

Ohne Internet geht weiterhin **1 Spieler** und **2 an einem Handy**.

## Online stellen
Zwei Teile: die Spielseite auf GitHub Pages und der kleine Verbindungsserver auf Render.

**Render (Server)**
1. Auf [render.com](https://render.com) mit GitHub anmelden.
2. *New → Blueprint* → dieses Repo wählen. Render liest `render.yaml`, *Apply*.
3. Nach ein paar Minuten läuft der Server unter `https://kistenkrieg.onrender.com`. Unter dieser Adresse ist das Spiel auch direkt spielbar.

Vergibt Render eine andere Adresse (z. B. `kistenkrieg-abcd.onrender.com`), in `public/index.html` die Zeile `const DEFAULT_SERVER='kistenkrieg.onrender.com';` anpassen und pushen. Zum Ausprobieren geht auch `…/?server=kistenkrieg-abcd.onrender.com` an die Pages-Adresse anhängen, das merkt sich der Browser.

**GitHub Pages (Seite)**
1. Im Repo *Settings → Pages → Build and deployment → Source: GitHub Actions*.
2. Jeder Push auf `main` veröffentlicht den Ordner `public`. Die Adresse ist dann `https://timiore.github.io/kistenkrieg/`.

## Aufbau
- `public/index.html`: das ganze Spiel (Grafik, Musik, Steuerung, Online-Modus), ohne Build-Schritt.
- `server/server.js`: Node-Server mit WebSocket. Er liefert die Seite aus, vergibt Codes und reicht die Nachrichten zwischen beiden Handys weiter. Das Handy, das das Spiel erstellt, rechnet die Spiellogik und schickt 20 Mal pro Sekunde den Stand an das andere.

## Lokal starten
```bash
npm install
npm start        # http://localhost:3000
```
Am PC: Grün fährt mit WASD, zielt mit IJKL und schießt mit Leertaste. Blau fährt mit den Pfeiltasten, zielt mit dem Ziffernblock (8 4 5 6) und schießt mit Enter. Escape pausiert.
