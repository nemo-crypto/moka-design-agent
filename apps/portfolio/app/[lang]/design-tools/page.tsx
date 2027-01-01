import { Tools, DesignShelf } from "../../../components/toolkit";
import { meta, Schema } from "../../seo";
import "../directory.css";
type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props) {
  return meta((await params).lang, "design-tools");
}
export default async function Directory({ params }: Props) {
  const { lang } = await params,
    en = lang === "en";
  return (
    <main className="directory">
      <Schema lang={lang} project="design-tools" />
      <DesignShelf en={en} />
      <section id="tools">
        <h2>{en ? "Examples by topic" : "按主题看案例"}</h2>
        <Tools en={en} />
      </section>
    </main>
  );
}
