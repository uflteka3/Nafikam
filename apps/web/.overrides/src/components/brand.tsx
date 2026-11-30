import Link from "next/link";

export function Brand({ light = false }: { light?: boolean }) {
  return <Link href="/" className="brand" aria-label="Accueil Nafikam" data-light={light ? "true" : "false"}>
    <img src="/nafikam-logo.jpg" alt="Nafikam" width={72} height={48} style={{ display: "block", width: 72, height: 48, objectFit: "contain", background: "#fff", borderRadius: 6 }} />
  </Link>;
}

export default Brand;
