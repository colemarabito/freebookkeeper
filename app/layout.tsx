import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OpenBookkeeper — Open Source QuickBooks Alternative',
  description: 'Upload bank statements (PDF, CSV, OFX), auto-categorize transactions, generate Schedule C & E tax reports. Free. Open source. No signup.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
