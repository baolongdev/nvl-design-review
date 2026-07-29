import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

const inter = Inter({
   variable: '--font-inter',
   subsets: ['latin', 'vietnamese'],
});

const jetbrainsMono = JetBrains_Mono({
   variable: '--font-jetbrains-mono',
   subsets: ['latin'],
});

export const metadata: Metadata = {
   title: {
      template: '%s | NVL Design Review',
      default: 'NVL Design Review — Thẩm định thiết kế theo CHTK',
   },
   description:
      'Công cụ AI thẩm định hồ sơ thiết kế nhà ở thấp tầng theo bộ tiêu chuẩn CHTK nội bộ Novaland. Trích xuất kích thước và vật liệu từ bản vẽ PDF, đối chiếu tự động với ngưỡng CHTK, giữ người thẩm định trong vòng lặp quyết định.',
   keywords: ['Novaland', 'CHTK', 'thẩm định thiết kế', 'AI', 'bản vẽ', 'DMD', 'TVTK'],
};

import { ThemeProvider } from '@/components/layout/theme-provider';

export default function RootLayout({
   children,
}: Readonly<{
   children: React.ReactNode;
}>) {
   return (
      <html lang="vi" suppressHydrationWarning>
         <head>
            <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
         </head>
         <body className={`${inter.variable} ${jetbrainsMono.variable} antialiased bg-background`}>
            <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
               {children}
               <Toaster />
            </ThemeProvider>
         </body>
      </html>
   );
}
