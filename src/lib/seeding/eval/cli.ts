/* eslint-disable @typescript-eslint/no-unused-vars */
/**
 * Seeding harness eval.
 *
 *   npm run seeding:eval                       # live, OPENROUTER_API_KEY required
 *   npm run seeding:eval -- --mock             # offline, deterministic
 *   npm run seeding:eval -- --model google/gemma-4-31b-it:free --only saturn-return-career
 *
 * Writes a JSON report to .seeding-eval/ and exits non-zero when a fixture
 * fails the quality gate, so prompt/model changes can be compared run to run.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { EVAL_FIXTURES } from "./fixtures";
import { DEFAULT_THRESHOLDS, gate, scoreThread } from "./metrics";
import { MockLlmClient, OpenRouterClient, resolveModelChain } from "../harness/llm";
import { templatePersonaCards } from "../harness/personas";
import { collectThread } from "../harness/runThread";
import { HARNESS_PROMPT_VERSION } from "../harness/types";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : process.argv[i + 1];
}
const flag = (name: string) => process.argv.includes(`--${name}`);

async function main() {
  const mock = flag("mock") || !process.env.OPENROUTER_API_KEY;
  if (!flag("mock") && mock) console.warn("OPENROUTER_API_KEY not set — running in --mock mode.\n");
  const only = arg("only");
  const fixtures = EVAL_FIXTURES.filter((f) => !only || f.id === only);
  const personas = templatePersonaCards();

  const { chain, catalog } = mock ? { chain: ["mock"], catalog: null } : await resolveModelChain(arg("model"));
  console.log(`prompt ${HARNESS_PROMPT_VERSION}\nmodels ${chain.join(" → ")}\n`);

  const rows: Array<Record<string, unknown>> = [];
  let failedFixtures = 0;

  for (const fixture of fixtures) {
    const result = await collectThread({
      context: fixture.context,
      personas,
      count: Number(arg("count")) || fixture.count,
      maxDepth: fixture.maxDepth,
      concurrency: Number(arg("concurrency")) || 3,
      seed: `eval:${fixture.id}`,
      createClient: (onTrace) =>
        mock
          ? new MockLlmClient(onTrace)
          : new OpenRouterClient({ apiKey: process.env.OPENROUTER_API_KEY!, chain, catalog, onTrace }),
    });

    const metrics = scoreThread(result.plan, result.replies, result.summary);
    const failures = result.error ? [`run error: ${result.error}`] : gate(metrics, DEFAULT_THRESHOLDS, { textQuality: !mock });
    if (failures.length) failedFixtures++;
    rows.push({ fixture: fixture.id, metrics, failures, replies: result.replies.map((r) => ({ author: r.authorName, parent: r.parentRef, stance: r.plan.stance, model: r.model, issues: r.qualityIssues, content: r.content })) });

    console.log(`${failures.length ? "✗" : "✓"} ${fixture.id}`);
    console.log(
      `   ${metrics.generated}/${result.plan.length} replies · authors ${metrics.distinctAuthorRatio.toFixed(2)} · nested ${metrics.nestedShare.toFixed(2)} · stances ${metrics.stanceDiversity.toFixed(2)} · maxSim ${metrics.maxPairSimilarity.toFixed(2)} · AI-tells ${metrics.aiTellRate.toFixed(2)} · lenCV ${metrics.lengthCv.toFixed(2)} · regen ${metrics.regenRate.toFixed(2)}`,
    );
    console.log(`   ${(metrics.durationMs / 1000).toFixed(1)}s · ${metrics.llmCalls} calls · $${metrics.costUsd.toFixed(4)}`);
    for (const failure of failures) console.log(`   - ${failure}`);
    if (flag("verbose")) {
      for (const r of result.replies) console.log(`     ${r.parentRef ? "  ↳" : "•"} ${r.authorName} [${r.plan.stance}]: ${r.content}`);
      for (const f of result.failures) console.log(`     ✗ ${f.ref}: ${f.error}`);
    }
  }

  const dir = join(process.cwd(), ".seeding-eval");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${new Date().toISOString().replace(/[:.]/g, "-")}${mock ? "-mock" : ""}.json`);
  writeFileSync(file, JSON.stringify({ promptVersion: HARNESS_PROMPT_VERSION, chain, thresholds: DEFAULT_THRESHOLDS, results: rows }, null, 2));
  console.log(`\nreport ${file}`);
  process.exit(failedFixtures ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
