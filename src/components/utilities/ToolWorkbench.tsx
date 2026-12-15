import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import { aiProviderRegistry } from '../../services/aiProvider';
import { useHub } from '../../context/HubContext';

interface ToolWorkbenchProps {
  utilityKey: 'prompt-workbench' | 'token-estimator' | 'readability-analyzer';
  onInteract?: () => void;
}

export const ToolWorkbench: React.FC<ToolWorkbenchProps> = ({ utilityKey, onInteract }) => {
  if (utilityKey === 'prompt-workbench') {
    return <PromptWorkbench onInteract={onInteract} />;
  }
  if (utilityKey === 'token-estimator') {
    return <TokenEstimator onInteract={onInteract} />;
  }
  return <ReadabilityAnalyzer onInteract={onInteract} />;
};

const PromptWorkbench: React.FC<{ onInteract?: () => void }> = ({ onInteract }) => {
  const { showToast } = useHub();
  const [role, setRole] = useState('Senior Product Strategist');
  const [objective, setObjective] = useState(
    'Draft a concise launch readiness brief for {{product_name}} aimed at {{audience}}.'
  );
  const [constraints, setConstraints] = useState(
    'Use concrete metrics, avoid marketing buzzwords, and stay under 300 words.'
  );
  const [outputFormat, setOutputFormat] = useState('Markdown with 3 bullet sections');
  const [variableValues, setVariableValues] = useState<Record<string, string>>({
    product_name: 'AI TOOLS HUB',
    audience: 'Engineering & Design Leads',
  });
  const [copied, setCopied] = useState(false);

  const detectedVariables = useMemo(() => {
    const combined = `${role} ${objective} ${constraints} ${outputFormat}`;
    const matches = Array.from(combined.matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g)).map((m) => m[1]);
    return Array.from(new Set(matches));
  }, [role, objective, constraints, outputFormat]);

  const compiledPrompt = useMemo(() => {
    const interpolate = (text: string) =>
      text.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (_, key: string) => {
        const val = variableValues[key]?.trim();
        return val ? val : `{{${key}}}`;
      });

    return [
      `# Role\n${interpolate(role)}`,
      `# Objective\n${interpolate(objective)}`,
      `# Constraints\n${interpolate(constraints)}`,
      `# Output Format\n${interpolate(outputFormat)}`,
    ].join('\n\n');
  }, [role, objective, constraints, outputFormat, variableValues]);

  const handleCopy = async () => {
    onInteract?.();
    await aiProviderRegistry.local.execute({
      utilityId: 'prompt-workbench',
      input: { compiledPrompt },
    });
    try {
      await navigator.clipboard.writeText(compiledPrompt);
      setCopied(true);
      showToast('Compiled prompt copied to clipboard', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Copy failed — select and copy from the preview pane', 'error');
    }
  };

  const handleDownload = () => {
    onInteract?.();
    const blob = new Blob([compiledPrompt], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'structured-prompt.md';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded structured-prompt.md', 'success');
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/60 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Interactive Prompt Structuring Workbench
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Working browser utility · Runs locally with zero API calls
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy Markdown'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export .md
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              System Role
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Objective (supports {'{{variable}}'} placeholders)
            </label>
            <textarea
              rows={3}
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Constraints
            </label>
            <textarea
              rows={2}
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Output Format
            </label>
            <input
              type="text"
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          {detectedVariables.length > 0 && (
            <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
              <p className="mb-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                Detected Template Variables
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {detectedVariables.map((variable) => (
                  <div key={variable}>
                    <label className="mb-1 block font-mono text-xs text-slate-500 dark:text-slate-400">
                      {`{{${variable}}}`}
                    </label>
                    <input
                      type="text"
                      value={variableValues[variable] ?? ''}
                      onChange={(e) =>
                        setVariableValues((prev) => ({ ...prev, [variable]: e.target.value }))
                      }
                      placeholder={`Value for ${variable}`}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="mb-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Compiled Prompt Preview
            </span>
            <span className="font-mono tabular-nums">
              {compiledPrompt.length} chars · ~{Math.ceil(compiledPrompt.length / 4)} tokens
            </span>
          </div>
          <pre className="flex-1 whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-4 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
            {compiledPrompt}
          </pre>
        </div>
      </div>
    </div>
  );
};

const MODEL_PRICING_TIERS = [
  { name: 'Lightweight / Flash Tier', inputPerMillion: 0.1, outputPerMillion: 0.4 },
  { name: 'Standard / Pro Tier', inputPerMillion: 1.25, outputPerMillion: 5.0 },
  { name: 'Frontier / Reasoning Tier', inputPerMillion: 3.0, outputPerMillion: 15.0 },
];

const TokenEstimator: React.FC<{ onInteract?: () => void }> = ({ onInteract }) => {
  const [sampleText, setSampleText] = useState(
    'Summarize the quarterly product engineering roadmap into five actionable milestones, flagging dependency risks and owner teams for each item.'
  );
  const [expectedOutputTokens, setExpectedOutputTokens] = useState(450);
  const [monthlyRequests, setMonthlyRequests] = useState(10000);

  const metrics = useMemo(() => {
    const trimmed = sampleText.trim();
    const characters = sampleText.length;
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const estimatedInputTokens = trimmed ? Math.max(1, Math.ceil(characters / 4)) : 0;
    return { characters, words, estimatedInputTokens };
  }, [sampleText]);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/60 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Interactive Token & Monthly Cost Estimator
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Working browser utility · BPE approximation (~4 chars/token) computed locally
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSampleText('');
            onInteract?.();
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear Text
        </button>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Prompt / Context Payload
          </label>
          <textarea
            rows={6}
            value={sampleText}
            onChange={(e) => {
              setSampleText(e.target.value);
              onInteract?.();
            }}
            placeholder="Paste sample prompt or document excerpt..."
            className="w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Expected Output Tokens
              </label>
              <input
                type="number"
                min={0}
                step={50}
                value={expectedOutputTokens}
                onChange={(e) => setExpectedOutputTokens(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Monthly Requests
              </label>
              <input
                type="number"
                min={1}
                step={1000}
                value={monthlyRequests}
                onChange={(e) => setMonthlyRequests(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-3 divide-x divide-slate-200 rounded-lg border border-slate-200 bg-white py-3 text-center dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Input Tokens</p>
              <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-white">
                {metrics.estimatedInputTokens.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Words</p>
              <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-white">
                {metrics.words.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Characters</p>
              <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-white">
                {metrics.characters.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-3.5 py-2.5 font-medium">Reference Tier</th>
                  <th className="px-3.5 py-2.5 text-right font-medium">Per 1K Calls</th>
                  <th className="px-3.5 py-2.5 text-right font-medium">Monthly Est.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {MODEL_PRICING_TIERS.map((tier) => {
                  const perRequest =
                    (metrics.estimatedInputTokens / 1_000_000) * tier.inputPerMillion +
                    (expectedOutputTokens / 1_000_000) * tier.outputPerMillion;
                  const perThousand = perRequest * 1000;
                  const monthly = perRequest * monthlyRequests;
                  return (
                    <tr key={tier.name}>
                      <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                        {tier.name}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono text-slate-600 tabular-nums dark:text-slate-300">
                        ${perThousand.toFixed(3)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                        ${monthly.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const HEDGE_WORDS = ['very', 'really', 'just', 'basically', 'actually', 'simply', 'utilize', 'leverage'];

function countSyllables(word: string): number {
  const cleaned = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!cleaned) return 0;
  if (cleaned.length <= 3) return 1;
  const trimmed = cleaned.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

const ReadabilityAnalyzer: React.FC<{ onInteract?: () => void }> = ({ onInteract }) => {
  const [draft, setDraft] = useState(
    'Clear technical writing removes guesswork for engineering teams. Short sentences carry complex specifications cleanly, while excessive filler slows down critical decisions during product reviews.'
  );

  const analysis = useMemo(() => {
    const trimmed = draft.trim();
    if (!trimmed) {
      return {
        words: 0,
        sentences: 0,
        avgWordsPerSentence: 0,
        readingEase: 0,
        gradeLevel: 0,
        readingMinutes: 0,
        foundHedges: [] as string[],
      };
    }

    const wordsList = trimmed.split(/\s+/).filter(Boolean);
    const sentencesList = trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0);
    const wordCount = wordsList.length;
    const sentenceCount = Math.max(1, sentencesList.length);
    const syllables = wordsList.reduce((acc, w) => acc + countSyllables(w), 0);

    const avgSentence = wordCount / sentenceCount;
    const avgSyllables = syllables / Math.max(1, wordCount);
    const readingEase = Math.max(
      0,
      Math.min(100, Math.round(206.835 - 1.015 * avgSentence - 84.6 * avgSyllables))
    );
    const gradeLevel = Math.max(
      1,
      Number((0.39 * avgSentence + 11.8 * avgSyllables - 15.59).toFixed(1))
    );

    const lowerWords = wordsList.map((w) => w.toLowerCase().replace(/[^a-z]/g, ''));
    const foundHedges = HEDGE_WORDS.filter((hw) => lowerWords.includes(hw));

    return {
      words: wordCount,
      sentences: sentenceCount,
      avgWordsPerSentence: Number(avgSentence.toFixed(1)),
      readingEase,
      gradeLevel,
      readingMinutes: Math.max(1, Math.ceil(wordCount / 220)),
      foundHedges,
    };
  }, [draft]);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/60 sm:p-6">
      <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Interactive Copy Readability Analyzer
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Working browser utility · Flesch-Kincaid clarity & filler inspection
        </p>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Draft Copy
          </label>
          <textarea
            rows={7}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              onInteract?.();
            }}
            placeholder="Paste your article, documentation, or product copy..."
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-950">
              <p className="text-xs text-slate-500 dark:text-slate-400">Flesch Reading Ease</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
                {analysis.readingEase}
                <span className="ml-1 text-xs font-normal text-slate-400">/ 100</span>
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-950">
              <p className="text-xs text-slate-500 dark:text-slate-400">Grade Level</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
                {analysis.gradeLevel}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-slate-200 rounded-lg border border-slate-200 bg-white py-3 text-center dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Words</p>
              <p className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-white">
                {analysis.words}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Avg Words / Sent</p>
              <p className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-white">
                {analysis.avgWordsPerSentence}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Read Time</p>
              <p className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-white">
                {analysis.readingMinutes} min
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950">
            <p className="font-medium text-slate-800 dark:text-slate-200">Filler & Hedge Check</p>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              {analysis.foundHedges.length === 0
                ? 'No common filler words detected in this draft.'
                : `Detected hedge or filler words: ${analysis.foundHedges.join(', ')}.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
