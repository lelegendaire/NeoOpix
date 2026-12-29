import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata = {
  title: "NeoOpix Studios",
  description: "NeoOpix Studios : productions originales, animation, films et univers créatifs.",
};

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..900&family=Manrope:wght@400;500;700&display=swap"
        />
      </head>
      <body>
        <Header />
        <div className="pt-20 min-h-screen">{children}</div>
        <Footer />
      </body>
    </html>
  );
}