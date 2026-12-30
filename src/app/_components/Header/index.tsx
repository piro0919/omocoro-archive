import {
  IconCalendar,
  IconCategory,
  IconHome,
  IconPencil,
  IconSearch,
  IconSettings,
  IconX,
} from "@tabler/icons-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { parseAsString, useQueryState } from "nuqs";
import {
  type ComponentType,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useOnClickOutside } from "usehooks-ts";
import { type DateRangePopoverProps } from "../DateRangePopover";
import MobileDateRange from "../MobileDateRange";
import MobileSearch from "../MobileSearch";
import styles from "./style.module.css";

type SearchForm = {
  keyword: string;
};

// The popover brings a positioning library that nothing else needs, so it loads
// when the pointer or the focus gets to its button.
const loadDateRangePopover = async (): Promise<
  ComponentType<DateRangePopoverProps>
> => (await import("../DateRangePopover")).default;
const DateRangePopover = dynamic(loadDateRangePopover);

export default function Header(): React.JSX.Element {
  const pathname = usePathname();
  const [keyword, setKeyword] = useQueryState(
    "keyword",
    parseAsString
      .withDefault("")
      .withOptions({ history: "push", scroll: true }),
  );
  const methods = useForm<SearchForm>({
    defaultValues: {
      keyword,
    },
  });
  const { handleSubmit, register, setValue } = methods;
  const [isOpen, setIsOpen] = useState(false);
  const calendarButtonRef = useRef<HTMLButtonElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const handleClickOutside = (): void => {
    setIsOpen(false);
  };
  const [from, setFrom] = useQueryState(
    "from",
    parseAsString
      .withDefault("")
      .withOptions({ history: "push", scroll: true }),
  );
  const [to, setTo] = useQueryState(
    "to",
    parseAsString
      .withDefault("")
      .withOptions({ history: "push", scroll: true }),
  );
  const [fromDate, setFromDate] = useState<string>(from ?? "");
  const [toDate, setToDate] = useState<string>(to ?? "");
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isMobileDateRangeOpen, setIsMobileDateRangeOpen] = useState(false);
  const ref2 = useRef<HTMLDivElement>(null);
  const ref3 = useRef<HTMLDivElement>(null);

  useOnClickOutside(ref as RefObject<HTMLElement>, handleClickOutside);
  useOnClickOutside(ref2 as RefObject<HTMLElement>, () =>
    setIsMobileSearchOpen(false),
  );
  useOnClickOutside(ref3 as RefObject<HTMLElement>, () =>
    setIsMobileDateRangeOpen(false),
  );

  useEffect(() => {
    if (isOpen || isMobileDateRangeOpen) {
      return;
    }

    setFrom(fromDate);
    setTo(toDate);
  }, [fromDate, isMobileDateRangeOpen, isOpen, setFrom, setTo, toDate]);

  useEffect(() => {
    setValue("keyword", keyword);
  }, [keyword, setValue]);

  return (
    <>
      <header className={styles.header}>
        <div className={styles.inner}>
          <div className={styles.link}>
            <Link href="/">
              <div className={styles.logo}>
                <Image
                  alt="オモコロアーカイブ"
                  height={184}
                  src="/logo.png"
                  width={1220}
                />
              </div>
            </Link>
          </div>
          {pathname === "/" ? (
            <form
              // eslint-disable-next-line @typescript-eslint/no-misused-promises
              onSubmit={handleSubmit((data) => {
                setKeyword(data.keyword.replace(/\s+/g, " ").trim());
              })}
              className={styles.form}
            >
              <div className={styles.searchContainer}>
                <input
                  {...register("keyword")}
                  className={styles.searchInput}
                  placeholder="記事を検索"
                  type="text"
                />
                <button
                  onClick={() => {
                    setKeyword("");
                  }}
                  aria-label="検索語を消す"
                  className={styles.clearButton}
                  disabled={!keyword}
                  type="button"
                >
                  <IconX size={18} />
                </button>
                <button
                  aria-label="検索する"
                  className={styles.submitButton}
                  type="submit"
                >
                  <IconSearch size={18} />
                </button>
              </div>
            </form>
          ) : null}
          {pathname === "/" ? (
            <div className={styles.buttons}>
              <button
                aria-label="検索を開く"
                className={styles.searchButton}
                onClick={() => setIsMobileSearchOpen(true)}
              >
                <IconSearch size={21} />
              </button>
              <div ref={ref}>
                <button
                  aria-label="日付で絞り込む"
                  className={styles.mobileCalendarButton}
                  onClick={() => setIsMobileDateRangeOpen(true)}
                >
                  <IconCalendar size={21} />
                </button>
                <button
                  aria-label="日付で絞り込む"
                  className={styles.calendarButton}
                  onClick={() => setIsOpen((prev) => !prev)}
                  onFocus={() => void loadDateRangePopover()}
                  onPointerEnter={() => void loadDateRangePopover()}
                  ref={calendarButtonRef}
                >
                  <IconCalendar size={21} />
                </button>
                {isOpen ? (
                  <DateRangePopover
                    fromDate={fromDate}
                    referenceRef={calendarButtonRef}
                    setFromDate={setFromDate}
                    setToDate={setToDate}
                    toDate={toDate}
                  />
                ) : null}
              </div>
            </div>
          ) : null}
          <nav className={styles.nav}>
            <Link
              className={`${styles.navLink} ${pathname === "/" ? styles.navLinkActive : ""}`}
              href="/"
            >
              <IconHome size={18} />
              <span className={styles.navLinkText}>ホーム</span>
            </Link>
            <Link
              className={`${styles.navLink} ${pathname === "/writer" ? styles.navLinkActive : ""}`}
              href="/writer"
            >
              <IconPencil size={18} />
              <span className={styles.navLinkText}>ライター</span>
            </Link>
            <Link
              className={`${styles.navLink} ${pathname === "/category" ? styles.navLinkActive : ""}`}
              href="/category"
            >
              <IconCategory size={18} />
              <span className={styles.navLinkText}>カテゴリー</span>
            </Link>
            <Link
              className={`${styles.navLink} ${pathname === "/settings" ? styles.navLinkActive : ""}`}
              href="/settings"
            >
              <IconSettings size={18} />
              <span className={styles.navLinkText}>設定</span>
            </Link>
          </nav>
        </div>
        {pathname === "/" ? (
          <div
            className={`${styles.mobileSearch} ${isMobileSearchOpen ? styles.drawerOpen : ""}`}
            ref={ref2}
          >
            <FormProvider {...methods}>
              <MobileSearch
                isMobileSearchOpen={isMobileSearchOpen}
                onClose={() => setIsMobileSearchOpen(false)}
              />
            </FormProvider>
          </div>
        ) : null}
        {pathname === "/" ? (
          <div
            className={`${styles.mobileDateRange} ${isMobileDateRangeOpen ? styles.drawerOpen : ""}`}
            ref={ref3}
          >
            <MobileDateRange
              fromDate={fromDate}
              onClose={() => setIsMobileDateRangeOpen(false)}
              setFromDate={setFromDate}
              setToDate={setToDate}
              toDate={toDate}
            />
          </div>
        ) : null}
      </header>
    </>
  );
}
