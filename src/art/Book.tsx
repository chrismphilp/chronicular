import Image from "next/image";
import book from "./book.svg";

export function Book() {
  return <Image src={book} width={34} height={26} alt="" loading="eager" unoptimized />;
}
