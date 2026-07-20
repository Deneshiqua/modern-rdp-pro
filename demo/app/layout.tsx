import type { Metadata } from 'next';
import 'modern-rdp-pro/theme.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Modern RDP Pro — Demo',
  description: 'Modern React DateTime Picker bileşen kütüphanesi canlı demosu',
};

// Boyama oncesi temayi uygula; light flash olmasin
const themeInitScript = `(function(){try{var k='mrdp-demo-theme';var p=localStorage.getItem(k)||'system';if(p!=='light'&&p!=='dark'&&p!=='system')p='system';var r=p==='system'?(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):p;document.documentElement.dataset.pageTheme=r;}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
