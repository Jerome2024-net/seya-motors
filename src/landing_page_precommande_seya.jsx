import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Shield, Clock, Mail, Phone, MapPin, ChevronRight, Leaf, Lock } from "lucide-react";

// --- Assets ---
const IMAGES = {
  hero: "https://res.cloudinary.com/dn8ed1doa/image/upload/ChatGPT_Image_Aug_23_2025_09_27_08_PM_h4kzp6",
  interior: "https://res.cloudinary.com/dn8ed1doa/image/upload/ChatGPT_Image_Aug_23_2025_09_52_43_PM_mnkr83",
  charge: "https://res.cloudinary.com/dn8ed1doa/image/upload/ChatGPT_Image_Aug_23_2025_09_52_23_PM_rguzi0",
  rear: "https://res.cloudinary.com/dn8ed1doa/image/upload/ChatGPT_Image_Aug_23_2025_09_51_54_PM_uyclel",
  detail1: "https://res.cloudinary.com/dn8ed1doa/image/upload/ChatGPT_Image_Aug_23_2025_09_53_01_PM_qupn5u",
  detail2: "https://res.cloudinary.com/dn8ed1doa/image/upload/ChatGPT_Image_Aug_23_2025_09_53_19_PM_miuz2i",
  special: "https://res.cloudinary.com/dn8ed1doa/image/upload/ChatGPT_Image_11_oct._2025_19_18_25_voogir",
};

// --- Specs (affichage) ---
const SPECS = {
  rangeWLTP: "600 km",
  chargeDC: "25 min",
  accel0100: "3,8 s",
  powerKW: 320,
  torqueNm: 700,
  batteryKWh: 95,
};

// --- Paiement (Stripe Checkout hébergé) ---
const AMOUNT_STANDARD = 1000; // € TTC
const AMOUNT_FIRST_EDITION = 2500; // € TTC
const CHECKOUT_ENDPOINT = "/api/checkout"; // backend doit renvoyer { checkoutUrl }

// --- UI helpers ---
const Section = ({ id, className = "", children }) => (
  <section id={id} className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</section>
);

const Badge = ({ icon: Icon, children }) => (
  <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-sm font-medium text-gray-900 shadow-sm ring-1 ring-gray-200 backdrop-blur">
    <Icon className="h-4 w-4" /> {children}
  </div>
);

const Input = (props) => (
  <input
    {...props}
    className={`w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10 ${props.className ?? ""}`}
  />
);
const Select = ({ children, ...props }) => (
  <select {...props} className="w-full appearance-none rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10">{children}</select>
);
const Textarea = (props) => (
  <textarea {...props} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10" />
);

