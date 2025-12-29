
import React, { useState, useMemo } from 'react';
import { UserPsychology } from '../types';
import { generatePsychSummary } from '../geminiService';

interface Props {
  psychology: UserPsychology;
  onUpdate: (data: UserPsychology) => void;
}

interface SelectionOption {
  label: string;
  value: string;
}

const IKIGAI_OPTIONS: Record<string, SelectionOption[]> = {
  love: [
    { label: "Engineering", value: "Engineering" },
    { label: "High-Performance Teams", value: "High-Performance Teams" },
    { label: "Industrial Efficiency", value: "Industrial Efficiency" },
    { label: "Digital Bridges", value: "Digital Bridges" },
    { label: "Creative Design", value: "Creative Design" },
    { label: "Logistics", value: "Logistics" },
  ],
  needs: [
    { label: "Sustainability", value: "Sustainability" },
    { label: "Autonomous Ops", value: "Autonomous Ops" },
    { label: "Human-Machine Harmony", value: "Human-Machine Harmony" },
    { label: "Zero-Waste", value: "Zero-Waste" },
    { label: "Decentralized Production", value: "Decentralized Production" },
  ],
  paidFor: [
    { label: "Technical Mastery", value: "Technical Mastery" },
    { label: "Strategy Ops", value: "Strategy Ops" },
    { label: "Prototypes", value: "Prototypes" },
    { label: "Risk Mitigation", value: "Risk Mitigation" },
    { label: "Optimization", value: "Optimization" },
  ],
  coreFear: [
    { label: "Irrelevance", value: "Irrelevance" },
    { label: "Stagnation", value: "Stagnation" },
    { label: "Obsolescence", value: "Obsolescence" },
    { label: "Chaos", value: "Chaos" },
    { label: "Legacy Failure", value: "Legacy Failure" },
  ],
  coreAmbition: [
    { label: "Specialist", value: "Specialist" },
    { label: "Pioneer", value: "Pioneer" },
    { label: "Orchestrator", value: "Orchestrator" },
    { label: "Mentor", value: "Mentor" },
    { label: "Creator", value: "Creator" },
  ]
};

const PREDEFINED_SKILLS = [
  { name: 'Mechanical Design', category: 'Engineering' },
  { name: 'Electrical Systems', category: 'Engineering' },
  { name: 'Robotics', category: 'Engineering' },
  { name: 'AI Development', category: 'Digital' },
  { name: 'Full Stack', category: 'Digital' },
  { name: 'Cloud Infra', category: 'Digital' },
  { name: 'Lean Mfg', category: 'Industrial' },
  { name: 'Six Sigma', category: 'Industrial' },
  { name: 'Logistics', category: 'Industrial' },
  { name: 'Strategy', category: 'Strategy' },
  { name: 'Risk Assessment', category: 'Strategy' },
];

