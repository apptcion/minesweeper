import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Minesweeper",
  description: "Extended Minesweeper Game",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
