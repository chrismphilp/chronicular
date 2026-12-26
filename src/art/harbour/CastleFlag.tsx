import styles from "./CastleFlag.module.css";

export function CastleFlag() {
  return (
    <svg className={styles.flag} viewBox="0 0 20 16">
      {/* Each row is a frame. The fold travels from the fixed hoist to the loose tip. */}
      <g className={styles.cloth}>
        <path d="M3 2H9V3H15V2H18V6H14V7H7V6H3Z"/>
        <path d="M3 18H7V17H10V18H13V19H18V23H12V22H9V21H7V22H3Z"/>
        <path d="M3 34H7V33H12V34H15V36H18V40H15V39H13V38H11V37H7V38H3Z"/>
        <path d="M3 50H9V49H14V50H16V51H18V56H16V55H14V54H12V53H9V54H3Z"/>
        <path d="M3 66H6V67H10V66H12V65H16V66H19V70H16V69H13V70H11V71H6V70H3Z"/>
        <path d="M3 82H7V83H13V82H15V81H19V85H16V86H14V87H8V86H3Z"/>
        <path d="M3 98H8V99H11V100H15V99H17V97H19V102H17V103H15V104H10V103H8V102H3Z"/>
        <path d="M3 114H9V115H12V116H17V115H18V119H16V120H11V119H8V118H3Z"/>
        <path fill="var(--fold)" d="M7 3H9V7H7ZM9 18H11V22H9ZM12 34H14V38H12ZM14 50H16V55H14ZM6 67H8V71H6ZM8 83H10V87H8ZM10 100H12V104H10ZM11 116H13V120H11Z"/>
      </g>
      <path fill="var(--pole)" d="M0 1H1V16H0Z"/>
      <path fill="var(--trim)" d="M0 0H2V2H0ZM1 2H4V6H1Z"/>
    </svg>
  );
}
