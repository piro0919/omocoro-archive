import { arrow, FloatingArrow, useFloating } from "@floating-ui/react";
import { IconX } from "@tabler/icons-react";
import { type RefObject, useLayoutEffect, useRef } from "react";
import styles from "./style.module.css";

export type DateRangePopoverProps = Readonly<{
  fromDate: string;
  referenceRef: RefObject<HTMLElement | null>;
  setFromDate: (value: string) => void;
  setToDate: (value: string) => void;
  toDate: string;
}>;

export default function DateRangePopover({
  fromDate,
  referenceRef,
  setFromDate,
  setToDate,
  toDate,
}: DateRangePopoverProps): React.JSX.Element {
  const arrowRef = useRef(null);
  const { context, floatingStyles, refs } = useFloating({
    middleware: [
      arrow({
        element: arrowRef,
      }),
    ],
    open: true,
  });

  useLayoutEffect(() => {
    refs.setReference(referenceRef.current);
  }, [referenceRef, refs]);

  return (
    <div
      className={styles.floating}
      ref={refs.setFloating}
      style={floatingStyles}
      tabIndex={-1}
    >
      <FloatingArrow
        context={context}
        fill="hsl(from var(--card) h s l)"
        ref={arrowRef}
        stroke="hsl(from var(--border) h s l)"
        strokeWidth={1}
      />
      <input
        aria-label="開始日"
        className={styles.input}
        onChange={(e) => setFromDate(e.target.value)}
        type="date"
        value={fromDate}
      />
      <span className={styles.separator}>〜</span>
      <input
        aria-label="終了日"
        className={styles.input}
        onChange={(e) => setToDate(e.target.value)}
        type="date"
        value={toDate}
      />
      <button
        onClick={() => {
          setFromDate("");
          setToDate("");
        }}
        aria-label="日付の絞り込みを消す"
        className={styles.clearButton2}
        disabled={!fromDate && !toDate}
        type="button"
      >
        <IconX size={18} />
      </button>
    </div>
  );
}
