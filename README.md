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

## GraphQL API Testing

API automation testing using Playwright and [GraphQLZero](https://graphqlzero.almansi.me/api).

### Test Coverage

- User Data
- Post and Author
- Pagination
- Photo and Album
- Completed Todo
- Invalid Input and Schema Validation
- Create Post Mutation

### Running API Tests

```bash
npm run test:api
```

### API Test Report

```bash
npm run report:api
```

Authentication and authorization testing are not applicable to the selected public endpoint.

## Playwright Agent

Automated test generation using Playwright Planner and Generator for Desktop and Mobile Web.

### Test Coverage

- Invalid Email Format Validation

### Test Artifacts

- [Agent Prompt](specs/prompt.md)
- [Test Plan](specs/tc05.md)
- [Generated Test](tests/agent/format-email.spec.ts)

### Running Tests

```powershell
$env:KUMPARAN_LIVE = '1'
npx playwright test -c playwright.agent.config.ts --grep TC05
Remove-Item Env:KUMPARAN_LIVE
```

