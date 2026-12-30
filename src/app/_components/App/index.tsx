"use client";
import { useGetCookie } from "cookies-next/client";
import { parseAsString, parseAsStringLiteral, useQueryState } from "nuqs";
import queryString from "query-string";
import React, {
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { TailSpin } from "react-loader-spinner";
import useSWR from "swr";
import useSWRInfinite from "swr/infinite";
import fetcher from "@/lib/fetcher";
import ArticleCard, { type ArticleWithRelations } from "../ArticleCard";
import styles from "./style.module.css";

type ArticlesQuery = {
  category: string;
  from: string;
  isNotMovie: string;
  isNotOnigiri: string;
  isNotRadio: string;
  keyword: string;
  order: string;
  to: string;
  writer: string;
};

const PAGE_SIZE = 24;
// Phones show about eight cards at once, desktops about two rows of four or five.
const ABOVE_FOLD_COUNT = 8;
const getArticlesKey =
  ({
    category,
    from,
    isNotMovie,
    isNotOnigiri,
    isNotRadio,
    keyword,
    order,
    to,
    writer,
  }: ArticlesQuery) =>
  (
    pageIndex: number,
    previousPageData: ArticleWithRelations[] | null,
  ): null | string => {
    if (previousPageData && !previousPageData.length) {
      return null;
    }

    return queryString.stringifyUrl({
      query: {
        category,
        from,
        isNotMovie,
        isNotOnigiri,
        isNotRadio,
        keyword,
        limit: PAGE_SIZE,
        order,
        page: pageIndex,
        to,
        writer,
      },
      url: "/api/articles",
    });
  };
const getArticlesCountKey =
  ({
    category,
    from,
    isNotMovie,
    isNotOnigiri,
    isNotRadio,
    keyword,
    to,
    writer,
  }: Omit<ArticlesQuery, "order">) =>
  (): null | string => {
    return queryString.stringifyUrl({
      query: {
        category,
        from,
        isNotMovie,
        isNotOnigiri,
        isNotRadio,
        keyword,
        to,
        writer,
      },
      url: "/api/articles/count",
    });
  };
// The query the server ran to bake the first page into the HTML.
const INITIAL_QUERY: ArticlesQuery = {
  category: "",
  from: "",
  isNotMovie: "false",
  isNotOnigiri: "false",
  isNotRadio: "false",
  keyword: "",
  order: "desc",
  to: "",
  writer: "",
};
const INITIAL_KEY = getArticlesKey(INITIAL_QUERY)(0, null);

type AppViewProps = Readonly<{
  articles: ArticleWithRelations[];
  articlesCount: number;
  category: string;
  isCompleted: boolean;
  isSpinning: boolean;
  onCategoryClick: (name: string) => void;
  onOrderChange: (order: "asc" | "desc") => void;
  onWriterClick: (name: string) => void;
  order: "asc" | "desc";
  sentinelRef?: RefObject<HTMLDivElement | null>;
  writer: string;
}>;

function AppView({
  articles,
  articlesCount,
  category,
  isCompleted,
  isSpinning,
  onCategoryClick,
  onOrderChange,
  onWriterClick,
  order,
  sentinelRef,
  writer,
}: AppViewProps): React.JSX.Element {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.texts}>
          {isSpinning ? (
            <TailSpin
              color="#fe0000"
              height={24}
              radius="2"
              visible={true}
              width={24}
            />
          ) : null}
          <div
            className={styles.count}
          >{`${articlesCount.toLocaleString()}件`}</div>
          <div className={styles.metaButtons}>
            {category ? (
              <button
                onClick={() => {
                  onCategoryClick(category);
                }}
                className={styles.button}
              >
                {category}
              </button>
            ) : null}
            {writer ? (
              <button
                onClick={() => {
                  onWriterClick(writer);
                }}
                className={styles.button}
              >
                {writer}
              </button>
            ) : null}
          </div>
        </div>
        <div className={styles.buttons}>
          <button
            onClick={() => {
              onOrderChange("desc");
            }}
            className={styles.button}
            disabled={order === "desc"}
          >
            新しい順
          </button>
          <button
            onClick={() => {
              onOrderChange("asc");
            }}
            className={styles.button}
            disabled={order === "asc"}
          >
            古い順
          </button>
        </div>
      </div>
      <ul className={styles.list}>
        {articles.map((article, index) => (
          <ArticleCard
            article={article}
            isAboveFold={index < ABOVE_FOLD_COUNT}
            key={article.id}
            onCategoryClick={onCategoryClick}
            onWriterClick={onWriterClick}
          />
        ))}
      </ul>
      <div aria-hidden="true" ref={sentinelRef} />
      {isCompleted ? (
        <p className={styles.completed}>すべての記事を読み込みました</p>
      ) : (
        <TailSpin
          color="#fe0000"
          height={24}
          radius="2"
          visible={true}
          width={24}
        />
      )}
    </div>
  );
}

