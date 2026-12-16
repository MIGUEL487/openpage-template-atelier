'use client';

import { useCallback, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Product } from '@/types';
import ProductCard from './ProductCard';

const ProductModal = dynamic(() => import('./ProductModal'), { ssr: false });

interface CatalogProps {
  products: Product[];
}

const ALL = 'Todos';

export default function Catalog({ products }: CatalogProps) {
  const [category, setCategory] = useState<string>(ALL);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(
        products
          .map((product) => product.category)
          .filter((value): value is string => Boolean(value)),
      ),
    );
    return [ALL, ...unique];
  }, [products]);

  const filteredProducts = useMemo(
    () =>
      category === ALL ? products : products.filter((product) => product.category === category),
    [category, products],
  );

  const closeModal = useCallback(() => setSelectedProduct(null), []);

  return (
    <section id="catalogo" className="scroll-mt-24 border-t border-et-line bg-et-bg py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
          data-reveal-group
        >
          <div className="max-w-2xl" data-reveal-lines>
            <span className="kicker" data-reveal-item>
              Coleção
            </span>
            <h2 className="mt-4 font-serif text-4xl font-light leading-tight tracking-tight text-et-ink sm:text-5xl">
              <span className="reveal-line">
                <span data-reveal-line className="block">
                  Peças para usar
                </span>
              </span>
              <span className="reveal-line">
                <span data-reveal-line className="block italic text-et-muted">
                  e repetir.
                </span>
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-et-muted" data-reveal-item>
            Apresentamos cada peça com as informações confirmadas até aqui. Preço, composição,
            tamanhos e cores sob consulta são combinados diretamente pelo WhatsApp.
          </p>
        </div>

        {categories.length > 1 ? (
          <div
            className="mt-10 flex flex-wrap items-center gap-2 border-b border-et-line pb-6"
            role="group"
            aria-label="Filtrar por categoria"
          >
            {categories.map((item) => {
              const isActive = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  data-magnetic
                  aria-pressed={isActive}
                  onClick={() => setCategory(item)}
                  className={`rounded-full border px-4 py-2 text-[11px] font-medium uppercase tracking-widest transition-colors ${
                    isActive
                      ? 'border-et-ink bg-et-ink text-et-bg'
                      : 'border-et-line bg-et-bg text-et-muted hover:border-et-sand-deep hover:text-et-ink'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        ) : null}

        <p className="mt-6 text-[11px] uppercase tracking-widest text-et-muted" aria-live="polite">
          Exibindo {filteredProducts.length} de {products.length}{' '}
          {products.length === 1 ? 'peça' : 'peças'}
        </p>

        {filteredProducts.length === 0 ? (
          <div className="mt-16 rounded-2xl border border-dashed border-et-line bg-et-surface px-6 py-16 text-center">
            <p className="font-serif text-2xl text-et-ink">
              Nenhuma peça nesta categoria por enquanto.
            </p>
            <p className="mt-2 text-sm text-et-muted">
              Fale com a gente pelo WhatsApp para saber o que está disponível.
            </p>
          </div>
        ) : (
          <div
            className="mt-10 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
            data-reveal-group
          >
            {filteredProducts.map((product) => (
              <div key={product.id} data-reveal-item>
                <ProductCard product={product} onOpen={setSelectedProduct} />
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedProduct ? <ProductModal product={selectedProduct} onClose={closeModal} /> : null}
    </section>
  );
}
