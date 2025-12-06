# Overview

This is a Facebook Messenger chatbot built for Arabic-speaking users. The bot provides entertainment, utilities, gaming features, currency management, and group administration capabilities. It uses a modular command system with support for events, reactions, and replies. The bot is designed to run continuously with automatic restart capabilities and includes a web server for health monitoring.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Core Framework
- **Bot Engine**: Facebook Chat API (fca-unofficial variants including @dongdev, @xaviabot, fca-prjvt)
- **Runtime**: Node.js with obfuscated entry points (main.js, index.js)
- **Process Management**: Custom spawn-based supervisor in start.js with auto-restart on failure
- **Web Server**: Express.js serving health checks and static HTML page on configurable port (default 5000)

## Database Layer
- **ORM**: Sequelize with SQLite as the storage backend
- **Models**: 
  - Users (user data, exp, banned status)
  - Threads (group settings, admin lists, custom configurations)
  - Currencies (user balances, banking data)
- **Storage**: File-based SQLite database (data.sqlite)
- **Auto-creation**: Automatic database population for new users and threads

## Command System
- **Architecture**: Modular command loader with dynamic discovery
- **Categories**: Gaming, utilities, entertainment, admin, developer tools, images, money management
- **Features**:
  - Permission levels (0=user, 1=group admin, 2=bot admin)
  - Cooldown management per command
  - Multi-language support structure (currently Arabic-focused)
  - Custom prefix support per group
- **Handlers**: 
  - handleCommand: Main command execution
  - handleReply: Interactive reply-based commands
  - handleReaction: Reaction-based interactions
  - handleEvent: Facebook event processing

## Authentication
- **Method**: Cookie-based authentication via appstate.json
- **Session Management**: FCA handles session persistence
- **Configuration**: FastConfigFca.json for advanced FCA settings including 2FA, auto-login, MQTT

## Command Categories

### Gaming Commands
- Casino-style games (slots, kaboy/cowboy)
- Interactive story adventures (werewolf, adventure games)
- Level/ranking system with experience points

### Money System
- Virtual currency with earning/spending mechanics
- Banking system (deposit, withdraw, view balance)
- Cooldown-based daily rewards
- Transaction tracking

### Media & Entertainment
- Random quote generators (advice, extracts, remembrances)
- Movie/series information with translation
- Image generation (intros, memes, social media mockups)
- Screenshot/website preview capabilities

### Group Administration
- User/thread ban system with reasons and timestamps
- Role management (admin detection)
- Group settings (prefix, notifications, rankings)
- Member management (kick, nickname changes)

### Developer Tools
- Code injection from Pastebin/BuildToolDev
- Remote message sending to users/groups
- Bot restart command
- Friend list management

## Event System
- **Auto-database creation**: Detects new users/threads and initializes data
- **Notification handling**: Facebook notification forwarding to admins
- **Thread refresh**: Syncs group changes (name, admins, members)
- **AFK detection**: Tracks user busy status with tag collection

## Configuration Management
- **Global Config**: config.json with bot name, prefix, admin lists, language
- **Thread-specific**: Custom prefixes, disabled commands, rank settings
- **Feature Flags**: Developer mode, auto-create DB, notification toggles
- **Security**: Command/user/thread ban lists maintained in memory and database

## External Dependencies

### Third-party NPM Packages
- **Canvas/Image**: canvas, jimp, image-downloader for image manipulation
- **Media**: @distube/ytdl-core, fluent-ffmpeg, @ffmpeg-installer/ffmpeg for audio/video
- **Web**: axios, cheerio for HTTP requests and HTML parsing
- **Utilities**: moment-timezone, string-similarity, fs-extra
- **Security**: helmet, express-rate-limit for web server protection
- **Obfuscation**: javascript-obfuscator (code protection)

### External APIs
- Translation: Google Translate API (translate.googleapis.com)
- Movie data: PopCat IMDB API
- Media: Various image/GIF hosting services (postimg.cc, imgur, ibb.co)
- Games: Custom game servers (games.proarcoder.repl.co)
- Screenshots: image.thum.io for website previews

### Facebook Integration
- Graph API for user info retrieval
- MQTT for real-time messaging (configurable)
- Notification API for admin alerts

### File Storage
- Local cache directory for temporary files
- JSON-based persistence for banking, notes, busy status
- Separate command-specific data storage (banking.json, notes.json, busy.json)