export default function SeyaPreorderLanding() {
  // Router par hash pour compat sandbox (pas de pushState)
  const [route, setRoute] = useState(typeof window !== "undefined" ? window.location.hash || "#" : "#");
  const [notice, setNotice] = useState("");

  // États paiement / formulaire
  const [offer, setOffer] = useState("standard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    const onHash = () => {
      const h = window.location.hash || "#";
      setRoute(h);
      const m = h.match(/#\/paiement\??(.*)$/);
      if (m) {
        const qp = new URLSearchParams(m[1] || "");
        const status = qp.get("status");
        setNotice(status === "success" ? "✅ Paiement confirmé. Merci !" : status === "cancel" ? "⏹️ Paiement annulé." : "");
      } else setNotice("");
    };
    window.addEventListener("hashchange", onHash);
    if (typeof window !== "undefined") onHash();
    return () => {
      mountedRef.current = false;
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  const navigate = (hash) => {
    if (typeof window === "undefined") return;
    window.location.hash = hash;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Clic : créer une Session Stripe Checkout et rediriger vers stripe.com
  const handleCheckout = async (formEl /*: HTMLFormElement */) => {
    setError("");
    setLoading(true);
    try {
      const form = new FormData(formEl);
      const res = await fetch(CHECKOUT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          offer: form.get("offre") === "first" ? "first" : "standard",
          customer: {
            email: form.get("email"),
            prenom: form.get("prenom"),
            nom: form.get("nom"),
          },
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      const { checkoutUrl } = await res.json();
      if (typeof checkoutUrl !== "string") throw new Error("checkoutUrl invalide");
      window.location.assign(checkoutUrl);
    } catch (e) {
      setError(e?.message || "Échec de la création du paiement");
    } finally {
      setLoading(false);
    }
  };

  // --- Vue Landing ---
  const Landing = (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white text-gray-900">
      <div className="w-full border-b border-amber-200 bg-amber-50 py-2 text-center text-sm text-amber-900">
        <strong>Annonce :</strong> premières livraisons SEYA prévues en <strong>2030</strong>. Précommandez dès maintenant pour être prioritaire.
      </div>

      <div className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(40rem_30rem_at_50%_-10%,rgba(0,0,0,0.08),transparent)]" />
        <Section className="pt-8 pb-16">
          <div className="flex flex-col items-center gap-10 lg:flex-row lg:gap-14">
            <div className="flex-1">
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                <div className="mb-4 flex flex-wrap gap-2">
                  <Badge icon={Leaf}>100% électrique</Badge>
                  <Badge icon={Shield}>Garantie batterie 8 ans*</Badge>
                  <Badge icon={Lock}>Paiement sécurisé</Badge>
                  <Badge icon={Clock}>Livraisons prévues 2030</Badge>
                </div>
                <h1 className="mb-4 text-4xl font-extrabold tracking-tight sm:text-5xl">SEYA — Annonce officielle, arrivée prévue en 2030</h1>
                <p className="mb-6 max-w-2xl text-lg text-gray-600">Une nouvelle vision de la mobilité: design épuré, technologies avancées et sérénité au quotidien. Réservez votre place dès aujourd'hui.</p>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <a
                    href="#/paiement"
                    onClick={(e) => { e.preventDefault(); navigate("#/paiement"); }}
                    className="inline-flex items-center justify-center rounded-xl bg-gray-900 px-6 py-3 text-white shadow-sm transition hover:bg-black"
                  >
                    Je précommande dès 1 000 € TTC <ChevronRight className="ml-2 h-4 w-4" />
                  </a>
                  <a href="#galerie" className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-6 py-3 text-gray-900 transition hover:border-gray-900">Voir les photos</a>
                </div>
                <p className="mt-3 text-xs text-gray-500">*Conditions détaillées disponibles au bas de page.</p>
              </motion.div>
            </div>
            <div className="flex-1">
              <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }} className="relative rounded-3xl bg-white p-2 shadow-2xl ring-1 ring-black/5">
                <img src={IMAGES.hero} alt="SEYA – Vue 3/4 avant" className="h-auto w-full rounded-2xl object-cover" />
              </motion.div>
            </div>
          </div>
        </Section>
      </div>

      {/* Galerie */}
      <Section id="galerie" className="py-8">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold">Galerie</h2>
          <span className="text-sm text-gray-500">Photos non contractuelles – Véhicules de présérie présentés</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[IMAGES.interior, IMAGES.charge, IMAGES.rear, IMAGES.detail1, IMAGES.detail2, IMAGES.special].map((src, i) => (
            <div key={i} className="group relative overflow-hidden rounded-2xl ring-1 ring-gray-200">
              <img src={src} alt={`SEYA photo ${i + 1}`} className="h-64 w-full object-cover transition duration-300 group-hover:scale-105" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition group-hover:opacity-100" />
            </div>
          ))}
        </div>
      </Section>

      {/* Bandeau contact */}
      <div className="bg-gray-900 py-10 text-white">
        <Section>
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div>
              <h3 className="text-xl font-semibold">Des questions sur la précommande ?</h3>
              <p className="text-white/70">Notre équipe vous répond sous 24h ouvrées.</p>
            </div>
            <div className="flex gap-3">
              <a href="mailto:contact@seya-auto.com" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 font-medium text-gray-900"><Mail className="h-4 w-4" /> contact@seya-auto.com</a>
              <a href="tel:+22900000000" className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 font-medium text-white ring-1 ring-white/20"><Phone className="h-4 w-4" /> +229 00 00 00 00</a>
            </div>
          </div>
        </Section>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-10">
        <Section>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div>
              <div className="mb-2 text-xl font-extrabold tracking-tight">SEYA</div>
              <p className="text-sm text-gray-600">La mobilité électrique, simple et fiable.</p>
            </div>
            <div>
              <h5 className="mb-3 font-semibold">Légal</h5>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:underline">Mentions légales</a></li>
                <li><a href="#" className="hover:underline">Conditions de précommande</a></li>
                <li><a href="#" className="hover:underline">Politique de confidentialité</a></li>
              </ul>
            </div>
            <div>
              <h5 className="mb-3 font-semibold">Nous contacter</h5>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> contact@seya-auto.com</li>
                <li className="flex items-center gap-2"><Phone className="h-4 w-4" /> +229 00 00 00 00</li>
                <li className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Cotonou, Bénin</li>
              </ul>
            </div>
          </div>
          <p className="mt-8 text-center text-xs text-gray-500">© {new Date().getFullYear()} SEYA. Tous droits réservés.</p>
        </Section>
      </footer>
    </div>
  );

  // --- Vue Paiement ---
  const Payment = (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white text-gray-900">
      <Section id="paiement" className="py-12">
        <div className="mb-6 flex items-center gap-2 text-sm text-gray-600">
          <a href="#" onClick={(e) => { e.preventDefault(); navigate("#"); }} className="underline">← Retour</a>
          <span>/</span>
          <span>Paiement de précommande</span>
        </div>
        {notice && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">{notice}</div>
        )}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
            <h2 className="mb-1 text-2xl font-bold">Paiement sécurisé — Acompte de réservation</h2>

            {/* Formulaire infos client */}
            <form id="preorder-form" className="mt-4 grid grid-cols-1 gap-4" onSubmit={(e)=>{e.preventDefault();}}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input name="prenom" placeholder="Prénom" required />
                <Input name="nom" placeholder="Nom" required />
              </div>
              <Input type="email" name="email" placeholder="E‑mail" required />
              <Input type="tel" name="telephone" placeholder="Téléphone" pattern="[0-9 +()-]{6,}" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select name="finition" defaultValue="">
                  <option value="" disabled>Finition souhaitée</option>
                  <option value="Base">Base</option>
                  <option value="Confort">Confort</option>
                  <option value="Performance">Performance</option>
                </Select>
                <Select name="couleur" defaultValue="">
                  <option value="" disabled>Couleur</option>
                  <option>Blanc Nacré</option>
                  <option>Noir Onyx</option>
                  <option>Gris Atlas</option>
                  <option>Bleu Céleste</option>
                </Select>
              </div>

              {/* Offre */}
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <label className={`inline-flex items-center gap-2 rounded-xl border ${offer==="standard"?"border-gray-900":"border-gray-300"} bg-white px-4 py-3 cursor-pointer`}>
                  <input type="radio" name="offre" value="standard" checked={offer==="standard"} onChange={()=>setOffer("standard")} />
                  Standard — 1 000 € TTC
                </label>
                <label className={`inline-flex items-center gap-2 rounded-xl border ${offer==="first"?"border-gray-900":"border-gray-300"} bg-white px-4 py-3 cursor-pointer`}>
                  <input type="radio" name="offre" value="first" checked={offer==="first"} onChange={()=>setOffer("first")} />
                  First Edition — 2 500 € TTC
                </label>
              </div>

              <label className="mt-2 inline-flex items-start gap-3 text-sm text-gray-600">
                <input type="checkbox" required className="mt-1 h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900" />
                J'accepte d'être contacté(e) par l'équipe SEYA et j'ai lu la politique de confidentialité.
              </label>

              {/* Déclenchement du paiement Stripe Checkout */}
              <button type="button" onClick={async()=>{ const form=document.getElementById("preorder-form"); await handleCheckout(form); }} disabled={loading} className="mt-2 inline-flex items-center justify-center rounded-xl bg-gray-900 px-5 py-3 font-medium text-white shadow-sm transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-70">
                {loading ? "Redirection vers Stripe…" : "Procéder au paiement sécurisé"}
              </button>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900 mt-2">{error}</div>
              )}
            </form>

            <p className="mt-3 text-xs text-gray-500">Acompte remboursable avant production. Le paiement est géré par Stripe (certifié PCI‑DSS). Les données de carte sont saisies sur la page de paiement Stripe Checkout.</p>
          </div>
        </div>
      </Section>
    </div>
  );

  return route === "#/paiement" ? Payment : Landing;
}

