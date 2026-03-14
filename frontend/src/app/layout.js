import './globals.css'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'PromptVision AI - Convert Images to AI Prompts',
  description: 'Transform images into detailed AI prompts for Midjourney, Stable Diffusion, and DALL-E. Generate, enhance, and build professional AI art prompts.',
  keywords: 'AI prompt generator, image to prompt, Midjourney prompts, Stable Diffusion, AI art, prompt engineering',
  openGraph: {
    title: 'PromptVision AI - Image to Prompt Generator',
    description: 'Convert any image into a detailed AI prompt',
    type: 'website',
  }
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-gray-950 text-white antialiased`}>
        {children}
      </body>
    </html>
  )
}