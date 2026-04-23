import './globals.css';

export const metadata = {
  title: 'Instant Flower — Flowers in 60 seconds',
  description: 'Order beautiful flowers from nearby florists and get them delivered fast.',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
  themeColor: '#f43f5e',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body>
        <div className="mobile-shell">
          {children}
        </div>
      </body>
    </html>
  );
}
