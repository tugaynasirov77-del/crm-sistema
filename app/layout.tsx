import './globals.css';

export const metadata = { title: 'Mini CRM' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <nav className="nav">
          <a href="/">Дашборд</a>
          <a href="/salons">Салоны</a>
          <a href="/dialer">Обзвон</a>
          <a href="/calls">История</a>
          <a href="/ai">AI-поиск</a>
        </nav>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
