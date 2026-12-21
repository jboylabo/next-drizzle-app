"use client";

import { useMemo, useState } from "react";

type LessonId = "cpu" | "memory" | "process";

type Lesson = {
  id: LessonId;
  number: string;
  label: string;
  title: string;
  description: string;
  accent: string;
};

const lessons: Lesson[] = [
  {
    id: "cpu",
    number: "01",
    label: "CPU",
    title: "考えて、命令を実行する",
    description:
      "CPUはコンピューターの頭脳。命令を読み取り、計算し、ほかの部品へ指示を出します。",
    accent: "#ef7f55",
  },
  {
    id: "memory",
    number: "02",
    label: "メモリ",
    title: "作業中のデータを置いておく",
    description:
      "メモリはCPUがすぐ使うデータの作業机。広いほど、同時に多くの作業を進められます。",
    accent: "#5c83d6",
  },
  {
    id: "process",
    number: "03",
    label: "プロセス",
    title: "動いているプログラムを管理する",
    description:
      "プロセスは実行中のプログラム。OSが順番や使える資源を管理しています。",
    accent: "#b777c3",
  },
];

const lessonPoints: Record<
  LessonId,
  { term: string; description: string }[]
> = {
  cpu: [
    { term: "コア", description: "命令を処理する中心部分" },
    { term: "クロック", description: "処理する速さの目安" },
    { term: "命令サイクル", description: "取得・解読・実行のくり返し" },
  ],
  memory: [
    { term: "容量", description: "同時に置けるデータの量" },
    { term: "RAM", description: "電源を切ると内容が消える記憶領域" },
    { term: "スワップ", description: "足りない分をストレージで補う仕組み" },
  ],
  process: [
    { term: "PID", description: "プロセスを見分ける番号" },
    { term: "状態", description: "実行中・待機中などの現在地" },
    { term: "スケジューラ", description: "CPUを使う順番を決める仕組み" },
  ],
};

