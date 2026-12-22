import os from "node:os";

function snapshot() {
  const memory = process.memoryUsage();

  return {
    pid: process.pid,
    uptimeSeconds: Math.round(process.uptime()),
    cpuCores: os.cpus().length,
    heapUsedMb: Math.round((memory.heapUsed / 1024 / 1024) * 10) / 10,
    rssMb: Math.round((memory.rss / 1024 / 1024) * 10) / 10,
    nodeVersion: process.version,
  };
}

export async function GET() {
  return Response.json({
    experiment: "snapshot",
    result: snapshot(),
    explanation:
      "Route Handlerを実行しているNode.jsプロセスから、実際の値を取得しました。",
  });
}

export async function POST(request: Request) {
  const body = (await request.json()) as { experiment?: string };

  if (body.experiment === "cpu") {
    const startedAt = performance.now();
    let checksum = 0;
    for (let index = 0; index < 2_000_000; index += 1) {
      checksum = (checksum + Math.sqrt(index)) % 100_000;
    }
    const durationMs = Math.round((performance.now() - startedAt) * 10) / 10;

    return Response.json({
      experiment: "cpu",
      result: { durationMs, checksum: Math.round(checksum) },
      snapshot: snapshot(),
      explanation:
        "Route Handlerのメインスレッドで計算しました。計算中は同じスレッドのほかのJavaScript処理が待ちます。",
    });
  }

  if (body.experiment === "memory") {
    const beforeMb = process.memoryUsage().heapUsed / 1024 / 1024;
    const values = new Array(250_000).fill("nextjs-memory-lab");
    const afterMb = process.memoryUsage().heapUsed / 1024 / 1024;

    return Response.json({
      experiment: "memory",
      result: {
        allocatedItems: values.length,
        heapBeforeMb: Math.round(beforeMb * 10) / 10,
        heapAfterMb: Math.round(afterMb * 10) / 10,
      },
      snapshot: snapshot(),
      explanation:
        "1回のリクエスト内で配列を確保しました。処理後は参照がなくなり、後でガベージコレクションの対象になります。",
    });
  }

  return Response.json(
    { error: "対応していない実験です。" },
    { status: 400 },
  );
}
