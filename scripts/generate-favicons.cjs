const fs = require('node:fs/promises')
const sharp = require('sharp')

async function main() {
  const logo = await fs.readFile('public/brand/texas-tooth-blue.svg', 'utf8')
  const square = logo
    .replace('viewBox="-20 -20 1200 1170"', 'viewBox="-20 -35 1200 1200"')
    .replace('width="40" height="40"', 'width="96" height="96"')
  await fs.writeFile('app/icon.svg', square)
  await fs.writeFile('app/favicon.svg', square)
  const input = Buffer.from(square)
  await sharp(input).resize(96, 96).png().toFile('public/favicon-96.png')
  await sharp(input).resize(180, 180).png().toFile('app/apple-icon.png')

  // ICO directory entries point to PNG images for each supported size.
  const sizes = [16, 32, 48, 96, 256]
  const images = await Promise.all(sizes.map(size => sharp(input).resize(size, size).png().toBuffer()))
  const header = Buffer.alloc(6 + 16 * sizes.length)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(sizes.length, 4)
  let offset = header.length
  sizes.forEach((size, index) => {
    const entry = 6 + index * 16
    header[entry] = size === 256 ? 0 : size
    header[entry + 1] = size === 256 ? 0 : size
    header.writeUInt16LE(1, entry + 4)
    header.writeUInt16LE(32, entry + 6)
    header.writeUInt32LE(images[index].length, entry + 8)
    header.writeUInt32LE(offset, entry + 12)
    offset += images[index].length
  })
  await fs.writeFile('app/favicon.ico', Buffer.concat([header, ...images]))
}

main().catch(error => { console.error(error); process.exitCode = 1 })
