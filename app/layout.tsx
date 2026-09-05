import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'MyFive — Mis cinco favoritos',
  description:
    'Mi top 5 personal de videojuegos, reseñas y lo que estoy jugando ahora.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {import.meta.env.DEV && <div style={{position:'fixed',bottom:0,left:0,right:0,zIndex:100,background:'#c7ff26',color:'#070807',padding:'8px 16px',fontSize:14}}>DESARROLLO LOCAL · Perfil de prueba · <a href="/local-session?logout=1">Salir</a></div>}
        {children}
      </body>
    </html>
  );
}
