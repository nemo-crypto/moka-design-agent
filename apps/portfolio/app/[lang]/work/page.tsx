import { ConsumerWork } from "../../../components/consumer-work";
import { CompanyWork } from "../../../components/company-work";
import { Effects } from "../../../components/studio";
import { meta, Schema } from "../../seo";
import { WorkMenu } from "./work-menu";
import "./portfolio.css";
import { Highlights } from "./highlights";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props) {
  return meta((await params).lang, "work");
}

export default async function Portfolio({ params }: Props) {
  const { lang } = await params;
  const en = lang === "en";
  return (
    <main className="portfolio-index">
      <Schema lang={lang} project="work" />
      <h1 className="sr-only">{en ? "Portfolio" : "作品集"}</h1>
      <Effects en={en} />
      <WorkMenu en={en} />
      <Highlights en={en} />
      <ConsumerWork en={en} />
      <CompanyWork en={en} />
    </main>
  );
}
