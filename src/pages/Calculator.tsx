import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calculator as CalcIcon } from 'lucide-react';

const STATES = ['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming'];

function calcGrant(state: string, income: string, employment: string, housing: string, dependents: number, size: number) {
  let base = 75000;
  if (income === '$0 – $25,000') base += 40000;
  else if (income === '$25,000 – $50,000') base += 25000;
  else if (income === '$50,000 – $75,000') base += 10000;
  if (employment === 'Unemployed') base += 20000;
  if (employment === 'Disabled') base += 30000;
  if (housing === 'Homeless') base += 35000;
  if (housing === 'Rent') base += 10000;
  base += dependents * 5000;
  base += (size - 1) * 8000;
  const score = Math.min(98, Math.max(55, Math.floor(60 + (base - 75000) / 3000)));
  const low = Math.floor(base * 0.85 / 1000) * 1000;
  const high = Math.floor(base * 1.15 / 1000) * 1000;
  return { low, high, score };
}

export default function Calculator() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ state: '', income: '', employment: '', housing: '', dependents: 1, size: 1 });
  const result = form.state && form.income && form.employment && form.housing
    ? calcGrant(form.state, form.income, form.employment, form.housing, form.dependents, form.size)
    : null;

  const set = (k: string, v: any) => setForm(prev => ({ ...prev, [k]: v }));
  const sel = (k: string, opts: string[]) => (
    <select value={(form as any)[k]} onChange={e => set(k, e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-600 text-sm bg-white dark:bg-slate-700 dark:text-white outline-none focus:border-cyan-500">
      <option value="">Select...</option>
      {opts.map(o => <option key={o}>{o}</option>)}
    </select>
  );

  return (
    <div className="min-h-screen px-4 py-6 overflow-x-hidden page-bg">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/')} className="p-2 hover:bg-white/50 dark:hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2"><CalcIcon className="w-5 h-5 text-cyan-700" /> Grant Calculator</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Estimate your grant amount instantly</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 mb-5">
          <div className="space-y-4">
            <div><label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1">State</label>{sel('state', STATES)}</div>
            <div><label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1">Annual Household Income</label>{sel('income', ['$0 – $25,000','$25,000 – $50,000','$50,000 – $75,000','$75,000 – $100,000','$100,000+'])}</div>
            <div><label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1">Employment Status</label>{sel('employment', ['Employed','Self-Employed','Unemployed','Retired','Disabled'])}</div>
            <div><label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1">Housing Status</label>{sel('housing', ['Own','Rent','Living with Family','Homeless'])}</div>
            <div>
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1">Household Size: <span className="text-cyan-700">{form.size}</span></label>
              <input type="range" min="1" max="10" value={form.size} onChange={e => set('size', +e.target.value)} className="w-full accent-cyan-700" />
              <div className="flex justify-between text-xs text-slate-400 mt-1"><span>1</span><span>10</span></div>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1">Number of Dependents: <span className="text-cyan-700">{form.dependents}</span></label>
              <input type="range" min="0" max="15" value={form.dependents} onChange={e => set('dependents', +e.target.value)} className="w-full accent-cyan-700" />
              <div className="flex justify-between text-xs text-slate-400 mt-1"><span>0</span><span>15</span></div>
            </div>
          </div>
        </div>

        {/* Results */}
        {result ? (
          <div className="bg-gradient-to-br from-cyan-700 to-teal-600 rounded-2xl p-6 text-white shadow-xl mb-4">
            <p className="text-cyan-200 text-xs font-bold uppercase tracking-widest mb-3">Estimated Grant Range</p>
            <p className="text-4xl font-black mb-1">${result.low.toLocaleString()} – ${result.high.toLocaleString()}</p>
            <p className="text-cyan-200 text-sm mb-5">Based on your inputs</p>
            <div className="mb-5">
              <div className="flex justify-between text-sm mb-1"><span className="text-cyan-100">Eligibility Score</span><span className="font-black">{result.score}% likely to qualify</span></div>
              <div className="h-3 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${result.score}%`, background: result.score > 80 ? '#4ade80' : result.score > 60 ? '#fbbf24' : '#f87171' }} />
              </div>
            </div>
            <div className="bg-white/10 rounded-xl p-4 text-sm space-y-1.5">
              <p className="font-bold text-white mb-2 text-xs uppercase tracking-wide">Score Breakdown</p>
              <div className="flex justify-between"><span className="text-cyan-200">Base eligibility</span><span>+$75,000</span></div>
              {form.income === '$0 – $25,000' && <div className="flex justify-between"><span className="text-cyan-200">Low income bonus</span><span>+$40,000</span></div>}
              {form.employment === 'Disabled' && <div className="flex justify-between"><span className="text-cyan-200">Disability supplement</span><span>+$30,000</span></div>}
              {form.housing === 'Homeless' && <div className="flex justify-between"><span className="text-cyan-200">Housing need bonus</span><span>+$35,000</span></div>}
              {form.dependents > 0 && <div className="flex justify-between"><span className="text-cyan-200">Dependents ({form.dependents})</span><span>+${(form.dependents * 5000).toLocaleString()}</span></div>}
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center mb-4">
            <CalcIcon className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">Fill in all fields above to see your estimated grant range</p>
          </div>
        )}

        <button onClick={() => navigate('/form')} className="w-full flex items-center justify-center gap-2 bg-cyan-700 hover:bg-cyan-800 text-white font-bold py-4 rounded-full transition-all shadow-lg">
          Apply Now — Check Your Exact Amount <ArrowRight className="w-4 h-4" />
        </button>
        <p className="text-center text-xs text-slate-400 mt-3">This calculator provides estimates only. Your actual grant amount is determined after full application review.</p>
      </div>
    </div>
  );
}
