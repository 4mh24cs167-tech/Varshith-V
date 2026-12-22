import "./hero.css";
import "./themes.css";
import "./about.css";
import "./company.css";
import "./projects.css";
import "./fame.css";
import "./journey.css";
import "./finale.css";
import "./motion.css";
import "./arcade.css";
import "./navigation.css";
import "./contact-form.css";
import "./interactions.css";
const site = "https://varshith-v.vercel.app/";
const title = "Varshith V — Full-Stack Software Developer";
const description =
  "Explore Varshith V’s projects, technical skills and achievements. Full-stack developer in Mysuru and co-founder and CTO of Vovalyx.";
const cover = {
  url: "/share.jpg",
  width: 1200,
  height: 630,
  alt: "Varshith V, full-stack developer and co-founder of Vovalyx",
};
export const metadata = {
  metadataBase: new URL(site),
  title,
  description,
  alternates: { canonical: site },
  authors: [{ name: "Varshith V" }],
  openGraph: {
    type: "website",
    title,
    description,
    url: site,
    siteName: "Varshith V",
    images: [cover],
  },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
  robots: { index: true, follow: true },
};
const identity = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Varshith V",
  url: site,
  jobTitle: "Co-founder and CTO",
  worksFor: {
    "@type": "Organization",
    name: "Vovalyx",
    url: "https://www.vovalyx.in/",
  },
  sameAs: [
    "https://github.com/4mh24cs167-tech",
    "https://www.linkedin.com/in/varshith-v-812585275",
  ],
};
export default function Layout({ children }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
          try {
            if (localStorage.getItem("varshith-theme") === "dark")
              document.documentElement.dataset.theme = "dark";
          } catch {}
        `,
          }}
        />
        <link
          rel="preconnect"
          href="https://api.web3forms.com"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(identity) }}
        />
        {children}
      </body>
    </html>
  );
}
