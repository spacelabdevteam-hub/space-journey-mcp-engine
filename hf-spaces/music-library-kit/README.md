---
title: Sensory Earth Music Bridge
emoji: 🌿
colorFrom: green
colorTo: green
sdk: static
app_file: index.html
license: mit
language:
  - en
  - es
  - pt
tags:
  - music
  - data-portability
  - privacy
  - javascript
  - web-worker
  - cultural-heritage
  - world-music
datasets:
  - spacejourney/sensory-earth-local-artists
  - spacejourney/sensory-earth-radios
---

# Sensory Earth Music Bridge — Open Source Kit

Prepare music-library metadata in your browser, then choose whether to bring it to [Space Journey — Sensory Earth](https://spacejourney.app/earth/).

**[Source, tests and verification](https://github.com/spacelabdevteam-hub/music-library-kit)** · **[Sensory Earth](https://spacejourney.app/earth/)** · **[Local Artists Dataset](https://huggingface.co/datasets/spacejourney/sensory-earth-local-artists)** · **[World Radios Dataset](https://huggingface.co/datasets/spacejourney/sensory-earth-radios)**

This static demo normalizes supported CSV/JSON files, reports duplicate and incomplete records, and exports title, artist and optional album. File preparation happens in a local browser worker. No account, file upload, analytics or provider API is used by the preparer. Hugging Face serves the application and may retain ordinary hosting access logs.

Use **Try fictional sample data** to test preparation without a personal file. Example tracks are invented; they are not intended to match playable recordings.

To continue in Earth, download a batch of up to 50 tracks. Open the music-source panel in Earth, select Spotify and **Upload JSON / Exportify CSV**, then choose that file. This is a manual handoff. After you upload a batch in Earth, its servers and external providers process those references. Playback, successful import and artist-country associations are not guaranteed.

## Scope and provenance

Version 0.1.2, MIT. The [GitHub verification record](https://github.com/spacelabdevteam-hub/music-library-kit/blob/main/VERIFICATION.md) documents the original 12 automated tests and the 13-test link-fix follow-up, local browser checks and a format check against the existing local Earth parser. It does not certify every live provider flow. This Space hosts the preparer only; private resolution code, account integrations and catalogs are not included.

The utility is separate from Space Journey's spatial-routing and Sensory Impact Score research. The existing [SIS research archive](https://doi.org/10.5281/zenodo.22756473), by Daniel Adolfo Duque Romero / Space Journey, is related background, not a DOI or scientific validation of this music utility.

Implementation, documentation and tests were developed with substantial OpenAI Codex / GPT-6 assistance. This publication makes no grant-funding or eligibility claim. Please report problems with synthetic records through [GitHub issues](https://github.com/spacelabdevteam-hub/music-library-kit/issues); do not attach private libraries or credentials.

## Español

Prepara referencias musicales CSV/JSON localmente, revisa duplicados y descarga lotes para [Sensory Earth](https://spacejourney.app/earth/). El preparador no sube tu archivo. La carga posterior en Earth es manual y permite procesamiento por sus servidores y proveedores. No se publica el resolver privado ni se garantiza reproducción. Código MIT y desarrollo con asistencia sustancial de OpenAI Codex / GPT-6.

## Português

Prepare referências musicais CSV/JSON localmente, revise duplicatas e baixe lotes para o [Sensory Earth](https://spacejourney.app/earth/). O preparador não envia seu arquivo. O envio posterior ao Earth é manual e permite processamento por seus servidores e provedores. O resolvedor privado não está incluído e a reprodução não é garantida. Código MIT, desenvolvido com assistência sustancial do OpenAI Codex / GPT-6.

## Release article

[Read the release article: architecture, privacy boundaries and Sensory Earth workflow](https://huggingface.co/blog/spacejourney/sensory-earth-music-bridge-open-source-kit).
