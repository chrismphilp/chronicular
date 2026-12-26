import Image from "next/image";
import hourglass from "./hourglass.svg";

export function Hourglass() {
  return <Image src={hourglass} width={18} height={21} alt="" loading="eager" unoptimized />;
}
