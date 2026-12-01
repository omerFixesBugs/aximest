import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DetailView from "../components/DetailView";
import { cardGrids, site } from "./site";

type Params = { slug: string };
type Props = { params: Promise<Params> };

/**
 * Everything a card grid's detail route exports, so /industries, /products
 * and /work each stay a three-line page file.
 */
export function detailRoute(gridId: string) {
  const grid = cardGrids.find((g) => g.id === gridId)!;
  const find = (slug: string) => grid.items.findIndex((item) => item.slug === slug);

  return {
    generateStaticParams: (): Params[] => grid.items.map((item) => ({ slug: item.slug })),

    async generateMetadata({ params }: Props): Promise<Metadata> {
      const index = find((await params).slug);
      if (index < 0) return {};
      const item = grid.items[index];
      const title = `${item.title} — ${grid.label}`;
      // openGraph/twitter replace the layout's objects whole, so repeat the shared fields
      return {
        title,
        description: item.intro,
        openGraph: {
          title: `${title} — ${site.name}`,
          description: item.intro,
          url: `${grid.base}/${item.slug}`,
          siteName: site.name,
          locale: "en_US",
          type: "website",
        },
        twitter: { card: "summary_large_image", title: `${title} — ${site.name}`, description: item.intro },
      };
    },

    async Page({ params }: Props) {
      const index = find((await params).slug);
      if (index < 0) notFound();
      return <DetailView gridId={gridId} index={index} />;
    },
  };
}
