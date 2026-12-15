import React, { useMemo, useState } from 'react';
import { Check, Copy, Image as ImageIcon, Moon, Play, RotateCcw, Sun, Type } from 'lucide-react';
import { useHub } from '../context/HubContext';
import { aiProviderRegistry } from '../services/aiProvider';

const TEXT_PRESETS = [
  {
    id: 'release-brief',
    label: 'Product Release Brief',
    prompt:
      'Summarize the launch of a collaborative team knowledge directory in three concrete sections: Problem Solved, Key Workflow Improvements, and Rollout Checklist.',
    sampleResponse: `### 1. Problem Solved
Engineering and design teams lose hours re-evaluating AI software across scattered spreadsheets. Centralizing vetted listings with clear pricing tiers removes duplicate trials.

### 2. Key Workflow Improvements
- Standardized Prompt Structuring templates cut onboarding time for new writers.
- Pre-deployment token budgeting prevents unexpected inference overages.
- Peer ratings highlight practical strengths and constraints before procurement.

### 3. Rollout Checklist
1. Publish initial eight-category directory baseline.
2. Assign workspace admins to audit new tool submissions weekly.
3. Connect server-side API adapter once cloud authentication is enabled.`,
  },
  {
    id: 'code-review',
    label: 'Technical Spec Review',
    prompt:
      'Review a modular AI provider adapter pattern that separates client utilities from future /api/* server proxy routes.',
    sampleResponse: `### Architecture Assessment
Separating \`AIProviderAdapter\` implementations keeps UI components decoupled from transport details.

**Strengths**
- Zero credentials or API keys stored in browser bundles.
- Deterministic local utilities execute instantaneously with no network latency.
- Swapping in a server-side proxy requires changing only the registered adapter instance.

**Recommended Next Checks**
- Enforce schema validation on server proxy payloads before forwarding requests.
- Add per-user rate limiting once authentication middleware is active.`,
  },
  {
    id: 'lesson-outline',
    label: 'Workshop Lesson Outline',
    prompt:
      'Create a 45-minute team workshop agenda teaching non-technical staff how to evaluate AI tools safely.',
    sampleResponse: `### 45-Minute Team Workshop Agenda
- **00–10 min · Tool Taxonomy**: Distinguish deterministic browser utilities from external generative platforms.
- **10–25 min · Hands-On Exercise**: Build a reusable prompt template with explicit constraints and variables.
- **25–35 min · Cost & Privacy Check**: Estimate token footprints and review data-handling policies.
- **35–45 min · Team Standards**: Agree on review criteria and shared bookmark lists.`,
  },
];

const IMAGE_STYLES = [
  {
    id: 'architectural',
    label: 'Architectural Daylight',
    palette: ['#0f172a', '#334155', '#94a3b8', '#e2e8f0'],
    lighting: 'Crisp morning window shadows, neutral travertine & slate textures',
  },
  {
    id: 'studio',
    label: 'Studio Minimalist',
    palette: ['#18181b', '#52525b', '#d4d4d8', '#fafafa'],
    lighting: 'Soft diffused overhead softbox, matte anodized surfaces',
  },
  {
    id: 'documentary',
    label: 'Editorial Documentary',
    palette: ['#1e293b', '#475569', '#cbd5e1', '#f8fafc'],
    lighting: 'Natural 35mm depth of field, muted neutral color grading',
  },
  {
    id: 'isometric',
    label: 'Technical Isometric',
    palette: ['#0f172a', '#1d4ed8', '#60a5fa', '#eff6ff'],
    lighting: 'Precision orthographic grid, cool metallic rim highlights',
  },
];

