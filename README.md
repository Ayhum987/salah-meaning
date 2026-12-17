# Salah Meaning

A web app for Meta Ray-Ban Display glasses. It shows the English meaning of each part of salah while you pray.

## How it works

- **Head motion** moves it between standing, ruku, sujood and sitting on its own.
- **Live follow along** sends each thing you say to OpenAI (through a small Cloudflare helper) to read the words. The app then finds the ayah or dhikr and shows its English as you go, for any surah. Personal duas get translated too.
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

## Live follow along setup

- `worker/worker.js` is the small Cloudflare helper. It keeps the OpenAI key secret (saved in Cloudflare as `OPENAI_API_KEY`) and only answers requests from the app's own web address.
- `config.js` holds the helper's web address.

## Sources

- Arabic Quran text: Tanzil Quran Text (Simple), via the public domain fawazahmed0/quran-api collection. Used only to recognize what you recite.
- English Quran meanings: Marmaduke Pickthall, The Meaning of the Glorious Koran (1930). Al Fatiha and the short surahs in content.js use plain English written for this app.
