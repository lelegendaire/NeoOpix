"use client";

import { useEffect, useState } from "react";

export default function Intro() {
  const [etape, setEtape] = useState("visible");

  useEffect(() => {
    const delai = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 350 : 1750;
    const sortie = setTimeout(() => setEtape("sortie"), delai);
    const fin = setTimeout(() => setEtape("finie"), delai + 850);
    return () => {
      clearTimeout(sortie);
      clearTimeout(fin);
    };
  }, []);

  if (etape === "finie") return null;

  return (
    <div className={`brand-intro ${etape === "sortie" ? "is-leaving" : ""}`} aria-label="NeoOpix Studios">
      <img src="/img/img-1.jpg" alt="NeoOpix Studios" />
    </div>
  );
}