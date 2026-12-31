/**
 * Draw a photo of a plant in a pot, so that nothing comes from the network.
 * @param width - Of the photo, in pixels.
 * @param height - The same.
 * @param hue - The color of the light behind the plant, in degrees.
 * @returns The address of the photo.
 */
export function drawPhoto(width: number, height: number, hue: number) {
  const leaves = [-70, 70, -42, 42, -16, 16].map(turn => `
    <ellipse cy="-62" rx="17" ry="46" fill="hsl(${110 + turn / 5} 45% 40%)" transform="rotate(${turn})"/>
  `)
  const image = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <defs>
        <linearGradient id="light" x2="1" y2="1">
          <stop stop-color="hsl(${hue} 70% 85%)"/>
          <stop offset="1" stop-color="hsl(${hue} 45% 55%)"/>
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#light)"/>
      <svg viewBox="-130 -130 260 260">
        ${leaves.join('')}
        <path d="M-46 0h92l-12 84h-68z" fill="hsl(18 55% 48%)"/>
        <path d="M-52-8h104v22h-104z" fill="hsl(18 55% 55%)"/>
      </svg>
    </svg>
  `

  return `data:image/svg+xml,${encodeURIComponent(image)}`
}

/** Of several formats, as a phone and a camera take them */
export const PHOTOS = [
  {
    src: drawPhoto(1200, 900, 190),
    alt: 'Basil on the windowsill'
  },
  {
    src: drawPhoto(900, 1200, 45),
    alt: 'Mint in the evening sun'
  },
  {
    src: drawPhoto(1000, 1000, 320),
    alt: 'Thyme after a week'
  },
  {
    src: drawPhoto(1600, 700, 100),
    alt: 'Sage in the garden'
  },
  {
    src: drawPhoto(1200, 900, 260),
    alt: 'Dill at night'
  }
]
