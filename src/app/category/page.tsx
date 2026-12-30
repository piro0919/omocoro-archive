import { type Category } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { cookies } from "next/headers";
import prismaClient from "@/lib/prisma-client";
import pageMetadata from "../pageMetadata";
import CategoryComponent from "./_components/Category";

export const metadata = pageMetadata({
  description:
    "オモコロの記事をカテゴリーから探せます。オモコロチャンネルやふっくらすずめクラブなどの動画、ラジオもまとめています。",
  path: "/category",
  title: "カテゴリー一覧",
});

type CategoryWithCount = Category & {
  _count: {
    articles: number;
  };
};

const MOVIE_CATEGORIES = ["オモコロチャンネル", "ふっくらすずめクラブ"];
const RADIO_CATEGORIES = ["限定ラジオ", "ラジオ"];
// The page itself stays dynamic: it reads the cookies so the categories the
// reader hides never show up, even for a moment. The counts are the same for
// everyone, so a cache holds them and the cookies pick from it. The scrape job
// calls revalidatePath, which drops this cache too.
const getCategories = unstable_cache(
  async (): Promise<CategoryWithCount[]> =>
    prismaClient.category.findMany({
      include: {
        _count: {
          select: { articles: true },
        },
      },
      orderBy: {
        name: "asc",
      },
    }),
  ["categories-with-count"],
  // 12 時間
  { revalidate: 43200 },
);

export default async function Page(): Promise<React.JSX.Element> {
  const cookieStore = await cookies();
  const isNotOnigiri = cookieStore.get("is-not-onigiri")?.value === "true";
  const isNotMovie = cookieStore.get("is-not-movie")?.value === "true";
  const isNotRadio = cookieStore.get("is-not-radio")?.value === "true";
  const excludeNames = [
    ...(isNotMovie ? MOVIE_CATEGORIES : []),
    ...(isNotRadio ? RADIO_CATEGORIES : []),
  ];
  const categories = (await getCategories()).filter(
    ({ isOnigiri, name }) =>
      !(isNotOnigiri && isOnigiri) && !excludeNames.includes(name),
  );

  return <CategoryComponent categories={categories} />;
}
