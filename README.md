# Kumparan Automation

Automated functional testing for Kumparan Desktop and Mobile Web using Playwright and TypeScript, based on previously designed functional test cases.

## Test Coverage

- Authentication
- Article Navigation
- Share Article
- Reaction
- Comment
- Report Article

## Technology Stack

- Playwright
- TypeScript
- Node.js
- GitHub Actions

## Installation

```bash
npm ci
npx playwright install chromium
```

## Running Tests

Enable live testing in PowerShell:

```powershell
$env:KUMPARAN_LIVE = '1'
```

Desktop Web:

```bash
npm test -- --project=desktop-chromium --headed
```

Mobile Web:

```bash
npm test -- --project=mobile-chromium --headed
```

## Test Report

```bash
npm run report
```

## Testing Notes

Testing is performed against the production website. Actions that permanently modify production data are excluded. Scenarios requiring manual authentication or external interactions are partially automated.