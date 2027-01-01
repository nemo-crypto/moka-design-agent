import { Libraries } from "../../../components/libraries";
import { meta, Schema } from "../../seo";
import "../directory.css";
type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props) {
  return meta((await params).lang, "libraries");
}
export default async function Directory({ params }: Props) {
  const { lang } = await params,
    en = lang === "en";
  return (
    <main className="directory">
      <Schema lang={lang} project="libraries" />
      <Libraries en={en} />
    </main>
  );
}
