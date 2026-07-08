import { getAllDocs } from "@/lib/mdx";
import { CarouselLoader } from "@/components/CarouselLoader";

export default function Home() {
  const docs = getAllDocs();
  return <CarouselLoader docs={docs} />;
}
