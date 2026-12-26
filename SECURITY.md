# Security Policy

## Supported Versions
The live production Cloudflare Worker deployment (`https://space-journey-engine.spacelab-mcp.workers.dev/mcp`) and the latest tagged release on `main` (`v2.1.0`) receive active security maintenance.

## Zero-Secret & Privacy Guarantees
- This repository contains **zero hardcoded credentials, API keys, or user PII**.
- All public open-data pipelines follow Space Journey's **Asymmetric Open Commons** standard: no raw private user data, no authentication tokens, and no third-party raw stream URLs are exposed in public datasets.
- Continuous automated verification is monitored via **M8ven Trust Index** (`Code Verified`, `Sandbox Verified`, `Live Monitored`).

## Reporting a Vulnerability
If you discover a security vulnerability in the MCP server, workflow pipelines, or schemas, please email **spacelab.devteam@gmail.com** with a clear reproduction description. We acknowledge reports within 48 hours and prioritize verified fixes immediately.
