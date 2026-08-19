HERO CAMPAIGN SLOT
==================

Drop your Higgsfield exports here with these exact filenames:

  hero.mp4                 desktop campaign film, 1920x1080, 8-15s, silent loop
  hero-poster.jpg          desktop still, 1920x1080  (replaces hero-poster.svg)
  hero-poster-mobile.jpg   mobile still,  900x1400   (replaces hero-poster-mobile.svg)

Then in app/(public)/page.tsx, update the <Hero /> props:

  posterSrc="/media/hero/hero-poster.jpg"
  mobilePosterSrc="/media/hero/hero-poster-mobile.jpg"
  videoSrc="/media/hero/hero.mp4"

Keep hero.mp4 under about 6 MB. Most of your traffic arrives from Instagram
on mobile data; the video only loads on desktop and only when the visitor
has not asked for reduced motion, but the file size still matters.

Encode with:
  ffmpeg -i input.mov -vf scale=1920:-2 -c:v libx264 -crf 26 -preset slow \
         -an -movflags +faststart hero.mp4

The -an strips audio (the hero is muted anyway) and +faststart lets playback
begin before the file finishes downloading.
