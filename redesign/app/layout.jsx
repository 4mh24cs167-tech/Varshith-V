import "./hero.css";
import "./themes.css";
import "./about.css";
import "./company.css";
import "./projects.css";
import "./fame.css";
import "./journey.css";
import "./finale.css";
export const metadata = {
  title: "Varshith V — Full-Stack Software Developer",
  description: "Portfolio of Varshith V, full-stack software developer.",
};
export default function Layout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{__html: `
          try {
            if (localStorage.getItem("varshith-theme") === "light")
              document.documentElement.dataset.theme = "light";
          } catch {}
        `}} />
      </head>
      <body>{children}</body>
    </html>
  );
}
