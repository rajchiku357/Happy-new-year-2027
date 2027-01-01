# Winter wishes · 2027

A responsive, personalised New Year greeting website. Visitors enter their name, optionally choose their own audio track, explore wishes, open a surprise note, select portraits, and share the greeting.

## Deploy on Vercel

This is a static website. Set the framework preset to **Other**, leave the build command empty, and use the repository root as the output directory. The included `vercel.json` configures clean URLs.

## Local preview

Open `index.html` in a browser, or run a static server from this folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Music

Visitors can select an audio file from their own device. The selected track stays local to that browser session and is not uploaded to the website. Use only music you own or are licensed to use when sharing audio files publicly.
