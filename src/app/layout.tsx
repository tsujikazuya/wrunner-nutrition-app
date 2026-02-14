import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ランナーの栄養：鉄分とエネルギー',
  description: '堺市の女性長距離ランナーのための献立提案アプリ',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
