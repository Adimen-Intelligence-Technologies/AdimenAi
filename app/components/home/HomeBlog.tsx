import { getTranslations } from "next-intl/server";
import { getAllPosts, getPostImage } from "@/lib/blog";
import { toLocalePath } from "@/lib/locale-path";
import type { AppLocale } from "@/i18n/routing";
import { Wrapper } from "../Wrapper";
import { BlogCard } from "../ui/BlogCard";
import { Button } from "../ui/Button";
import { highlight } from "../ui/highlight";
import { SectionIntro } from "./SectionIntro";

/** Últimos artículos del blog dentro de la home (ancla #blog del menú) */
export async function HomeBlog({ locale }: { locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: "home.blog" });
  const posts = getAllPosts(locale).slice(0, 3);
  const blogBasePath = toLocalePath(locale, "/blog");

  if (posts.length === 0) return null;

  return (
    <section id="blog" className="border-b border-zinc-200">
      <Wrapper>
        <div
          className="bg-cover bg-center bg-no-repeat bg-white/80 px-4 py-12 sm:px-8 sm:py-16 lg:py-24"
          style={{ backgroundImage: "url('/background-05.jpg')" }}
        >
          <SectionIntro badge={t("badge")} title={t.rich("title", { hl: highlight })} description={t("description")} />

          <div className="mt-12 grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">
            {posts.map((post, index) => (
              <BlogCard
                key={post.slug}
                index={index}
                title={post.title}
                excerpt={post.excerpt}
                tag={post.tags?.[0] ?? ""}
                imageSrc={getPostImage(post)}
                href={`${blogBasePath}/${post.slug}`}
              />
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <Button href={blogBasePath} color="white">
              {t("button")}
            </Button>
          </div>
        </div>
      </Wrapper>
    </section>
  );
}