export type AppProps = Readonly<{
  initialArticles: ArticleWithRelations[];
  initialArticlesCount: number;
}>;

const doNothing = (): void => {};

/**
 * What App draws for a plain `/`, without reading the query string. It keeps to
 * the font the browser shows while Noto Sans JP is on its way. The Japanese font
 * is some thirty files for this list, and browsers fetch fonts before scripts, so
 * asking for it here would hold back the header and the buttons on a slow line.
 */
export function AppFallback({
  initialArticles,
  initialArticlesCount,
}: AppProps): React.JSX.Element {
  return (
    <div className={styles.fallback}>
      <AppView
        articles={initialArticles}
        articlesCount={initialArticlesCount}
        category=""
        isCompleted={initialArticles.length < PAGE_SIZE}
        isSpinning={false}
        onCategoryClick={doNothing}
        onOrderChange={doNothing}
        onWriterClick={doNothing}
        order="desc"
        writer=""
      />
    </div>
  );
}

export default function App({
  initialArticles,
  initialArticlesCount,
}: AppProps): React.JSX.Element {
  const [category, setCategory] = useQueryState(
    "category",
    parseAsString
      .withDefault("")
      .withOptions({ history: "push", scroll: true }),
  );
  const [keyword] = useQueryState("keyword", parseAsString.withDefault(""));
  const [order, setOrder] = useQueryState("order", {
    ...parseAsStringLiteral(["asc", "desc"]).withDefault("desc"),
    clearOnDefault: false,
    history: "push",
    scroll: true,
  });
  const [writer, setWriter] = useQueryState(
    "writer",
    parseAsString
      .withDefault("")
      .withOptions({ history: "push", scroll: true }),
  );
  const [from] = useQueryState("from", parseAsString.withDefault(""));
  const [to] = useQueryState("to", parseAsString.withDefault(""));
  const getCookie = useGetCookie();
  const isNotOnigiri = getCookie("is-not-onigiri");
  const isNotMovie = getCookie("is-not-movie");
  const isNotRadio = getCookie("is-not-radio");
  const query = {
    category,
    from,
    isNotMovie: isNotMovie ?? "false",
    isNotOnigiri: isNotOnigiri ?? "false",
    isNotRadio: isNotRadio ?? "false",
    keyword,
    order,
    to,
    writer,
  };
  const isInitialQuery = getArticlesKey(query)(0, null) === INITIAL_KEY;
  // SWR asks for the first page again along with the second one, because
  // fallbackData never reaches its cache. The server already sent that page.
  const fetchArticles = useCallback(
    async (url: string): Promise<ArticleWithRelations[]> =>
      url === INITIAL_KEY ? initialArticles : fetcher(url),
    [initialArticles],
  );
  const {
    data: articles = [],
    isLoading,
    isValidating,
    setSize,
    size,
  } = useSWRInfinite<ArticleWithRelations[]>(
    getArticlesKey(query),
    fetchArticles,
    {
      fallbackData: isInitialQuery ? [initialArticles] : undefined,
      revalidateFirstPage: false,
      revalidateOnMount: isInitialQuery ? false : undefined,
    },
  );
  const { data: articlesCount = 0 } = useSWR<number>(
    getArticlesCountKey(query),
    {
      fallbackData: isInitialQuery ? initialArticlesCount : undefined,
      revalidateOnMount: isInitialQuery ? false : undefined,
    },
  );
  const flatArticles = useMemo(() => articles.flat(), [articles]);
  const isLoadingMore =
    isLoading || (size > 0 && articles[size - 1] === undefined);
  const lastPage = articles.at(-1);
  const reachedEnd =
    lastPage !== undefined &&
    (lastPage.length === 0 || lastPage.length < PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = sentinelRef.current;

    if (!node || reachedEnd || isLoadingMore) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSize((prev) => prev + 1);
        }
      },
      { rootMargin: "1200px 0px" },
    );

    observer.observe(node);

    return (): void => {
      observer.disconnect();
    };
  }, [isLoadingMore, reachedEnd, setSize]);

  const handleCategoryClick = useCallback(
    (name: string): void => {
      void setCategory((current) => (current === name ? null : name));
    },
    [setCategory],
  );
  const handleWriterClick = useCallback(
    (name: string): void => {
      void setWriter((current) => (current === name ? null : name));
    },
    [setWriter],
  );

  return (
    <AppView
      articles={
        flatArticles.length > 0 || !isValidating
          ? flatArticles
          : initialArticles
      }
      onOrderChange={(value) => {
        void setOrder(value);
      }}
      articlesCount={articlesCount}
      category={category}
      isCompleted={reachedEnd && !isValidating && !isLoading}
      isSpinning={isLoading || isValidating}
      onCategoryClick={handleCategoryClick}
      onWriterClick={handleWriterClick}
      order={order}
      sentinelRef={sentinelRef}
      writer={writer}
    />
  );
}
