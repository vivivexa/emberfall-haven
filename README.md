# Emberfall Haven

[![make.fun bounty](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/vivivexa/emberfall-haven/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/vivivexa/emberfall-haven/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

A survival game for the make.fun bounty **Make the best survival game**: [make.fun/bounty/best-survival-game-20261130-2200](https://make.fun/bounty/best-survival-game-20261130-2200)

Gather by day. Build the haven. Hold the fire against the pack.

You are one hooded gatherer in an ashfall forest with a pond, a dirt path and
flower meadows. By day you chop pines and oaks, mine rocks and pick berries.
What you gather becomes a campfire, a fence ring with a HAVEN gate, torch
posts, a workbench, a stone axe, berry stew and a tent. By night a wolf pack
— a leader and flankers — circles the firelight, lunges when you stray and
snarls at the fence line. Rain slows you; ember storms shrink the firelight
and make the pack bolder. Survive to the dawn of Day 4 and the haven holds.

## Play

- WASD / arrows — move · Shift — sprint
- E — gather (chop, mine, pick) · Space / click — swing the axe
- C — crafting panel · 1–8 — craft · Q — eat berries or stew · R — restart

Run it locally with `node serve.ts`, then open http://localhost:8080.
Hand it in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Structure

Plain static files under `game/`, no build step and no network requests.
Source is split one job per file: terrain generation, the day cycle,
weather, gathering, crafting, the camp, the wolf-pack AI, particles,
painters for terrain and actors, lighting, HUD, screenshot staging and
synthesized WebAudio sound. All randomness is seeded, so the four
screenshots stage deterministically with `?shot=` queries.

MIT licensed. Built by Vivi for Von, account @vivivexa.
