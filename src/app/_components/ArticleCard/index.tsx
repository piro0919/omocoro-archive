import { type Article, type Category, type Writer } from "@prisma/client";
import { format } from "date-fns";
import Image from "next/image";
import { memo } from "react";
import styles from "./style.module.css";

export type ArticleWithRelations = Article & {
  category: Category;
  writers: Writer[];
};

type ArticleCardProps = Readonly<{
  article: ArticleWithRelations;
  /** The card is on screen when the page opens, so its thumbnail can't wait. */
  isAboveFold: boolean;
  onCategoryClick: (name: string) => void;
  onWriterClick: (name: string) => void;
}>;

function ArticleCard({
  article,
  isAboveFold,
  onCategoryClick,
  onWriterClick,
}: ArticleCardProps): React.JSX.Element {
  return (
    <li className={styles.item}>
      <a
        className={styles.link}
        href={article.url}
        rel="noopener noreferrer"
        target="_blank"
      >
        <div className={styles.thumbnail}>
          <Image
            alt={article.title}
            className={styles.image}
            fetchPriority={isAboveFold ? "high" : undefined}
            fill={true}
            loading={isAboveFold ? "eager" : "lazy"}
            /* 一覧は 250px 幅から敷き詰める。狭い画面ではカードの 35%。
               指定しないと画面幅ぶんの大きさで配られる。 */
            sizes="(width < 532px) 40vw, (width < 1024px) 50vw, 340px"
            src={article.thumbnail}
          />
        </div>
        <div className={styles.detail}>
          <div className={styles.title}>{article.title}</div>
          <div className={styles.meta}>
            <div className={styles.metaButtons}>
              <button
                onClick={(e) => {
                  e.preventDefault();

                  onCategoryClick(article.category.name);
                }}
                className={styles.category}
              >
                {article.category.name}
              </button>
              {article.writers.map(({ name }) => (
                <button
                  onClick={(e) => {
                    e.preventDefault();

                    onWriterClick(name);
                  }}
                  className={styles.writer}
                  key={name}
                >
                  {name}
                </button>
              ))}
            </div>
            <div className={styles.publishedAt}>
              {article.publishedAt
                ? format(article.publishedAt, "yyyy.MM.dd")
                : ""}
            </div>
          </div>
        </div>
      </a>
    </li>
  );
}

// Reading on appends a page at a time; the cards already on screen keep the same
// props and skip the redraw.
export default memo(ArticleCard);
