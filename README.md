# Glow Notes – Datenstrukturen

Neon-Notizseite zum schnellen Notieren und Auswendiglernen von Datenstrukturen (Kurs-Pseudocode-Syntax), mit Lernmodus, Abfrage (Verdecken / Lückentext), Glow-Effekten und Sounds.

## Aufbau

- `index.html` – die komplette Seite (kein Build nötig)
- `api/notes.js` – Vercel Function, speichert alle Notizen in Upstash Redis

## Cloud-Sync einrichten (einmalig)

1. Auf vercel.com: **Add New → Project** → Repo `vurado0/note-taker` importieren → Deploy (Framework: *Other*, kein Build-Befehl).
2. Im Projekt: **Storage → Upstash (Redis) → Create / Connect**. Vercel setzt `KV_REST_API_URL` und `KV_REST_API_TOKEN` automatisch.
3. **Settings → Environment Variables**: `NOTES_PASSWORD` = dein eigenes Passwort.
4. **Redeploy**, damit die Variablen greifen.
5. Auf der Seite **☁ Cloud** anklicken → Passwort eingeben → Verbinden. Auf jedem weiteren Gerät genauso.

Ohne Verbindung läuft alles nur lokal im Browser (localStorage). Mit Verbindung wird nach jeder Änderung, alle 30 s und beim Zurückkehren zum Tab abgeglichen – pro Notiz gewinnt die neueste Änderung, Löschungen werden mit übertragen.
