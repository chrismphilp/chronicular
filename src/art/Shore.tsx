import styles from "./Shore.module.css";

export function Shore() {
  return (
    <svg viewBox="0 0 720 160" preserveAspectRatio="none">
      <defs>
        <path id="tide" d="M0 34H14V37H23V40H38V43H52V45H63V49H73V51H88V55H97V57H113V58H132V60H154V63H168V66H186V68H215V70H243V72H280V74H293V76H307V77H351V75H384V76H414V74H440V72H455V70H482V69H502V68H530V66H556V63H568V61H582V58H619V55H635V52H660V50H674V47H682V44H694V40H701V37H714V35H720V164H0Z"/>
        <path id="glint" d="M0 0h6v1H0zm9 0h12v1H9zm-5 2h9v1H4z"/>
        <path id="ripple" d="M0 0h12v1H0zm15-1h21v1H15zm8 3h4v1h-4z"/>
      </defs>

      {/* Small ripples leave the middle clear for the timeline. */}
      <g opacity="var(--ripple-opacity, 1)">
        <g className={styles.glints} fill="var(--foam)" opacity=".75">
          <use href="#glint" x="45" y="17"/>
          <use href="#ripple" x="94" y="29"/>
          <use href="#glint" x="147" y="40"/>
          <use href="#glint" x="185" y="50"/>
          <use href="#ripple" x="234" y="56"/>
          <use href="#glint" x="466" y="52"/>
          <use href="#ripple" x="526" y="45"/>
          <use href="#glint" x="595" y="28"/>
          <use href="#glint" x="639" y="36"/>
          <use href="#ripple" x="662" y="10"/>
        </g>
        <path fill="var(--wave)" opacity=".55" d="M0 24h34v1H0zm69 5h21v1H69zm33 11h29v1h-29zm24 4h15v1h-15zm36 2h23v1h-23zm33 10h35v1h-35zm49 4h13v1h-13zm210-1h34v1h-34zm78-6h19v1h-19zm34-10h25v1h-25zm30-11h33v1h-33zm19-10h5v1h-5zm37-4h47v1h-47z"/>
      </g>

      {/* The shallows and foam wash up to the fixed snow line. */}
      <g className={styles.wash} fill="var(--foam)">
        <use href="#tide" y="-9" opacity=".45"/>
        <use href="#tide" y="-4" fill="var(--ice)"/>
        <path d="M12 32h23v1H12zm21 6h12v1H33zm13 2h20v2H46zm47 8h31v1H93zm17 3h18v2h-18zm30 4h22v2h-22zm21 4h17v1h-17z"/>
        <path d="M216 64h46v1h-46zm47 4h22v1h-22zm40 3h30v1h-30zm84-2h12v2h-12zm38-1h8v1h-8zm35-4h26v1h-26z"/>
        <path d="M510 62h39v1h-39zm48-7h17v2h-17zm36-5h39v1h-39zm51-5h26v1h-26zm38-9h20v2h-20z"/>
      </g>
      <use href="#tide" fill="var(--snow)"/>
      <use href="#tide" y="2" fill="var(--ledge)"/>
      <use href="#tide" y="5" fill="var(--ridge)"/>
      <use href="#tide" y="10" fill="var(--ground)"/>

      {/* Snowdrifts beside the two banks. */}
      <g opacity="var(--drift-opacity, 1)">
        <path fill="var(--drift)" d="M0 72H29V80H58V84H87V87H98V89H64V95H119V97H75V104H100V107H134V110H113V116H72V123H93V130H152V132H125V142H160V145H183V149H125V160H0Z
          M720 78H678V87H649V90H663V96H624V98H660V105H636V109H593V112H612V118H656V123H621V127H579V129H609V135H622V140H565V143H591V150H539V153H568V160H720Z"/>
        <path fill="var(--rock)" d="M44 104h23v2H44zm40 10h10v2H84zm48 4h17v1h-17zm29 17h23v1h-23zm24-16h5v1h-5zm-6 1h3v1h-3zm26 26h14v1h-14zm289-5h12v1h-12zm41-17h7v1h-7zm9 0h4v1h-4zm19 11h20v1h-20zm0-31h10v1h-10zm39 14h9v2h-9zm46-19h21v1h-21z"/>
        <path fill="var(--snow)" d="M74 99h40v1H74zm51 16h21v1h-21zm42 17h29v1h-29zm18 19h41v1h-41zm327-6h30v1h-30zm36-27h31v1h-31zm66-17h26v1h-26z"/>
      </g>
    </svg>
  );
}
