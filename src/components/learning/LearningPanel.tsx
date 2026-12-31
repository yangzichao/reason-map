// Learning mode entry point: turn a topic or pasted material into an explorable map.
// This is separate from the argument outline so learning starts with explanation and checks,
// not with adversarial pressure.

import { useState } from "react";
import { useStore } from "@/state/store";

const EXAMPLES = [
  "Transformer 的 self-attention 为什么有效?",
  "把这篇文章拆成我能快速理解的概念图:",
  "数据库事务隔离级别",
];

export default function LearningPanel() {
  const graph = useStore((s) => s.graph);
  const aiReady = useStore((s) => s.aiReady);
  const aiBusy = useStore((s) => s.aiBusy);
  const generateLearningMap = useStore((s) => s.generateLearningMap);
  const setView = useStore((s) => s.setView);

  const [source, setSource] = useState("");
  const busy = aiBusy === "learning";
  const hasNodes = (graph?.nodes.length ?? 0) > 0;

  const submit = async () => {
    if (!source.trim() || busy) return;
    await generateLearningMap(source);
    setSource("");
    setView("graph");
  };

  return (
    <div className="learning">
      <section className="learning-main">
        <div className="learning-head">
          <div>
            <div className="learning-kicker">学习模式</div>
            <h2>把主题或材料变成理解地图</h2>
          </div>
          {hasNodes && (
            <button className="btn ghost" onClick={() => setView("graph")}>
              回到画布
            </button>
          )}
        </div>

        <textarea
          className="learning-source"
          placeholder={
            "输入一个主题,或粘贴文章 / 笔记 / transcript。\n\n例: 我想快速理解数据库事务隔离级别,重点是每一级解决了什么问题、还有什么异常。"
          }
          value={source}
          onChange={(e) => setSource(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              void submit();
            }
          }}
        />

        <div className="learning-actions">
          <button className="btn primary" disabled={!aiReady || busy || !source.trim()} onClick={() => void submit()}>
            {busy ? "生成中…" : "生成学习地图 (⌘↵)"}
          </button>
          {!aiReady && <span className="muted small">AI 后端未就绪,请先在右上角设置里检查 Claude Code。</span>}
        </div>

        <div className="learning-examples">
          {EXAMPLES.map((example) => (
            <button key={example} className="learning-example" onClick={() => setSource(example)}>
              {example}
            </button>
          ))}
        </div>
      </section>

      <aside className="learning-side">
        <div className="learning-side-title">生成后会得到</div>
        <ul>
          <li>核心概念、定义、例子、误区、开放问题</li>
          <li>先修关系和解释关系组成的图</li>
          <li>用于检查理解的练习节点</li>
          <li>后续仍可用对抗按钮检验你的理解</li>
        </ul>
      </aside>
    </div>
  );
}
