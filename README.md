# MP3 Upload Service

Ein einfacher Docker-basierter MP3 Upload und Sharing Service mit Login-Schutz.

## Features

- 🔐 Login-geschützter Upload-Bereich
- 📤 MP3 Datei Upload
- 🔗 Öffentliche Share-Links für Dateien
- 🎨 Dark Mode UI
- 💾 Persistente Speicherung via Docker Volumes
- 🚀 Einfaches Deployment mit Docker Compose

## Quick Start

1. **Umgebungsvariablen anpassen** (.env Datei):
   ```env
   PORT=3000
   LOGIN_USER=admin
   LOGIN_PASSWORD=changeme123
   SESSION_SECRET=my-super-secret-session-key
   ```

2. **Docker Container starten**:
   ```bash
   docker-compose up -d
   ```

3. **Zugriff**:
   - Öffne Browser: http://localhost:3000
   - Login mit den Credentials aus .env

## Verwendung

1. **Login**: Verwende die in der .env definierten Credentials
2. **Upload**: Wähle eine MP3-Datei aus oder ziehe sie per Drag & Drop
3. **Share**: Kopiere den generierten öffentlichen Link
4. **Zugriff**: Jeder mit dem Link kann die Datei direkt abspielen/herunterladen

## Docker Commands

```bash
# Starten
docker-compose up -d

# Stoppen
docker-compose down

# Logs anzeigen
docker-compose logs -f

# Neu bauen
docker-compose up -d --build

# Alles löschen (inkl. Dateien!)
docker-compose down -v
```

## Technologie Stack

- **Backend**: Node.js + Express
- **Frontend**: Vanilla JavaScript (kein Framework)
- **Container**: Docker + Docker Compose
- **Storage**: Docker Volumes (persistent)

## Ports

- Default: 3000 (konfigurierbar via .env PORT Variable)

## Sicherheit

⚠️ **Wichtig**: 
- Ändere `LOGIN_PASSWORD` vor dem produktiven Einsatz
- Ändere `SESSION_SECRET` zu einem zufälligen String
- Nutze HTTPS in Produktion (z.B. mit nginx reverse proxy)

## Daten-Persistenz

Alle hochgeladenen Dateien werden im Docker Volume `mp3-uploads` gespeichert und bleiben auch nach Container-Neustarts erhalten.
