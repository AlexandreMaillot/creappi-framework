# Sound

How the edit gets its music and effects, with which tool and which rights.

## Which source for which sound

| Sound | First choice | Then |
| --- | --- | --- |
| Real gesture or object: door, plate, clap, step, ball | Earshot | a CC0 recording from Openverse |
| Place: street, gym, café, rain | a CC0 recording from Openverse | Earshot |
| Interface: tap, tick, message | sounds bundled with Real SFX | Earshot |
| Comic, tonal or brand sound: boing, blink, final note | composed for the video | |
| Music | composed for the video | |

Keep the composed music when real effects are added: only the effects that imitate a real thing are replaced. Every sound in the shot list gets one source, noted in the table below.

## Tools

| Tool | Does | Get it |
| --- | --- | --- |
| [Earshot](https://github.com/leonxlnx/earshot) | makes a sound from an English sentence, without key or network | from its GitHub repository, version 1.0.0, into a virtual environment |
| [Real SFX](https://github.com/clipwing/skills) | places recorded files on their image, then measures sync and balance | copy of its `real-sfx` skill; needs Python and `ffmpeg` |
| [Openverse](https://api.openverse.org/v1/) | searches free recordings, without key | web address, 20 searches a minute and 200 a day |

- Never install `earshot` by that name from PyPI: it is another project.
- A tool that is absent, blocked or refused: compose the sound, and say it in the reply. Never stop the video for it.
- Install nothing inside the user's repository.

### Earshot

```bash
earshot sounds --search door
earshot make "a wooden door shuts hard" -o porte.wav
```

Read the line that names the sound it chose. When it answers that it only has something close, or names another object, refuse the file: rephrase once, then take the next source.

### Openverse

```bash
curl -s "https://api.openverse.org/v1/audio/?q=door+slam&license=cc0&page_size=10"
```

Open the page in `foreign_landing_url` and read the licence there: Openverse copies it without checking it.

The free quota is counted per network address: a shared cloud machine often finds it already spent and gets "Request was throttled". Take the next source then. A personal key raises the quota but needs the user's email: let them decide, never register for them.

### Real SFX

Put the chosen files in one folder, write one cue per `reperes` of `plans.json`, then mix over the music alone.

```json
{
  "video": "montage.mp4", "keep_audio": "auto", "base_audio": ["musique.wav"],
  "cues": [{ "t": 2.62, "label": "assiette", "file": "sons/assiette.wav", "role": "foley", "gain_db": 3 }]
}
```

```bash
python3 scripts/mix.py cues.json --out mix.mp4 --duck --no-match-layer
python3 scripts/verify.py mix_resolved_cues.json mix_sfx_track.wav
python3 scripts/critique.py mix_resolved_cues.json mix_sfx_track.wav
```

- `"keep_audio": "no"` also drops `base_audio`: keep `"auto"`.
- `role` is one of `hit`, `whoosh`, `riser`, `pop`, `click`, `foley`, `chime`, `ambience`.
- Export from a WAV track, not from the `.mp4` that it writes: a second compression raises the peaks.

## Peaks

A real impact is sharper than a composed one and rises again in the final compression. Limit the mix to about -6 dB before the export:

```bash
ffmpeg -i mix.wav -af "alimiter=limit=0.5:level=false:attack=2:release=60:latency=true" mix-limite.wav
```

## Rights

| Licence | Use |
| --- | --- |
| Composed, Earshot render, CC0 or public domain | yes |
| CC BY | only when the caption can carry the credit; give the exact line |
| CC BY-SA, NC, ND, Sampling+, unknown | no |

A recognisable song, voice, jingle or film sound is refused whatever its licence says.

Write `montage/son/sources.md`, one line per file:

```markdown
| File | Second | Source | Author | Licence | Page |
| --- | --- | --- | --- | --- | --- |
```

A file without its line does not enter the mix.
