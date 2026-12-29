import Link from "next/link";
import Intro from "@/components/Intro";

const ANIMATION = [
  { image: "img-4", title: "Spider-Man : In The Series", subtitle: "Film d’animation · Disponible", tag: "À voir" },
  { image: "img-5", title: "Opportix et l’héritage de Flash", subtitle: "Film d’animation · Univers Fortnite", tag: "Animation" },
  { image: "img-3", title: "Deadpool & Spider-Man", subtitle: "Projet en développement", tag: "À venir" },
  { image: "img-6", title: "The Amazing Spider-Man 3", subtitle: "Projet en développement", tag: "À venir" },
];

const PRODUCTIONS = [
  { image: "img-8", title: "Spider-Man : Behind the Mask", subtitle: "Long-métrage live action · En développement", tag: "Production" },
  { image: "img-9", title: "Lupin", subtitle: "Projet de série live action · En développement", tag: "Production" },
];

const UNIVERS = [
  { href: "/animation", title: "NeoOpix Animation", text: "Films d’animation et univers Fortnite" },
  { href: "/production", title: "NeoOpix Production", text: "Films et séries live action" },
  { href: "/nelopix", title: "Nélopix", text: "Films, séries et bandes-annonces" },
  { href: "/communaute", title: "Communauté", text: "Discussions et échanges" },
];

const VIDEO_ID = "dozRu6TpiQ0";

function PosterGrid({ items, href }) {
  return (
    <div className="poster-grid">
      {items.map((p) => (
        <Link key={p.title} href={href} className="poster-card">
          <div className="poster-art">
            <img src={`/img/${p.image}.jpg`} alt={`Affiche ${p.title}`} loading="lazy" />
            <span className="poster-tag">{p.tag}</span>
          </div>
          <div className="poster-meta">
            <strong>{p.title}</strong>
            <span>{p.subtitle}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}

function Section({ eyebrow, title, link, children }) {
  return (
    <section className="px-4 md:px-8 mb-12">
      <div className="flex items-end justify-between gap-4 mb-4">
        <div>
          <p className="section-label">{eyebrow}</p>
          <h2 className="f text-2xl md:text-3xl font-bold mt-1">{title}</h2>
        </div>
        {link && (
          <Link href={link.href} className="text-sm text-zinc-400 hover:text-white">
            {link.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export default function Home() {
  return (
    <main>
      <Intro />

      <section className="studio-hero" style={{ "--hero-image": "url('/img/img-4.jpg')" }}>
        <div className="studio-hero-content">
          <p className="studio-kicker">Studio indépendant · Films · Animation · Création</p>
          <h1>
            Des histoires.
            <br />
            Des univers.
          </h1>
          <p>
            Découvrez les créations de NeoOpix Studios : productions originales, animation et projets en
            développement.
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link className="bt m" href="/animation">Découvrir nos créations</Link>
            <Link className="bt" href="/production">Nos productions</Link>
          </div>
        </div>
      </section>

      <Section eyebrow="NeoOpix Animation" title="À découvrir" link={{ href: "/animation", label: "Tout voir →" }}>
        <PosterGrid items={ANIMATION} href="/animation" />
      </Section>

      <Section
        eyebrow="NeoOpix Production"
        title="Nos prochaines productions"
        link={{ href: "/production", label: "En savoir plus →" }}
      >
        <PosterGrid items={PRODUCTIONS} href="/production" />
      </Section>

      <Section eyebrow="Disponible sur le site" title="Le film à voir">
        <div className="grid md:grid-cols-[1.2fr_.8fr] gap-5 items-center">
          <div className="video-frame">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?rel=0&modestbranding=1`}
              title="Spider-Man : In The Series"
              loading="lazy"
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          <div>
            <p className="section-label">NeoOpix Animation</p>
            <h3 className="f text-3xl font-bold mt-2">Spider-Man : In The Series</h3>
            <p className="text-zinc-400 mt-3">Retrouvez le projet en vidéo directement depuis le site.</p>
            <Link className="bt m mt-5" href="/animation">Voir le projet</Link>
          </div>
        </div>
      </Section>

      <Section eyebrow="Les univers NeoOpix" title="Explorer le studio">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {UNIVERS.map((u) => (
            <Link key={u.href} href={u.href} className="pn">
              <b>{u.title}</b>
              <p className="text-sm text-zinc-400 mt-1">{u.text}</p>
            </Link>
          ))}
        </div>
      </Section>
    </main>
  );
}