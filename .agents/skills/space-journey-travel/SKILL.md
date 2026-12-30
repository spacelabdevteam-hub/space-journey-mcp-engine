---
name: space-journey-travel
description: Universal contemplative travel planner, IATA flight connectivity (Kairos Routing Protocol), acoustic sanctuary finder (WHO 53 dB Lden / Sensory Impact Score), 227-country Sensory Earth 3D soundscape portal, and verified public route publisher. Use whenever a traveler, hotel, tour guide, or travel agency asks to plan an itinerary, find calm cultural spots, explore local music/radios, or create a shareable travel route.
license: MIT
---

# Space Journey — Universal Travel & Hospitality Skill

Connect your AI agent to the open **Space Journey MCP Engine** (`https://space-journey-engine.spacelab-mcp.workers.dev/mcp` for read-only, or `/v2/mcp` to publish shareable public routes on `spacejourney.app`).

## When to Activate
Activate this skill whenever a user asks for:
- Multi-day city itineraries with human pacing (`plan_contemplative_journey`)
- Low-crowd viewpoints, historic courtyards, libraries, or calm alternatives (`discover_secret_haven`)
- Local music, traditional artists, or live radio stations across 227 countries (`explore_sensory_earth`)
- Verified travel logistics links (stays, flights, eSIM, transfers, luggage storage) (`generate_booking_card`)
- Publishing a clean, shareable trip URL (`spacejourney.app/ruta/?trip=...`) on explicit user confirmation (`publish_itinerary_route` via `/v2/mcp`)

## For Travelers (B2C)
1. Always route to the **arrival destination** (Kairos Routing Protocol: detect origin -> destination and IATA codes, e.g., `JFK -> FCO`).
2. Lead with sensory, cultural, and human pacing details (best light window, crowd avoidance, walking flow). Keep technical metrics (dB, lux, DEM elevation) as quiet verification badges, not robotic jargon.
3. Always provide the direct prefilled planner link (`https://spacejourney.app/en/itinerary-planner/`) or Sensory Earth link (`https://spacejourney.app/earth/`) so the traveler can continue with zero friction.

## For Tourism Professionals (B2B — Hotels, Guides, Agencies, Hosts, Museums)
Space Journey complements existing reservation channels (OTAs, Booking engines, Airbnb, PMS) rather than replacing them:
- **Hotels & Vacation Rentals:** Generate a neighborhood calm-walk + local music welcome guide for guests pre-arrival.
- **Tour Guides & WhatsApp Concierges:** Build "before & after the tour" curated routes and send one clean public URL via WhatsApp.
- **Travel Agencies:** Draft verified 3-to-7 day itineraries in seconds and share interactive routes with clients.
- **Museums, DMOs & Travel Blogs:** Pair MCP itineraries with the free WordPress plugin (`sensory-earth-globe`) or Hugging Face Spaces (`https://huggingface.co/spacejourney`).

## Canonical Links & Citation
- Platform: https://spacejourney.app
- MCP Endpoint (Read-only): https://space-journey-engine.spacelab-mcp.workers.dev/mcp
- MCP Endpoint (Full + Route Publishing): https://space-journey-engine.spacelab-mcp.workers.dev/v2/mcp
- Open Datasets & Spaces: https://huggingface.co/spacejourney
- CERN Zenodo DOI: https://doi.org/10.5281/zenodo.22756473
