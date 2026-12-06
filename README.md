# jfuerlinger.github.io

Persönliche Bewerbungs-Seite von Josef Fürlinger: Profil, Stationen, ausgewählte öffentliche Projekte und Homelab-Rezepte. Statisch mit [Astro](https://astro.build) gebaut, auf GitHub Pages veröffentlicht, zweisprachig (DE unter `/`, EN unter `/en/`).

*English: personal portfolio site (profile, career, selected public projects, homelab recipes), built statically with Astro and published on GitHub Pages. German is the default language, English lives under `/en/`. The commands below work the same for everyone.*

## Befehle

Voraussetzung: Node.js 22 oder neuer.

```bash
npm ci          # Abhängigkeiten installieren
npm run dev     # lokaler Entwicklungsserver
npm run meta    # Sprache und Stand der Projekte von GitHub holen (schreibt src/data/meta.json)
npm run build   # statische Seite nach dist/ bauen (läuft offline mit der vorhandenen meta.json)
npm test        # baut die Seite und führt die Vitest-Tests gegen dist/ aus
```

`npm run meta` nutzt `GITHUB_TOKEN`, falls gesetzt, sonst anonyme API-Aufrufe. Der Workflow `.github/workflows/pages.yml` führt vor dem Build `npm run meta` und `npm test` aus (bei Push auf `main`, manuell und wöchentlich).

## Projekt zur Allowlist hinzufügen

Welche Repos auf der Seite erscheinen, steht ausschließlich in `src/data/projects.yml`. Ein Eintrag hat diese Felder:

```yaml
- repo: jfuerlinger/<name>   # nur öffentliche Repos dieses Accounts
  group: projects            # projects | teaching
  order: 9                   # Sortierung innerhalb der Gruppe
  title: <name>
  summary:
    de: Ein bis zwei Sätze auf Deutsch.
    en: One or two sentences in English.
  tech: [Stichwort, Stichwort]   # mindestens ein Stichwort
```

Danach:

1. `npm run meta` ausführen, damit `src/data/meta.json` Sprache und Stand des Repos enthält.
2. `npm test` ausführen. Die Tests validieren die Allowlist (Pflichtfelder, `repo` im Format `jfuerlinger/<name>`, keine Duplikate) und prüfen die gebaute Seite.

## Datenschutzregeln

Das Repo ist öffentlich. Deshalb gilt:

- Nur öffentliche Repos in die Allowlist aufnehmen. Private Repos und deren Namen gehören weder in Daten noch in Code, Tests oder Commit-Nachrichten.
- Keine Secrets oder Tokens, keine E-Mail-Adressen, keine internen Hostnamen oder IP-Adressen.
- Keine Kunden-, Schüler- oder Familiendaten.
- Die Tests lassen den Build fehlschlagen, wenn verbotene Muster im Ausgabe-HTML auftauchen oder ein Repo-Link nicht zur Allowlist gehört.

## Rezepte

Die Homelab-Rezepte (Docker, SSH, Hardware) liegen als Markdown in `src/content/rezepte/` und erscheinen unter `/rezepte/`. Für sie gelten dieselben Datenschutzregeln: keine echten Hostnamen, Adressen oder Zugangsdaten, nur Platzhalter.

## Lizenz

Siehe [LICENSE](./LICENSE).
