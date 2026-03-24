import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FreeBookkeeper — Free Small Business Bookkeeping',
  description: 'Upload bank statements, auto-categorize transactions, generate Schedule C & E tax reports. Free. No signup. Your data stays in your browser.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
