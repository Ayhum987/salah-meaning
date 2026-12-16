# Salah Meaning

A web app for Meta Ray-Ban Display glasses. It shows the English meaning of each part of salah while you pray.

## How it works

- **Head motion** moves it between standing, ruku, sujood and sitting on its own.
- **Your voice** moves the highlight to the next line each time you pause after an ayah.
- **When you pray quietly**, the highlight moves on by itself at a steady pace (change it in "Pace when quiet").
- Sound is only measured for loudness. Nothing is recorded, saved or sent.

## Neural Band controls while praying

- Swipe right or down: next line
- Swipe left or up: previous line
- Pinch: jump to the next step of the prayer (use it if a movement was missed)
- Back: stop and return to setup

## Files

- index.html, styles.css, app.js: the app
- content.js: all the English meanings (edit this file to change any wording)

## Tuning

Add these to the end of the web address if the movements are not picked up well:

- `?debug=1` shows the head tilt and voice level at the bottom
- `?down=45&up=30` changes how far you must tilt to count as bowing (default 48) or coming up (default 32)

## Requirements

- Glasses software v131 or later for the mic
- Verified Developer Mode turned on in the Meta AI app
- The app must be hosted at a public https address
