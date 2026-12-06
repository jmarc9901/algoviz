# Security Policy

## Supported versions

AlgoViz is a static client-side application. The `main` branch and the latest GitHub Pages deployment are supported.

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

Use GitHub's private vulnerability reporting:

1. Go to the **Security** tab of the repository.
2. Click **Report a vulnerability**.
3. Include a description, reproduction steps and the affected browser/version.

You can expect an initial response within a few days.

## Scope

Relevant issues include, but are not limited to:

- Cross-site scripting through user-controlled input.
- Unsafe DOM insertion in the benchmark or visualization renderer.
- Supply-chain risks in development dependencies.
- GitHub Actions workflow permission issues.

AlgoViz has no backend, no user accounts and no runtime dependencies. It does not collect or transmit data.
