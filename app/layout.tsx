import "./globals.css";
export const metadata = { title: "Growwell", description: "Grow any plant" };
export default function RootLayout({ children }) {
  return (
  <html lang="en">
    <body>{children}</body>
  </html>
  );
}
