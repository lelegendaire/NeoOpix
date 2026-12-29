import Link from "next/link";

const LIENS = [
  ["/mentions-legales", "Mentions légales et confidentialité"],
  ["/presse", "Presse"],
  ["/parrainage", "Parrainage"],
  ["/commandes", "Mes commandes"],
];

// Remplace les « # » par tes vraies adresses
const SOCIAUX = [
  {
    nom: "YouTube",
    url: "#",
    icone: <path fill="currentColor" d="M23 7.5a3 3 0 0 0-2.1-2.1C19 5 12 5 12 5s-7 0-8.9.4A3 3 0 0 0 1 7.5C.6 9.4.6 12 .6 12s0 2.6.4 4.5a3 3 0 0 0 2.1 2.1C5 19 12 19 12 19s7 0 8.9-.4a3 3 0 0 0 2.1-2.1c.4-1.9.4-4.5.4-4.5s0-2.6-.4-4.5zM10 15V9l5.2 3z" />,
  },
  {
    nom: "Instagram",
    url: "#",
    icone: (
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" />
      </g>
    ),
  },
  {
    nom: "X",
    url: "#",
    icone: <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M4 4l16 16M20 4L4 20" />,
  },
  {
    nom: "Discord",
    url: "#",
    icone: <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" d="M4 5h16v11H9l-5 4z" />,
  },
];

export default function Footer() {
  return (
    <footer className="text-center text-zinc-500 text-sm py-10 px-4">
      <p className="mb-4 flex flex-wrap justify-center gap-4">
        {LIENS.map(([href, label]) => (
          <Link key={href} href={href} className="underline hover:text-white">{label}</Link>
        ))}
      </p>
      <div className="flex justify-center gap-3 mb-4 text-zinc-300">
        {SOCIAUX.map(({ nom, url, icone }) => (
          <a key={nom} href={url} aria-label={nom} className="w-10 h-10 rounded-full border border-zinc-700 hover:border-white grid place-items-center">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">{icone}</svg>
          </a>
        ))}
      </div>
      <p>© {new Date().getFullYear()} NeoOpix Studios</p>
    </footer>
  );
}