const IkigaiSection: React.FC<Props> = ({ psychology, onUpdate }) => {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState(psychology);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [customSkill, setCustomSkill] = useState('');
  const [otherInput, setOtherInput] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);

  const steps = [
    { title: "Core Passion", field: "love", desc: "What activities make time vanish for you?", icon: "❤️", type: 'multi-select' },
    { title: "Peak Skill", field: "goodAt", desc: "Select your primary technical domains.", icon: "⚔️", type: 'skills' },
    { title: "Global Need", field: "needs", desc: "What problem makes you angry enough to fix?", icon: "🌍", type: 'multi-select' },
    { title: "Market Value", field: "paidFor", desc: "What contribution would people pay for?", icon: "💎", type: 'multi-select' },
    { title: "The Shadow", field: "coreFear", desc: "What is the worst career outcome in 5 years?", icon: "🌑", type: 'select' },
    { title: "The Legacy", field: "coreAmbition", desc: "What must you build before your time is up?", icon: "🏛️", type: 'select' }
  ];

  const handleNext = async () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
      setOtherInput('');
    } else {
      setIsSummarizing(true);
      try {
        const { summary, archetype } = await generatePsychSummary(formData);
        onUpdate({ 
          ...formData, 
          quizCompleted: true, 
          lastQuizDate: Date.now(), 
          summary, 
          archetype 
        });
      } catch (e) {
        onUpdate({ ...formData, quizCompleted: true, lastQuizDate: Date.now() });
      } finally {
        setIsSummarizing(false);
      }
    }
  };

  const handleToggleOption = (field: string, value: string, multi: boolean) => {
    if (['love', 'needs', 'paidFor'].includes(field)) {
      const currentVal = (formData.ikigai as any)[field] as string;
      const currentArray = currentVal ? currentVal.split(',') : [];
      let nextArray;

      if (multi) {
        if (currentArray.includes(value)) {
          nextArray = currentArray.filter(v => v !== value);
        } else {
          nextArray = [...currentArray, value];
        }
      } else {
        nextArray = [value];
      }

      setFormData({
        ...formData,
        ikigai: { ...formData.ikigai, [field]: nextArray.join(',') }
      });
    } else {
      setFormData({
        ...formData,
        [field as keyof UserPsychology]: value
      } as UserPsychology);
    }
  };

  const handleAddOther = () => {
    if (!otherInput.trim()) return;
    const current = steps[step];
    handleToggleOption(current.field, otherInput.trim(), current.type === 'multi-select');
    setOtherInput('');
  };

  const selectedSkills = useMemo(() => {
    return formData.ikigai.goodAt.split(',').filter(s => s.trim() !== '');
  }, [formData.ikigai.goodAt]);

  const toggleSkill = (skill: string) => {
    let newSkills = selectedSkills.includes(skill)
      ? selectedSkills.filter(s => s !== skill)
      : [...selectedSkills, skill];
    
    setFormData({
      ...formData,
      ikigai: { ...formData.ikigai, goodAt: newSkills.join(',') }
    });
  };

  const current = steps[step];
  const currentSelections = useMemo(() => {
    const fieldVal = ['love', 'needs', 'paidFor'].includes(current.field) 
      ? (formData.ikigai as any)[current.field] 
      : (formData as any)[current.field];
    return fieldVal ? fieldVal.split(',') : [];
  }, [formData, current]);

  if (psychology.quizCompleted) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-6 animate-in fade-in">
        <div className="text-center mb-16">
          <span className="text-[10px] font-black uppercase text-emerald-500 tracking-[0.4em]">Calibration Success</span>
          <h1 className="text-5xl font-black uppercase tracking-tighter mt-2">Neural Identity Map</h1>
        </div>
        <div className="bg-zinc-950 border border-zinc-800 p-8 rounded-3xl shadow-2xl space-y-8">
            <div>
                <span className="text-[10px] font-black uppercase text-zinc-600 tracking-widest">Industrial Archetype</span>
                <h2 className="text-3xl font-black text-white mt-1 uppercase tracking-tighter">{psychology.archetype}</h2>
                <p className="mt-4 text-zinc-300 italic text-sm">"{psychology.summary}"</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div className="p-6 bg-zinc-900/30 border border-zinc-800 rounded-2xl">
                  <span className="text-[9px] font-black text-red-500 uppercase tracking-widest">Core Fear</span>
                  <p className="text-xs font-bold text-zinc-100 mt-2">{psychology.coreFear}</p>
               </div>
               <div className="p-6 bg-zinc-900/30 border border-zinc-800 rounded-2xl">
                  <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Core Ambition</span>
                  <p className="text-xs font-bold text-zinc-100 mt-2">{psychology.coreAmbition}</p>
               </div>
            </div>
            <button 
              onClick={() => onUpdate({ ...psychology, quizCompleted: false })}
              className="text-[10px] font-black uppercase text-zinc-600 hover:text-white underline underline-offset-8"
            >
              Recalibrate identity
            </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-6 animate-in fade-in">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tighter">Psychological Profiling</h1>
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">PROTOCOL: ZENITH-PROTOCOL-001</p>
        </div>
        <div className="flex gap-1">
          {steps.map((_, i) => (
            <div key={i} className={`w-8 h-1 rounded-full ${i <= step ? 'bg-white' : 'bg-zinc-800'}`} />
          ))}
        </div>
      </div>

      <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-8 shadow-2xl space-y-8 min-h-[500px] flex flex-col">
        <div className="relative z-10 flex-1">
          <span className="text-[10px] font-black uppercase text-zinc-600 tracking-[0.3em]">Evaluation {step + 1}/{steps.length}</span>
          <h2 className="text-2xl font-bold mt-2 uppercase tracking-tight">{current.title}</h2>
          <p className="text-zinc-500 text-sm mt-1 leading-relaxed">{current.desc}</p>

          <div className="mt-8">
            {current.type === 'skills' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PREDEFINED_SKILLS.map(skill => (
                  <button
                    key={skill.name}
                    onClick={() => toggleSkill(skill.name)}
                    className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase border transition-all ${
                      selectedSkills.includes(skill.name) ? 'bg-white border-white text-black' : 'border-zinc-800 text-zinc-500 hover:border-zinc-600'
                    }`}
                  >
                    {skill.name}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-2">
                  {IKIGAI_OPTIONS[current.field]?.map(option => (
                    <button
                      key={option.value}
                      onClick={() => handleToggleOption(current.field, option.value, current.type === 'multi-select')}
                      className={`px-4 py-3 rounded-xl text-[10px] font-black uppercase border transition-all text-left flex justify-between items-center ${
                        currentSelections.includes(option.value) ? 'bg-white border-white text-black' : 'border-zinc-800 text-zinc-500 hover:border-zinc-600'
                      }`}
                    >
                      {option.label}
                      {currentSelections.includes(option.value) && <span>✓</span>}
                    </button>
                  ))}
                </div>

                <div className="pt-4 border-t border-zinc-900 space-y-3">
                  <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest">Manual entry / Other</label>
                  <div className="flex gap-2">
                    <input
                      value={otherInput}
                      onChange={e => setOtherInput(e.target.value)}
                      placeholder="Type alternative..."
                      className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2 text-xs focus:border-zinc-600 outline-none"
                    />
                    <button onClick={handleAddOther} className="px-4 py-2 bg-zinc-800 rounded-lg text-[10px] font-black uppercase text-zinc-300">Add</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-between items-center pt-8 border-t border-zinc-900">
          <button disabled={step === 0} onClick={() => setStep(step - 1)} className="text-xs font-black uppercase text-zinc-600 hover:text-white disabled:opacity-0">Back</button>
          <button 
            onClick={handleNext}
            disabled={isSummarizing || (currentSelections.length === 0 && selectedSkills.length === 0)}
            className="h-12 px-10 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:scale-105 shadow-xl disabled:opacity-50"
          >
            {isSummarizing ? 'Analyzing...' : step === steps.length - 1 ? 'Calibrate' : 'Proceed'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default IkigaiSection;
