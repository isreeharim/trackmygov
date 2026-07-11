import { useState } from 'react';
import { adminApi } from '../../api/index.js';
import AdminNav from '../../components/AdminNav.jsx';

const SUGGESTIONS = [
  { label: 'Add Goa State', prompt: 'Add a new State named Goa in India. Capital is Panaji.' },
  { label: 'Add Representative', prompt: 'Create a representative named Dr. Ramesh Kumar with position "Chief Medical Officer" under Kerala State.' },
  { label: 'Update Mayor', prompt: 'Update the representative "M. Anilkumar" and change their party to Independent.' },
  { label: 'Delete Local Body', prompt: 'Delete Aluva Municipality from the database.' }
];

const MODELS = [
  { id: 'openrouter/free', label: 'OpenRouter Auto (Free - Recommended)' },
  { id: 'nvidia/nemotron-3-ultra-550b-a55b:free', label: 'Nvidia Nemotron 550B (Free)' },
  { id: 'openai/gpt-oss-120b:free', label: 'OpenAI GPT OSS 120B (Free)' },
  { id: 'tencent/hy3:free', label: 'Tencent Hunyuan 3 (Free)' },
  { id: 'google/gemma-4-31b-it:free', label: 'Google Gemma 4 31B (Free)' }
];

const AIConsole = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleRunCommand = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await adminApi.aiAssistant(prompt, selectedModel);
      setResult(response);
    } catch (err) {
      setError(err.message || 'AI Command execution failed.');
    } finally {
      setLoading(false);
    }
  };
  const formatError = (errString) => {
    try {
      if (errString.includes('{')) {
        const startIdx = errString.indexOf('{');
        const jsonStr = errString.substring(startIdx);
        const parsed = JSON.parse(jsonStr);
        if (parsed.error?.message) {
          return parsed.error.message;
        }
      }
    } catch (e) {
      // ignore
    }
    return errString;
  };
  return (
    <div>
      <AdminNav />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Input Console */}
        <div className="card p-5 lg:col-span-2 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">AI Database Assistant</h2>
            <p className="text-sm text-slate-500">
              Type actions in natural language. The selected AI model will analyze your query, check schemas, resolve parent IDs, and automatically execute the database operations.
            </p>
          </div>

          {/* Model Switcher Buttons */}
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Select AI Model</label>
            <div className="flex flex-wrap gap-2">
              {MODELS.map((m) => {
                const isActive = selectedModel === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setSelectedModel(m.id)}
                    className={`flex-1 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-all text-left sm:text-center ${
                      isActive
                        ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-sm'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                    type="button"
                    disabled={loading}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleRunCommand} className="space-y-4">
            <div>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={4}
                className="input w-full font-mono text-sm leading-relaxed"
                placeholder="e.g. Add Goa state in India. Then create a health department for Goa."
                disabled={loading}
              />
            </div>

            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-400">⚡ Powered by OpenRouter</span>
              <button
                type="submit"
                className="btn-primary flex items-center gap-2 px-5 py-2"
                disabled={loading || !prompt.trim()}
              >
                {loading ? 'Running AI Agent...' : 'Execute Command'}
              </button>
            </div>
          </form>

          {/* Prompt Suggestions */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Suggestions</h3>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s.label}
                  onClick={() => setPrompt(s.prompt)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100"
                  type="button"
                  disabled={loading}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Console Execution Logs */}
        <div className="card bg-slate-900 border-slate-800 text-slate-200 p-5 font-mono text-sm min-h-[300px] flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Execution Log</span>
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5">
            {loading && (
              <div className="flex items-center gap-2 text-brand-400">
                <span className="animate-pulse">●</span>
                <span>OpenRouter parsing prompt and resolving schema parents...</span>
              </div>
            )}

            {error && (
              <div className="text-rose-400 space-y-1">
                <span>[ERROR] {formatError(error)}</span>
                {error.includes('429') && (
                  <p className="text-xs text-amber-400 mt-1 italic">
                    Tip: Free OpenRouter models are heavily rate-limited under shared keys. Try executing the command again in a few seconds, or switch to another free model.
                  </p>
                )}
              </div>
            )}

            {!loading && !result && !error && (
              <div className="text-slate-500 italic">
                Ready for AI command...
              </div>
            )}

            {result && (
              <div className="space-y-2">
                <div className="text-emerald-400">
                  <span>✔ AI parsed request into {result.actionsPlanned} action(s).</span>
                </div>
                {result.executionLog.length === 0 ? (
                  <div className="text-slate-500 italic">[No operations executed]</div>
                ) : (
                  result.executionLog.map((log, idx) => (
                    <div key={idx} className={log.success ? 'text-slate-300' : 'text-rose-400'}>
                      <span>
                        {log.success ? '▶ [OK] ' : '✖ [FAIL] '}
                        {log.message}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIConsole;
