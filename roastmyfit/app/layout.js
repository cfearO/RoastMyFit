import './globals.css'

export const metadata = {
  title: 'RoastMyFit — AI Fashion Roasts',
  description: 'Upload your outfit and get roasted (or hyped) by AI',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
