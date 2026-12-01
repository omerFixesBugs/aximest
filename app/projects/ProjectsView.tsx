"use client";

import { useState } from "react";
import PageTheme from "../components/PageTheme";
import PageHero from "../components/PageHero";
import FilterPills from "../components/FilterPills";
import Accordion, { type AccordionRow } from "../components/Accordion";
import { cardGrids, projectCategories, projects, site, type ProjectCategory } from "../lib/site";
import styles from "./projects.module.css";

const products = cardGrids.find((g) => g.id === "products")!;

/**
 * Our own products first, then client work, with Web 3 last. Numbers follow
 * this "All" order, so a project keeps its number under every filter.
 */
const all: (AccordionRow & { category: ProjectCategory })[] = [
  ...products.items
    .filter((p) => p.category)
    .map((p) => ({
      name: p.title,
      kind: p.tag ?? p.category!,
      body: p.body,
      category: p.category!,
      link: { href: `${products.base}/${p.slug}`, label: "View product" },
    })),
  ...[...projects]
    .sort((a, b) => Number(a.group === "Web 3") - Number(b.group === "Web 3"))
    .map((p) => ({
      name: p.name,
      kind: p.kind,
      body: p.body,
      category: p.group,
      link: { href: `/work/${p.slug}`, label: "View project" },
    })),
].map((row, i) => ({ ...row, n: String(i + 1).padStart(2, "0") }));

// a category only gets a filter once it has a project
const filters = ["All", ...projectCategories.filter((c) => all.some((r) => r.category === c))];

export default function ProjectsView() {
  const [filter, setFilter] = useState("All");
  const rows = filter === "All" ? all : all.filter((r) => r.category === filter);

  return (
    <>
      <PageTheme base="dark" />

      <PageHero
        title="Projects"
        statement="We work with some incredible people."
        note={`${site.name} is a digital transformation and product development consulting firm with a core of marketing, design, sales and software development expertise.`}
        rule={false}
      />

      <div className={styles.filters}>
        <FilterPills
          options={filters}
          active={filter}
          onChange={setFilter}
          label="Filter projects"
        />
      </div>

      <section className={styles.list}>
        <Accordion key={filter} rows={rows} />
      </section>
    </>
  );
}
