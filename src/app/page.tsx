import { Suspense } from "react";
import { buildArticleOrderBy } from "@/lib/article-filters";
import prismaClient from "@/lib/prisma-client";
import App, { AppFallback } from "./_components/App";
import { type ArticleWithRelations } from "./_components/ArticleCard";

// 12 時間
export const revalidate = 43200;

async function getArticles(): Promise<ArticleWithRelations[]> {
  const articles = await prismaClient.article.findMany({
    include: {
      category: true,
      writers: true,
    },
    orderBy: buildArticleOrderBy("desc"),
    skip: 0,
    take: 24,
  });

  return articles;
}

async function getArticlesCount(): Promise<number> {
  return prismaClient.article.count();
}

export default async function Page(): Promise<React.JSX.Element> {
  const [articles, articlesCount] = await Promise.all([
    getArticles(),
    getArticlesCount(),
  ]);
  const initialData = {
    initialArticles: articles,
    initialArticlesCount: articlesCount,
  };

  // App reads the query string, so the static HTML holds the fallback instead
  // of App. The fallback draws the same list, which lets the browser start on
  // the thumbnails before any JavaScript has run.
  return (
    <Suspense fallback={<AppFallback {...initialData} />}>
      <App {...initialData} />
    </Suspense>
  );
}