export const PlaygroundPage: React.FC = () => {
  const { theme, toggleTheme, showToast } = useHub();
  const [activeMode, setActiveMode] = useState<'text' | 'image'>('text');

  // Text Sandbox State
  const [selectedPresetId, setSelectedPresetId] = useState(TEXT_PRESETS[0].id);
  const [persona, setPersona] = useState('Editorial Strategist');
  const [temperature, setTemperature] = useState(0.4);
  const [maxTokens, setMaxTokens] = useState(320);
  const [textPrompt, setTextPrompt] = useState(TEXT_PRESETS[0].prompt);
  const [textOutput, setTextOutput] = useState(TEXT_PRESETS[0].sampleResponse);
  const [isSimulatingText, setIsSimulatingText] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // Image Sandbox State
  const [imagePrompt, setImagePrompt] = useState(
    'Minimalist industrial workstation with matte aluminum laptop, concrete desk surface, architectural daylight shadows'
  );
  const [negativePrompt, setNegativePrompt] = useState('neon glow, glossy plastic, clutter, text overlays');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '4:3' | '1:1' | '3:4'>('16:9');
  const [imageStyleId, setImageStyleId] = useState(IMAGE_STYLES[0].id);
  const [seed, setSeed] = useState(4092);
  const [generatedSpecHash, setGeneratedSpecHash] = useState(4092);

  const selectedStyle = useMemo(
    () => IMAGE_STYLES.find((s) => s.id === imageStyleId) ?? IMAGE_STYLES[0],
    [imageStyleId]
  );

  const handleSelectPreset = (presetId: string) => {
    const preset = TEXT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSelectedPresetId(preset.id);
    setTextPrompt(preset.prompt);
    setTextOutput(preset.sampleResponse);
  };

  const handleRunTextSimulation = async () => {
    if (!textPrompt.trim()) {
      showToast('Enter a prompt to test in the local sandbox', 'error');
      return;
    }
    setIsSimulatingText(true);
    await aiProviderRegistry.local.execute({
      utilityId: 'playground-text-mock',
      input: { prompt: textPrompt, persona, temperature, maxTokens },
    });

    const matchedPreset = TEXT_PRESETS.find(
      (p) => p.prompt.trim().toLowerCase() === textPrompt.trim().toLowerCase()
    );

    const simulated = matchedPreset
      ? matchedPreset.sampleResponse
      : [
          `### Local Sandbox Mock Output (${persona})`,
          `Prompt received (${textPrompt.trim().length} characters · Temp ${temperature.toFixed(1)} · Limit ${maxTokens} tokens):`,
          `> "${textPrompt.trim()}"`,
          `#### Structured Draft Outline`,
          `1. **Core Thesis**: Frame the objective in direct, verifiable language tailored to the ${persona} perspective.`,
          `2. **Execution Steps**: Break requirements into deterministic milestones before introducing external model dependencies.`,
          `3. **Verification**: Confirm output formatting, tone, and factual grounding prior to publishing.`,
          `*(Simulated response generated locally. Connect a live model via the modular server adapter when ready.)*`,
        ].join('\n\n');

    window.setTimeout(() => {
      setTextOutput(simulated);
      setIsSimulatingText(false);
    }, 260);
  };

  const handleCopyTextOutput = async () => {
    try {
      await navigator.clipboard.writeText(textOutput);
      setCopiedText(true);
      showToast('Copied sandbox output', 'success');
      window.setTimeout(() => setCopiedText(false), 1600);
    } catch {
      showToast('Copy unavailable in this browser context', 'error');
    }
  };

  const handleGenerateImageSpec = async () => {
    if (!imagePrompt.trim()) {
      showToast('Enter an image prompt to compose a local concept preview', 'error');
      return;
    }
    await aiProviderRegistry.local.execute({
      utilityId: 'playground-image-mock',
      input: { imagePrompt, aspectRatio, style: selectedStyle.label, seed },
    });
    const hash = imagePrompt
      .split('')
      .reduce((acc, ch) => acc + ch.charCodeAt(0), seed);
    setGeneratedSpecHash(hash);
    showToast('Updated local image prompt specification & composition preview', 'success');
  };

  const compiledImageSpec = useMemo(() => {
    return `${imagePrompt.trim()} — Style: ${selectedStyle.label} (${selectedStyle.lighting}) — Aspect Ratio: ${aspectRatio} — Exclude: ${negativePrompt.trim() || 'none'} — Seed: ${seed}`;
  }, [imagePrompt, selectedStyle, aspectRatio, negativePrompt, seed]);

  const aspectBoxClass =
    aspectRatio === '16:9'
      ? 'aspect-video'
      : aspectRatio === '4:3'
        ? 'aspect-[4/3]'
        : aspectRatio === '1:1'
          ? 'aspect-square max-w-md mx-auto'
          : 'aspect-[3/4] max-w-sm mx-auto';

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-slate-50 py-10 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              Local Preview Sandbox · Simulated Responses (No Paid API Required)
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Interactive AI Playground
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Test text generation prompts and image art-direction specs locally using deterministic
              mock responses before connecting live server-side APIs.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setActiveMode('text')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  activeMode === 'text'
                    ? 'bg-slate-900 text-white dark:bg-blue-500'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Type className="h-3.5 w-3.5" aria-hidden="true" />
                Text Generation
              </button>
              <button
                type="button"
                onClick={() => setActiveMode('image')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  activeMode === 'image'
                    ? 'bg-slate-900 text-white dark:bg-blue-500'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Image Prompting
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light or Dark mode"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Text Generation Sandbox */}
        {activeMode === 'text' ? (
          <div className="mt-7 grid gap-6 lg:grid-cols-12">
            {/* Controls Column */}
            <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Sample Prompt Presets
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {TEXT_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        selectedPresetId === preset.id
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    System Persona
                  </label>
                  <select
                    value={persona}
                    onChange={(e) => setPersona(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="Editorial Strategist">Editorial Strategist</option>
                    <option value="Staff Software Architect">Staff Software Architect</option>
                    <option value="Curriculum Designer">Curriculum Designer</option>
                    <option value="Operations Analyst">Operations Analyst</option>
                  </select>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">Max Tokens</span>
                    <span className="font-mono text-slate-500 tabular-nums">{maxTokens}</span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={1000}
                    step={20}
                    value={maxTokens}
                    onChange={(e) => setMaxTokens(Number(e.target.value))}
                    className="mt-2 w-full accent-blue-600"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Temperature (Variation)
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {temperature.toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={temperature}
                  onChange={(e) => setTemperature(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Prompt Input
                </label>
                <textarea
                  rows={5}
                  value={textPrompt}
                  onChange={(e) => setTextPrompt(e.target.value)}
                  placeholder="Enter a prompt to test locally..."
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleRunTextSimulation}
                  disabled={isSimulatingText}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-600"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  {isSimulatingText ? 'Simulating...' : 'Run Local Mock'}
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectPreset(TEXT_PRESETS[0].id)}
                  aria-label="Reset text sandbox"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Output Column */}
            <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5 dark:border-slate-800">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Mock Response Preview
                  </h2>
                  <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    Simulated local output · {textOutput.split(/\s+/).length} words · ~
                    {Math.ceil(textOutput.length / 4)} tokens
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyTextOutput}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {copiedText ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedText ? 'Copied' : 'Copy Output'}
                </button>
              </div>

              <pre className="mt-4 flex-1 whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                {textOutput}
              </pre>
            </div>
          </div>
        ) : (
          /* Image Prompting Sandbox */
          <div className="mt-7 grid gap-6 lg:grid-cols-12">
            <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Visual Subject & Scene Prompt
                </label>
                <textarea
                  rows={4}
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  placeholder="Describe subject, material, lighting, and camera angle..."
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Art Direction & Lighting Style
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {IMAGE_STYLES.map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setImageStyleId(style.id)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        imageStyleId === style.id
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                      }`}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Aspect Ratio
                  </label>
                  <select
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value as '16:9' | '4:3' | '1:1' | '3:4')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="16:9">16:9 Landscape</option>
                    <option value="4:3">4:3 Editorial Card</option>
                    <option value="1:1">1:1 Square</option>
                    <option value="3:4">3:4 Portrait</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Composition Seed
                  </label>
                  <input
                    type="number"
                    value={seed}
                    onChange={(e) => setSeed(Number(e.target.value) || 1)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Negative Prompt (Exclusions)
                </label>
                <input
                  type="text"
                  value={negativePrompt}
                  onChange={(e) => setNegativePrompt(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <button
                type="button"
                onClick={handleGenerateImageSpec}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Preview Composition & Spec
              </button>
            </div>

            {/* Image Preview & Spec Output */}
            <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5 dark:border-slate-800">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Local Frame Composition Preview
                  </h2>
                  <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    Mock visual study ({aspectRatio} · {selectedStyle.label} · Seed {seed})
                  </p>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(compiledImageSpec);
                      showToast('Copied compiled image prompt', 'success');
                    } catch {
                      showToast('Copy failed', 'error');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Prompt Spec
                </button>
              </div>

              {/* Procedural SVG Architectural Frame Preview (Zero external network dependency, honest mock visual) */}
              <div className="mt-4">
                <div
                  className={`relative w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 ${aspectBoxClass}`}
                >
                  <svg
                    viewBox="0 0 800 450"
                    className="h-full w-full"
                    role="img"
                    aria-label="Procedural architectural composition preview for image prompt"
                  >
                    <defs>
                      <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor={selectedStyle.palette[0]} />
                        <stop offset="100%" stopColor={selectedStyle.palette[1]} />
                      </linearGradient>
                    </defs>
                    <rect width="800" height="450" fill="url(#bgGrad)" />
                    {/* Rule-of-thirds architectural grid */}
                    <g stroke={selectedStyle.palette[2]} strokeOpacity="0.22" strokeWidth="1">
                      <line x1="266" y1="0" x2="266" y2="450" />
                      <line x1="533" y1="0" x2="533" y2="450" />
                      <line x1="0" y1="150" x2="800" y2="150" />
                      <line x1="0" y1="300" x2="800" y2="300" />
                    </g>
                    {/* Seeded geometric focal forms */}
                    <circle
                      cx={220 + (generatedSpecHash % 360)}
                      cy={160 + (generatedSpecHash % 130)}
                      r={70 + (generatedSpecHash % 40)}
                      fill={selectedStyle.palette[2]}
                      fillOpacity="0.25"
                    />
                    <rect
                      x={180 + (generatedSpecHash % 240)}
                      y={120 + (generatedSpecHash % 90)}
                      width="240"
                      height="150"
                      rx="6"
                      fill="none"
                      stroke={selectedStyle.palette[3]}
                      strokeOpacity="0.7"
                      strokeWidth="1.5"
                    />
                    <path
                      d={`M 0 380 L ${280 + (generatedSpecHash % 140)} 240 L 800 360 L 800 450 L 0 450 Z`}
                      fill={selectedStyle.palette[3]}
                      fillOpacity="0.12"
                    />
                  </svg>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 text-white">
                    <p className="text-xs font-medium text-slate-200">
                      Local Composition Mock · Wire live image API in src/services/aiProvider.ts
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Compiled Art-Direction Prompt
                </p>
                <p className="mt-1 font-mono text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {compiledImageSpec}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
