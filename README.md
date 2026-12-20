# Kumparan Automation

Automated functional testing for Kumparan Desktop and Mobile Web using Playwright and TypeScript. The automation scenarios are based on previously designed functional test cases.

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

## Running Web Tests

### Desktop Web

```bash
npm test -- --project=desktop-chromium --headed
```

### Mobile Web

```bash
npm test -- --project=mobile-chromium --headed
```

### Specific Test Case

```bash
npx playwright test --grep TC05 --headed
```

### Authentication

```bash
npm run login -- --project=desktop-chromium
npm run test:auth -- --project=desktop-chromium --headed
npm run test:partial -- --project=desktop-chromium --headed
npm run logout -- --project=desktop-chromium
```

Authenticated tests require a valid local session. Google sign-in may require manual verification.

## Playwright Agent

Automated test generation using Playwright Planner and Generator for Desktop and Mobile Web.

### Test Coverage

- Invalid Email Format
- Article Navigation
- Reaction Options

### Test Artifacts

- [Agent Prompt](specs/prompt.md)
- [Authentication Test Plan](specs/tc05.md)
- [Article Test Plan](specs/artikel.md)
- [Generated Tests](tests/agent)

### Run Agent Tests

```bash
npm run test:agent
```

## GraphQL API Testing

API testing using [GraphQLZero](https://graphqlzero.almansi.me/api), covering positive and negative scenarios, response validation, and mutation.

```bash
npm run test:api
```

## Test Reports

### Web Automation

```bash
npm run report
```

### GraphQL API

```bash
npm run report:api
```

## Testing Strategy

- Page Object Model and reusable fixtures.
- Separate browser contexts for test isolation.
- Desktop Chromium and Pixel 5 mobile emulation.
- Sequential execution with one worker and no automatic retries.
- Test timeout of 30 seconds, navigation timeout of 20 seconds, and assertion timeout of 10 seconds.
- Draft cleanup and form cancellation.
- Failure analysis using screenshots, traces, and test reports.
- GitHub Actions with manual execution.

Testing is conducted against the production website without submitting comments, reactions, reports, or shared content. Security restrictions must be respected.