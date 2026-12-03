# Neev Collection: website

**Your Style, Our Passion.** Kurtis • Co-ords • Ethnic Wear • Custom Stitching from ₹700
Shop No. 5, First Floor, Aaravi 156, Nr. Safal Parisar-1, South Bopal, Ahmedabad 380057 · +91 88667 88116

Live site: https://pawanshah995.github.io/neevcollection/

## Pages
- `index.html`: home (3D silk hero, Try the Look, Pick a Style, 3D kurti rail, Feel the drape, reels, stories, 3D weave designer, reviews, visit)
- `collection.html`: filterable collection + 3D rack
- `stitching.html`: custom stitching services, process, outfit designer
- `about.html`: story, values, Instagram grid
- `contact.html`: WhatsApp contact form, map, FAQ

## Editing content
Everything you might change (phone, address, timings, looks, categories, Instagram posts, reviews) is in **`js/data.js`**.
Photos are in `assets/img/looks` (outfits) and `assets/img/posts` (Instagram posts).

The "bag" and contact form send enquiries to WhatsApp, so no server is needed. 3D uses Three.js from a CDN.

## Run locally
```
python -m http.server 5500
```
then open http://localhost:5500
