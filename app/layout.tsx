import './globals.css';
import React from 'react';

export const metadata = {
  title: 'Avo HR Knowledge Assistant',
  description: 'Dark mode RAG assistant for Avo Consulting HR queries'
};

export default function RootLayout({children}:{children: React.ReactNode}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-neutral-950 text-neutral-200 min-h-screen font-sans">
        <header className="border-b border-neutral-800 p-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold tracking-wide">Avo HR Assistant</h1>
          <div className="text-xs text-neutral-500">v0.1</div>
        </header>
        <main className="max-w-3xl mx-auto p-6 space-y-6">
          {children}
        </main>
        <footer className="text-center text-xs py-6 text-neutral-600">© {new Date().getFullYear()} Avo Consulting</footer>
      </body>
    </html>
  );
}
