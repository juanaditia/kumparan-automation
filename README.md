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

The API tests use [GraphQLZero](https://graphqlzero.almansi.me/api) and run without a browser or the web testing flag.

- Five queries cover users, post authors, pagination, photo albums, and completed todos.
- Negative tests check an invalid ID type and an unknown field. Each test verifies the HTTP status and GraphQL response.
- A simulated `createPost` mutation uses dummy data. Authentication and authorization tests do not apply to this public API.

Run the API tests

```bash
npm run test:api
```

Open the HTML report

```bash
npm run report:api
```
