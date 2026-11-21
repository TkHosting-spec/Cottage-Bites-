# Millionaire Habits OS — Motion Studio

Remotion (React) production system for the Millionaire Habits OS video series.

## Projects
| ID | Product | Title | Composition |
|----|---------|-------|-------------|
| 01 | Millionaire Mindset | The Hours Problem (70s, 9:16) | `HoursProblem` |

## Render
```bash
npm install
python3 tools/sound_hours.py src/hours/timeline.json public/audio/hours-problem.wav   # score + SFX
npx remotion render HoursProblem out/the-hours-problem.mp4
```
`src/hours/timeline.json` is the single source of timing for both visuals and audio.
Fonts (Prata, Raleway) are bundled locally from @fontsource; grain tiles via `tools/grain.py`.
