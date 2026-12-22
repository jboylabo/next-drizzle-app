"use client";

import { useState } from "react";

type LogType = "CPU" | "MEMORY" | "PROCESS" | "SERVER" | "SYSTEM";

type LogEntry = {
  id: number;
  time: string;
  type: LogType;
  message: string;
};

type ProcessItem = {
  id: number;
  name: string;
  state: "実行待ち" | "実行中" | "待機中";
};

type ServerSnapshot = {
  pid: number;
  uptimeSeconds: number;
  cpuCores: number;
  heapUsedMb: number;
  rssMb: number;
  nodeVersion: string;
};

const CPU_IDLE = 12;
const CPU_PER_TASK = 22;

const initialLogs: LogEntry[] = [
  {
    id: 1,
    time: "--:--:--",
    type: "SYSTEM",
    message: "シミュレーターを起動しました。操作すると、ここにログが表示されます。",
  },
];

export default function HomePage() {
  const [cpuUsage, setCpuUsage] = useState(CPU_IDLE);
  const [memoryUsage, setMemoryUsage] = useState(2);
  const [processes, setProcesses] = useState<ProcessItem[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs);
  const [nextProcessId, setNextProcessId] = useState(1001);
  const [serverSnapshot, setServerSnapshot] = useState<ServerSnapshot | null>(
    null,
  );
  const [serverLoading, setServerLoading] = useState(false);

  function addLog(type: LogType, message: string) {
    const entry: LogEntry = {
      id: Date.now() + Math.random(),
      time: new Date().toLocaleTimeString("ja-JP", { hour12: false }),
      type,
      message,
    };
    setLogs((current) => [...current, entry]);
  }

  function runCpuTask() {
    if (cpuUsage >= 100) {
      addLog("CPU", "使用率が100%です。タスクを終了するまで追加できません。");
      return;
    }
    const next = cpuUsage + CPU_PER_TASK;
    setCpuUsage(next);
    addLog(
      "CPU",
      `計算タスクを実行しました。使用率が ${cpuUsage}% から ${next}% に上がりました。`,
    );
  }

  function coolDownCpu() {
    if (cpuUsage <= CPU_IDLE) {
      addLog("CPU", "終了できるタスクがありません。");
      return;
    }
    const next = cpuUsage - CPU_PER_TASK;
    setCpuUsage(next);
    addLog(
      "CPU",
      `タスクを終了しました。使用率が ${cpuUsage}% から ${next}% に下がりました。`,
    );
  }

  function allocateMemory() {
    const next = Math.min(8, memoryUsage + 1);
    setMemoryUsage(next);
    if (next === memoryUsage) {
      addLog("MEMORY", "空きメモリがありません。8 GBすべて使用中です。");
    } else {
      addLog(
        "MEMORY",
        `1 GBを確保しました。使用量は ${next} GB / 8 GB です。`,
      );
    }
  }

  function releaseMemory() {
    const next = Math.max(0, memoryUsage - 1);
    setMemoryUsage(next);
    if (next === memoryUsage) {
      addLog("MEMORY", "解放できるメモリがありません。");
    } else {
      addLog(
        "MEMORY",
        `1 GBを解放しました。使用量は ${next} GB / 8 GB です。`,
      );
    }
  }

  function createProcess() {
    const process: ProcessItem = {
      id: nextProcessId,
      name: `task-${nextProcessId}`,
      state: processes.some((item) => item.state === "実行中")
        ? "実行待ち"
        : "実行中",
    };
    setProcesses((current) => [...current, process]);
    setNextProcessId((current) => current + 1);
    addLog(
      "PROCESS",
      `PID ${process.id} を生成しました。現在の状態は「${process.state}」です。`,
    );
  }

  function changeProcessState(id: number) {
    const target = processes.find((process) => process.id === id);
    if (!target) return;
    const nextState =
      target.state === "実行中"
        ? "待機中"
        : target.state === "待機中"
          ? "実行待ち"
          : "実行中";
    const preempted =
      nextState === "実行中"
        ? processes.find((process) => process.state === "実行中")
        : undefined;
    setProcesses((current) =>
      current.map((process) => {
        if (process.id === id) return { ...process, state: nextState };
        if (process.id === preempted?.id) {
          return { ...process, state: "実行待ち" };
        }
        return process;
      }),
    );
    if (preempted) {
      addLog(
        "PROCESS",
        `PID ${preempted.id} を「実行待ち」へ戻し、CPUを PID ${id} に切り替えます（コンテキストスイッチ）。`,
      );
    }
    addLog(
      "PROCESS",
      `PID ${id} の状態を「${target.state}」から「${nextState}」へ変更しました。`,
    );
  }

  function terminateProcess(id: number) {
    setProcesses((current) =>
      current.filter((process) => process.id !== id),
    );
    addLog("PROCESS", `PID ${id} を終了し、一覧から削除しました。`);
  }

  function resetSimulator() {
    setCpuUsage(CPU_IDLE);
    setMemoryUsage(2);
    setProcesses([]);
    setServerSnapshot(null);
    setLogs([
      {
        id: Date.now(),
        time: new Date().toLocaleTimeString("ja-JP", { hour12: false }),
        type: "SYSTEM",
        message: "すべての状態を初期値に戻しました。",
      },
    ]);
  }

  async function runServerExperiment(experiment: "snapshot" | "cpu" | "memory") {
    setServerLoading(true);
    addLog(
      "SERVER",
      `${experiment === "snapshot" ? "GET" : "POST"} /api/system を送信しました。`,
    );

    try {
      const response = await fetch("/api/system", {
        method: experiment === "snapshot" ? "GET" : "POST",
        headers:
          experiment === "snapshot"
            ? undefined
            : { "Content-Type": "application/json" },
        body:
          experiment === "snapshot"
            ? undefined
            : JSON.stringify({ experiment }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error ?? "実験に失敗しました。");

      const snapshot = data.snapshot ?? data.result;
      setServerSnapshot(snapshot);

      if (experiment === "cpu") {
        addLog(
          "SERVER",
          `CPU計算が ${data.result.durationMs} ms で完了しました。同じNode.jsプロセスのPIDは ${snapshot.pid} です。`,
        );
      } else if (experiment === "memory") {
        addLog(
          "SERVER",
          `配列を確保し、ヒープ使用量が ${data.result.heapBeforeMb} MB から ${data.result.heapAfterMb} MB に変化しました。`,
        );
      } else {
        addLog(
          "SERVER",
          `Node.jsプロセス PID ${snapshot.pid} の実測値を取得しました。`,
        );
      }
    } catch (error) {
      addLog(
        "SERVER",
        error instanceof Error ? error.message : "サーバー実験に失敗しました。",
      );
    } finally {
      setServerLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <h1>コンピューター基礎シミュレーター</h1>
          <p>CPU・メモリ・プロセスを操作して、ログで動きを確認します。</p>
        </div>
        <button type="button" className="reset-button" onClick={resetSimulator}>
          初期化
        </button>
      </header>

      <div className="notice">
        これは学習用のシミュレーションです。実際の端末のCPUやメモリは操作しません。
      </div>

      <section className="control-grid" aria-label="シミュレーター操作">
        <article className="panel">
          <div className="panel-heading">
            <div>
              <span className="panel-number">01</span>
              <h2>CPU</h2>
            </div>
            <strong>{cpuUsage}%</strong>
          </div>
          <p>命令を計算する部品です。仕事が増えると使用率が上がります。</p>
          <div className="meter" aria-label={`CPU使用率 ${cpuUsage}%`}>
            <span style={{ width: `${cpuUsage}%` }} />
          </div>
          <div className="button-row">
            <button type="button" onClick={runCpuTask}>
              計算を実行
            </button>
            <button type="button" className="secondary" onClick={coolDownCpu}>
              タスクを終了
            </button>
          </div>
        </article>

        <article className="panel">
          <div className="panel-heading">
            <div>
              <span className="panel-number">02</span>
              <h2>メモリ</h2>
            </div>
            <strong>{memoryUsage} / 8 GB</strong>
          </div>
          <p>作業中のデータを一時的に置く場所です。確保と解放を試せます。</p>
          <div className="memory-blocks" aria-label={`メモリ使用量 ${memoryUsage} GB`}>
            {Array.from({ length: 8 }).map((_, index) => (
              <span key={index} className={index < memoryUsage ? "used" : ""} />
            ))}
          </div>
          <div className="button-row">
            <button type="button" onClick={allocateMemory}>
              1 GB 確保
            </button>
            <button type="button" className="secondary" onClick={releaseMemory}>
              1 GB 解放
            </button>
          </div>
        </article>

        <article className="panel process-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-number">03</span>
              <h2>プロセス</h2>
            </div>
            <strong>{processes.length} 件</strong>
          </div>
          <p>実行中のプログラムです。OSが状態と順番を管理します。</p>
          <button type="button" onClick={createProcess}>
            新しいプロセスを生成
          </button>

          <div className="process-list">
            {processes.length === 0 ? (
              <p className="empty-state">プロセスはありません。</p>
            ) : (
              processes.map((process) => (
                <div className="process-row" key={process.id}>
                  <div>
                    <strong>{process.name}</strong>
                    <span>PID {process.id}</span>
                  </div>
                  <button
                    type="button"
                    className={`state state-${process.state}`}
                    onClick={() => changeProcessState(process.id)}
                    title="クリックして次の状態へ"
                  >
                    {process.state}
                  </button>
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => terminateProcess(process.id)}
                    aria-label={`PID ${process.id} を終了`}
                  >
                    終了
                  </button>
                </div>
              ))
            )}
          </div>
        </article>
      </section>

      <section className="server-panel" aria-labelledby="server-heading">
        <div className="server-copy">
          <span>実際のNext.jsで確認</span>
          <h2 id="server-heading">Route HandlerとNode.js</h2>
          <p>
            下の操作は <code>/api/system</code> を呼び出します。シミュレーションではなく、
            このNext.jsサーバーのプロセスとメモリから値を取得します。
          </p>
          <div className="button-row">
            <button
              type="button"
              onClick={() => runServerExperiment("snapshot")}
              disabled={serverLoading}
            >
              サーバー状態を取得
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => runServerExperiment("cpu")}
              disabled={serverLoading}
            >
              CPU計算を実行
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => runServerExperiment("memory")}
              disabled={serverLoading}
            >
              メモリ確保を実行
            </button>
          </div>
        </div>
        <div className="server-values">
          {serverSnapshot ? (
            <dl>
              <div>
                <dt>PID</dt>
                <dd>{serverSnapshot.pid}</dd>
              </div>
              <div>
                <dt>Node.js</dt>
                <dd>{serverSnapshot.nodeVersion}</dd>
              </div>
              <div>
                <dt>CPUコア</dt>
                <dd>{serverSnapshot.cpuCores}</dd>
              </div>
              <div>
                <dt>ヒープ</dt>
                <dd>{serverSnapshot.heapUsedMb} MB</dd>
              </div>
              <div>
                <dt>RSS</dt>
                <dd>{serverSnapshot.rssMb} MB</dd>
              </div>
              <div>
                <dt>稼働時間</dt>
                <dd>{serverSnapshot.uptimeSeconds} 秒</dd>
              </div>
            </dl>
          ) : (
            <p>「サーバー状態を取得」を押すと、実測値を表示します。</p>
          )}
        </div>
      </section>

      <section className="log-panel" aria-labelledby="log-heading">
        <div className="log-header">
          <div>
            <h2 id="log-heading">操作ログ</h2>
            <p>上の操作による状態の変化を時系列で表示します。</p>
          </div>
          <button
            type="button"
            className="clear-button"
            onClick={() => setLogs([])}
            disabled={logs.length === 0}
          >
            ログを消去
          </button>
        </div>

        <div className="log-list" aria-live="polite">
          {logs.length === 0 ? (
            <p className="empty-log">ログはありません。</p>
          ) : (
            [...logs].reverse().map((log) => (
              <div className="log-row" key={log.id}>
                <time>{log.time}</time>
                <span className={`log-type type-${log.type.toLowerCase()}`}>
                  {log.type}
                </span>
                <p>{log.message}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
