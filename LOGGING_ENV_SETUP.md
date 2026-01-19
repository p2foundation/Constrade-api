# Logging Environment Variables Setup

## Instructions

Add the following environment variables to your `api/.env` file:

```bash
# ============================================
# LOGGING CONFIGURATION
# ============================================

# Environment mode (development, production, test)
NODE_ENV=development

# Log level: debug, info, warn, error
# Use 'debug' for development, 'info' for production
LOG_LEVEL=debug

# Enable file-based logging (writes to api/logs/ folder)
# Set to 'true' in production, 'false' in development
# When false, logs only go to console
# When true, logs are written to daily rotating files:
#   - application-{date}.log (14-day retention)
#   - error-{date}.log (30-day retention)
#   - http-{date}.log (7-day retention)
#   - audit-{date}.log (90-day retention)
ENABLE_FILE_LOGGING=false
```

## How to Add to Your .env File

### Option 1: Manual Copy-Paste
1. Open `d:\Cursor Workshop\constrade-120225\api\.env` in your editor
2. Copy the environment variables above
3. Paste them at the end of your `.env` file
4. Save the file
5. Restart the API server

### Option 2: PowerShell Command
Run this command in PowerShell from the `api` folder:

```powershell
Add-Content -Path .env -Value @"

# ============================================
# LOGGING CONFIGURATION
# ============================================
NODE_ENV=development
LOG_LEVEL=debug
ENABLE_FILE_LOGGING=false
"@
```

## Current Behavior

**Without these variables (current state):**
- `NODE_ENV` defaults to `development` (from process.env)
- `LOG_LEVEL` defaults to `debug`
- `ENABLE_FILE_LOGGING` defaults to `false` (console only)

**The logging system is already working!** These variables are optional and provide explicit control.

## Configuration Options

### NODE_ENV
- `development` - Development mode (verbose logging, hot reload)
- `production` - Production mode (optimized, file logging enabled by default)
- `test` - Test mode (minimal logging)

### LOG_LEVEL
- `debug` - All logs (verbose, for development)
- `info` - Info and above (standard production level)
- `warn` - Warnings and errors only
- `error` - Errors only

### ENABLE_FILE_LOGGING
- `false` - Console output only (current/default for development)
- `true` - Write logs to files in `api/logs/` folder

## When to Enable File Logging

**Keep it disabled (false) when:**
- Developing locally
- Debugging in real-time
- Running tests

**Enable it (true) when:**
- Deploying to production
- Need log persistence
- Compliance/audit requirements
- Want to analyze logs later

## Restart Required

After adding/changing these variables, restart the API server:

```bash
# Stop the current server (Ctrl+C)
# Then restart
npm run start:dev
```

The logs will show your configuration on startup:
```
🌍 Environment: development
📝 Log Level: debug
💾 File Logging: Disabled
```

## File Locations

When `ENABLE_FILE_LOGGING=true`, logs are written to:

```
api/logs/
├── application-2026-01-19.log    # All logs
├── error-2026-01-19.log          # Errors only
├── http-2026-01-19.log           # HTTP requests
├── audit-2026-01-19.log          # Audit trail
├── exceptions.log                # Unhandled exceptions
└── rejections.log                # Unhandled promise rejections
```

Files rotate daily and are compressed/archived automatically.
