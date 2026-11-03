// Makes the web versions of the listing photos: public/stays/<slug>/NN@<w>.webp (480, 960, 1200 wide),
// from the originals in photos/airbnb/<slug>/NN.jpg. Black bands baked into some Airbnb photos are trimmed.
// Also rewrites src/content/photoSizes.ts. Run from the project folder: node scripts/make-photos.cjs
const fs = require('fs'), path = require('path'), sharp = require('sharp')
;(async () => {
  const sizes = {}
  for (const slug of fs.readdirSync('photos/airbnb')) {
    const out = path.join('public/stays', slug)
    fs.mkdirSync(out, { recursive: true })
    sizes[slug] = {}
    for (const file of fs.readdirSync(path.join('photos/airbnb', slug)).filter((f) => f.endsWith('.jpg')).sort()) {
      const n = file.slice(0, 2)
      const trimmed = await sharp(path.join('photos/airbnb', slug, file)).rotate().trim({ background: '#000000', threshold: 28 }).toBuffer({ resolveWithObject: true })
      const { width, height } = trimmed.info
      for (const w of [480, 960, 1200]) await sharp(trimmed.data).resize({ width: Math.min(w, width) }).webp({ quality: 72 }).toFile(path.join(out, `${n}@${w}.webp`))
      sizes[slug][n] = [width, height]
    }
    console.log(slug, Object.keys(sizes[slug]).length)
  }
  fs.writeFileSync('src/content/photoSizes.ts', '// Natural size of each listing photo (made by scripts/make-photos.cjs)\nexport const photoSizes: Record<string, Record<string, [number, number]>> = ' + JSON.stringify(sizes) + '\n')
})()