// --- Smoke tests (browser only) ---
if (typeof window !== "undefined") {
  try {
    const okImgs = [IMAGES.hero, IMAGES.interior, IMAGES.charge, IMAGES.rear, IMAGES.detail1, IMAGES.detail2].every((u) => /^https?:\/\//.test(u));
    console.assert(okImgs, "[SEYA tests] URLs Cloudinary invalides");
    console.assert(typeof SeyaPreorderLanding === "function", "[SEYA tests] export du composant manquant");
    console.assert([AMOUNT_STANDARD, AMOUNT_FIRST_EDITION].every((n) => typeof n === "number" && n > 0), "[SEYA tests] montants invalides");
    // 🧪 Test additionnel: le hash router est utilisable
    console.assert(typeof window.location.hash === "string", "[SEYA tests] hash router indisponible");
    // 🧪 Test additionnel: endpoint défini
    console.assert(typeof CHECKOUT_ENDPOINT === "string" && CHECKOUT_ENDPOINT.startsWith("/api/"), "[SEYA tests] endpoint Checkout invalide");
  } catch (_) {}
}

/*
==============================
BACKEND (Next.js + Stripe Checkout)
==============================
// app/api/checkout/route.ts
import Stripe from 'stripe';
export const runtime = 'nodejs';
export async function POST(req: Request) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });
  const body = await req.json();
  const offer = body?.offer === 'first' ? 'first' : 'standard';
  const priceId = offer === 'first' ? process.env.STRIPE_PRICE_FIRST : process.env.STRIPE_PRICE_STANDARD; // ex: price_1Rzh80...
  if (!priceId) return new Response('Price ID manquant', { status: 500 });

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: [{ price: priceId, quantity: 1 }],
    customer_email: body?.customer?.email,
    metadata: {
      prenom: body?.customer?.prenom || '',
      nom: body?.customer?.nom || '',
      offre: offer,
      source: 'seya-landing',
    },
    success_url: `${process.env.PUBLIC_BASE_URL}/#/paiement?status=success`,
    cancel_url: `${process.env.PUBLIC_BASE_URL}/#/paiement?status=cancel`,
  });

  return Response.json({ checkoutUrl: session.url });
}
*/
