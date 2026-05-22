import './globals.css';
import TgInit from './tg-init';

export const metadata = { title: 'CRM' };
export const viewport = { width: 'device-width', initialScale: 1, maximumScale: 1, userScalable: false };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <script src="https://telegram.org/js/telegram-web-app.js" async></script>
      </head>
      <body>
        <TgInit />
        <div className="app">{children}</div>
        <nav className="tabbar">
          <a href="/">Клиенты</a>
          <a href="/new">＋ Добавить</a>
          <a href="/me">Профиль</a>
        </nav>
      </body>
    </html>
  );
}
