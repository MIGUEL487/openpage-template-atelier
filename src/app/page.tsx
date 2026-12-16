import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Manifesto from '@/components/Manifesto';
import Catalog from '@/components/Catalog';
import About from '@/components/About';
import CareGuide from '@/components/CareGuide';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';
import { getCatalog } from '@/lib/products';

// Catálogo lido do banco a cada requisição (DATABASE_URL é secret no Cloudflare,
// indisponível em tempo de build). O fallback local mantém a home funcionando.
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const products = await getCatalog();
  const highlight = products.find((product) => product.featured) ?? products[0];

  return (
    <>
      <Navbar />
      <main id="conteudo">
        <Hero product={highlight} />
        <Manifesto />
        <Catalog products={products} />
        <About />
        <CareGuide />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