export default function HomePage() {
  const [activeLesson, setActiveLesson] = useState<LessonId>("cpu");
  const [completed, setCompleted] = useState<LessonId[]>([]);
  const [cpuLoad, setCpuLoad] = useState(38);
  const [memoryBlocks, setMemoryBlocks] = useState(5);
  const [processStep, setProcessStep] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);

  const lesson = lessons.find((item) => item.id === activeLesson)!;
  const progress = Math.round((completed.length / lessons.length) * 100);

  const processStatus = useMemo(
    () => ["生成", "実行待ち", "実行中", "待機", "終了"][processStep],
    [processStep],
  );

  function selectLesson(id: LessonId) {
    setActiveLesson(id);
    setAnswer(null);
  }

  function completeLesson() {
    setCompleted((current) =>
      current.includes(activeLesson) ? current : [...current, activeLesson],
    );
  }

  function advanceProcess() {
    setProcessStep((current) => {
      if (current === 3) return 1;
      if (current === 4) return 0;
      return current + 1;
    });
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="しくみラボ ホーム">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          しくみラボ
        </a>
        <nav aria-label="メインナビゲーション">
          <a className="nav-active" href="#lessons">
            学ぶ
          </a>
          <a href="#simulator">ためす</a>
          <a href="#quiz">チェック</a>
        </nav>
        <div className="header-progress" aria-label={`学習進捗 ${progress}%`}>
          <span className="progress-label">進捗</span>
          <span className="progress-track">
            <span style={{ width: `${progress}%` }} />
          </span>
          <strong>{progress}%</strong>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="eyebrow">
          <span />
          COMPUTER BASICS
        </div>
        <h1>
          コンピューターの
          <br />
          <em>中身</em>をのぞいてみよう。
        </h1>
        <p>
          いつも使っているパソコンやスマートフォン。
          <br />
          その中では、どんなことが起きているのでしょう？
        </p>
        <div className="hero-illustration" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="chip">
            <span className="chip-label">CPU</span>
            <i className="chip-line line-one" />
            <i className="chip-line line-two" />
            <i className="chip-line line-three" />
          </div>
          <div className="floating-card card-memory">
            <span className="tiny-bars">
              <i />
              <i />
              <i />
            </span>
            MEMORY
          </div>
          <div className="floating-card card-process">
            <span className="status-dot" />
            PROCESS
          </div>
        </div>
      </section>

      <section className="lesson-section" id="lessons">
        <div className="section-heading">
          <div>
            <span className="section-number">01</span>
            <p>まずはここから</p>
          </div>
          <h2>3つの役割を知る</h2>
          <p>
            コンピューターを支える基本の仕組みを、
            <br />
            ひとつずつ見ていきましょう。
          </p>
        </div>

        <div className="lesson-tabs" role="tablist" aria-label="学習する単元">
          {lessons.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === activeLesson}
              className={item.id === activeLesson ? "active" : ""}
              onClick={() => selectLesson(item.id)}
            >
              <span>{item.number}</span>
              {item.label}
              {completed.includes(item.id) && (
                <i className="check-mark" aria-label="完了">
                  ✓
                </i>
              )}
            </button>
          ))}
        </div>

        <article
          className="lesson-card"
          style={{ "--accent": lesson.accent } as React.CSSProperties}
        >
          <div className={`lesson-visual visual-${activeLesson}`}>
            {activeLesson === "cpu" && (
              <div className="cpu-diagram" aria-label="CPUの図">
                <span>CORE 1</span>
                <span>CORE 2</span>
                <span>CORE 3</span>
                <span>CORE 4</span>
              </div>
            )}
            {activeLesson === "memory" && (
              <div className="memory-diagram" aria-label="メモリの図">
                {Array.from({ length: 12 }).map((_, index) => (
                  <span key={index} className={index < 8 ? "filled" : ""} />
                ))}
              </div>
            )}
            {activeLesson === "process" && (
              <div className="process-diagram" aria-label="プロセスの図">
                <span>APP</span>
                <i />
                <span>OS</span>
                <i />
                <span>CPU</span>
              </div>
            )}
          </div>

          <div className="lesson-copy">
            <span className="lesson-kicker">
              LESSON {lesson.number} · {lesson.label}
            </span>
            <h3>{lesson.title}</h3>
            <p>{lesson.description}</p>
            <dl>
              {lessonPoints[activeLesson].map((point) => (
                <div key={point.term}>
                  <dt>{point.term}</dt>
                  <dd>{point.description}</dd>
                </div>
              ))}
            </dl>
            <button
              className="complete-button"
              type="button"
              onClick={completeLesson}
            >
              {completed.includes(activeLesson)
                ? "この単元は完了です"
                : "わかった！ 完了にする"}
              <span>{completed.includes(activeLesson) ? "✓" : "→"}</span>
            </button>
          </div>
        </article>
      </section>

      <section className="simulator-section" id="simulator">
        <div className="section-heading compact">
          <div>
            <span className="section-number">02</span>
            <p>動かして理解する</p>
          </div>
          <h2>しくみをためす</h2>
          <p>数字を変えて、それぞれの役割を観察してみましょう。</p>
        </div>

        <div className="simulator-grid">
          <article className="sim-card cpu-sim">
            <span className="sim-label">CPU</span>
            <h3>処理の混み具合</h3>
            <div
              className="gauge"
              style={{ "--load": `${cpuLoad * 3.6}deg` } as React.CSSProperties}
            >
              <div>
                <strong>{cpuLoad}</strong>
                <span>%</span>
              </div>
            </div>
            <input
              aria-label="CPU使用率"
              type="range"
              min="0"
              max="100"
              value={cpuLoad}
              onChange={(event) => setCpuLoad(Number(event.target.value))}
            />
            <p>
              {cpuLoad > 80
                ? "CPUが大忙し。処理が遅くなるかもしれません。"
                : cpuLoad > 45
                  ? "複数の仕事を同時に処理しています。"
                  : "まだ余裕があります。次の命令を待てます。"}
            </p>
          </article>

          <article className="sim-card memory-sim">
            <span className="sim-label">MEMORY</span>
            <h3>作業机を使う</h3>
            <div className="block-grid">
              {Array.from({ length: 10 }).map((_, index) => (
                <span key={index} className={index < memoryBlocks ? "used" : ""}>
                  {index < memoryBlocks ? "●" : ""}
                </span>
              ))}
            </div>
            <div className="stepper">
              <button
                type="button"
                onClick={() =>
                  setMemoryBlocks((value) => Math.max(0, value - 1))
                }
                aria-label="メモリ使用量を減らす"
              >
                −
              </button>
              <strong>{memoryBlocks} / 10 GB</strong>
              <button
                type="button"
                onClick={() =>
                  setMemoryBlocks((value) => Math.min(10, value + 1))
                }
                aria-label="メモリ使用量を増やす"
              >
                ＋
              </button>
            </div>
            <p>
              {memoryBlocks >= 9
                ? "机がいっぱい。使わないデータを片づける必要があります。"
                : "色のついたマスが、いま使っている領域です。"}
            </p>
          </article>

          <article className="sim-card process-sim">
            <span className="sim-label">PROCESS</span>
            <h3>状態を進める</h3>
            <div className="process-flow">
              {["生成", "待ち", "実行", "待機", "終了"].map(
                (status, index) => (
                  <span
                    key={status}
                    className={
                      index === processStep
                        ? "current"
                        : index < processStep
                          ? "passed"
                          : ""
                    }
                  >
                    <i>{index < processStep ? "✓" : index + 1}</i>
                    {status}
                  </span>
                ),
              )}
            </div>
            <div className="process-result">
              現在の状態 <strong>{processStatus}</strong>
            </div>
            <div className="process-actions">
              <button
                type="button"
                className="next-state"
                onClick={advanceProcess}
              >
                {processStep === 4
                  ? "新しいプロセスを生成"
                  : processStep === 3
                    ? "実行待ちへ戻す"
                    : "次の状態へ"}{" "}
                <span>→</span>
              </button>
              {(processStep === 2 || processStep === 3) && (
                <button
                  type="button"
                  className="terminate-process"
                  onClick={() => setProcessStep(4)}
                >
                  プロセスを終了する
                </button>
              )}
            </div>
          </article>
        </div>
      </section>

      <section className="quiz-section" id="quiz">
        <div>
          <span className="quiz-number">03</span>
          <span className="quiz-label">QUICK CHECK</span>
          <h2>どの部品の説明？</h2>
          <p>「CPUがすぐ使うデータを、一時的に置いておく作業机」</p>
        </div>
        <div className="answers">
          {["CPU", "メモリ", "プロセス"].map((option) => (
            <button
              key={option}
              type="button"
              className={
                answer === option
                  ? option === "メモリ"
                    ? "correct"
                    : "incorrect"
                  : ""
              }
              onClick={() => setAnswer(option)}
            >
              {option}
              <span>
                {answer === option
                  ? option === "メモリ"
                    ? "正解 ✓"
                    : "もう一度"
                  : "○"}
              </span>
            </button>
          ))}
          {answer && (
            <p
              className={
                answer === "メモリ" ? "feedback correct-text" : "feedback"
              }
            >
              {answer === "メモリ"
                ? "その通り。メモリは、CPUが作業中のデータを置く場所です。"
                : "ヒント：容量はGBで表し、電源を切ると中身が消えます。"}
            </p>
          )}
        </div>
      </section>

      <footer>
        <a className="brand footer-brand" href="#top">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          しくみラボ
        </a>
        <p>小さな「なるほど」から、コンピューターを好きになる。</p>
        <a href="#top">ページの先頭へ ↑</a>
      </footer>
    </main>
  );
}
