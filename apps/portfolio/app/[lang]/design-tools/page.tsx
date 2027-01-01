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
      <div className="directory-intro">
        <div className="eyebrow">MOKA　/　TOOLKIT</div>
        <h1>{en ? "Design tools" : "设计工具"}</h1>
        <p>
          {en
            ? "From the first wireframe to the final cut, explore the tools I use by task or search for a specific app."
            : "从第一张线框图到最后一帧画面，按设计任务挑选工具，也可以直接搜索名称或用途。"}
        </p>
      </div>
      <DesignShelf en={en} />
      <section id="tools">
        <h2>{en ? "Design practice" : "设计探索"}</h2>
        <p>
          {en
            ? "See how I apply these techniques in projects and interactive studies."
            : "选一个感兴趣的细节，看看我如何把它用在作品和交互实验里。"}
        </p>
        <Tools en={en} />
      </section>
    </main>
  );
}
