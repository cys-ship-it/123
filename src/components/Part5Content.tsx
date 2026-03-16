import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, RefreshCw, CheckCircle2, AlertTriangle, Activity, ArrowRight } from 'lucide-react';

interface Part5Props {
  onBack?: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  inCapillary: boolean;
}

const Part5Content: React.FC<Part5Props> = ({ onBack }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({
    step1a: '',
    step1b: '',
    step2: '',
    step3: '',
    step4: '',
  });

  // --- Step Unlocking Logic ---
  useEffect(() => {
    if (answers.step1a === '薄水膜' && answers.step1b === '擴散' && currentStep === 0) {
      setCurrentStep(1);
    }
    if (answers.step2 === '表面積' && currentStep === 1) {
      setCurrentStep(2);
    }
    if (answers.step3 === '速率' && currentStep === 2) {
      setCurrentStep(3);
    }
    if (answers.step4 === '呼吸' && currentStep === 3) {
      setCurrentStep(4);
    }
  }, [answers, currentStep]);

  const handleReset = () => {
    setCurrentStep(0);
    setAnswers({
      step1a: '',
      step1b: '',
      step2: '',
      step3: '',
      step4: '',
    });
  };

  // --- Particle Animation (Canvas) ---
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const requestRef = useRef<number | null>(null);

  const HEALTHY_CIRCLES = [
    { cx: 100, cy: 100, r: 50 },
    { cx: 160, cy: 120, r: 45 },
    { cx: 120, cy: 180, r: 55 },
    { cx: 180, cy: 200, r: 50 },
    { cx: 130, cy: 270, r: 45 },
  ];
  const EMPHYSEMA_CIRCLE = { cx: 120, cy: 200, r: 110 };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Initialize particles
    const initParticles = () => {
      const p: Particle[] = [];
      for (let i = 0; i < 70; i++) {
        const circle = HEALTHY_CIRCLES[Math.floor(Math.random() * HEALTHY_CIRCLES.length)];
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * (circle.r - 10);
        p.push({
          x: circle.cx + Math.cos(angle) * dist,
          y: circle.cy + Math.sin(angle) * dist,
          vx: (Math.random() - 0.5) * 3,
          vy: (Math.random() - 0.5) * 3,
          inCapillary: false,
        });
      }
      particlesRef.current = p;
    };

    initParticles();

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. 繪製動態血液流動背景 (Blood Flow Simulation)
      const timeOffset = Date.now() / 20;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.15)'; // 半透明血液紅
      for (let i = 0; i < 10; i++) {
        let flowY = (timeOffset * 2 + i * 45) % (canvas.height + 50) - 25;
        ctx.beginPath();
        ctx.ellipse(300, flowY, 20, 30, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 模擬參數 (基於病情)
      let speedMultiplier = 1.0;
      let penetrationChance = 0.3; // 健康時 30% 成功跨越
      
      if (currentStep >= 1) {
        speedMultiplier = 0.4;
        penetrationChance = 0.02; // 焦油積聚
      }
      if (currentStep >= 2) {
        speedMultiplier = 0.3;
        penetrationChance = 0.005; // 肺氣腫
      }
      if (currentStep >= 3) {
        speedMultiplier = 0.2;
        penetrationChance = 0.0005; // 缺氧
      }

      const circles = currentStep < 2 ? HEALTHY_CIRCLES : [EMPHYSEMA_CIRCLE];

      particlesRef.current.forEach(p => {
        if (!p.inCapillary) {
          // 氣囊內的粒子運動
          const nextX = p.x + p.vx * speedMultiplier;
          const nextY = p.y + p.vy * speedMultiplier;

          // 判斷下一步是否在合法的氣囊範圍內
          let isInsideNext = circles.some(c => {
            const dx = nextX - c.cx;
            const dy = nextY - c.cy;
            return (dx * dx + dy * dy) < (c.r - 2) * (c.r - 2);
          });

          // 【安全防護】檢查當前是否意外跑出界外
          let isCurrentlyInside = circles.some(c => {
            const dx = p.x - c.cx;
            const dy = p.y - c.cy;
            return (dx * dx + dy * dy) < c.r * c.r;
          });
          
          if (!isCurrentlyInside) {
            p.x = circles[0].cx; 
            p.y = circles[0].cy;
            return; 
          }

          if (isInsideNext) {
            p.x = nextX;
            p.y = nextY;
          } else {
            // 撞到氣囊壁！檢查是否在擴散屏障附近 (右側)
            if (p.x > 180 && p.vx > 0) {
              if (Math.random() < penetrationChance) {
                p.inCapillary = true;
                p.x = 290 + Math.random() * 20;
                p.vx = (Math.random() - 0.5) * 0.5;
                p.vy = 2 + Math.random() * 2;
                return;
              }
            }
            // 反彈
            p.vx *= -1;
            p.vy *= -1;
            p.vx += (Math.random() - 0.5) * 0.5;
            p.vy += (Math.random() - 0.5) * 0.5;
          }
        } else {
          p.x += p.vx;
          p.y += p.vy; 
          
          if (p.y > canvas.height + 10) {
            const circle = circles[Math.floor(Math.random() * circles.length)];
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.random() * (circle.r - 10);
            p.x = circle.cx + Math.cos(angle) * dist;
            p.y = circle.cy + Math.sin(angle) * dist;
            p.vx = (Math.random() - 0.5) * 3;
            p.vy = (Math.random() - 0.5) * 3;
            p.inCapillary = false;
          }
        }

        // 繪製粒子
        ctx.save();
        if (p.inCapillary) {
          ctx.fillStyle = '#93C5FD';
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#FFFFFF';
        } else {
          ctx.fillStyle = '#3B82F6';
          ctx.shadowBlur = 4;
          ctx.shadowColor = '#60A5FA';
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.inCapillary ? 3.5 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [currentStep]);

  // 動態交換速率顯示
  const getExchangeRate = () => {
    if (currentStep === 0) return { width: '100%', color: 'bg-emerald-500', text: '極佳 (100%)' };
    if (currentStep === 1) return { width: '45%', color: 'bg-yellow-500', text: '受阻 (45%)' };
    if (currentStep === 2) return { width: '15%', color: 'bg-orange-500', text: '極低 (15%)' };
    return { width: '5%', color: 'bg-red-500', text: '衰竭 (缺氧)' };
  };

  return (
    <div className="flex flex-col gap-8 p-4 lg:p-8 bg-purple-50/50 rounded-3xl shadow-lg border border-purple-200 overflow-hidden relative min-h-screen">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-purple-700 hover:bg-purple-100 px-4 py-2 rounded-xl transition-colors font-bold"
        >
          <Home className="w-5 h-5" />
          返回主頁
        </button>
        <button 
          onClick={handleReset}
          className="flex items-center gap-2 text-gray-500 hover:bg-gray-200 px-4 py-2 rounded-xl transition-colors font-bold"
        >
          <RefreshCw className="w-5 h-5" />
          重置
        </button>
      </div>

      <div className="flex flex-col lg:grid lg:grid-cols-2 gap-8">
        
        {/* Left Column: Pathological Reasoning */}
        <div className="space-y-8">
          <div className="space-y-4">
            <h2 className="text-3xl font-black text-purple-900 flex items-center gap-2">
              🚭 第五部分：延伸挑戰題
            </h2>
            <div className="bg-white/80 p-6 rounded-2xl border border-purple-100 shadow-sm leading-relaxed text-gray-700">
              <h3 className="font-bold text-purple-800 mb-2 flex items-center gap-2">
                📚 閱讀背景資料
              </h3>
              <p>
                煙草燃燒時會產生超過 7,000 種化學物質，當中包含黏稠的棕色物質——焦油（Tar）。當吸煙者吸入濃煙，焦油會積聚在氣囊的內壁表面。長期吸煙更會引發炎症，破壞氣囊壁，導致多個微小的氣囊破裂並融合成一個毫無彈性的大氣囊（這稱為「肺氣腫」）。
              </p>
            </div>
          </div>

          <div className="space-y-6 relative">
            <h3 className="text-xl font-bold text-purple-900">挑戰題：病理推斷（逐步解鎖）</h3>
            
            {/* 動態指示箭頭 */}
            <motion.div 
              animate={{ x: [0, 10, 0] }} 
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="absolute right-0 top-0 text-purple-500 font-bold flex items-center gap-2 lg:hidden"
            >
              看右邊動畫 <ArrowRight className="w-5 h-5" />
            </motion.div>
            
            {/* Step 1 */}
            <div className={`p-6 rounded-2xl border-2 transition-all duration-500 ${currentStep >= 0 ? 'bg-white border-purple-200 shadow-md' : 'opacity-50 pointer-events-none grayscale'}`}>
              <h4 className="font-bold text-purple-800 mb-3">Step 1: 分析「焦油積聚」的影響</h4>
              <p className="leading-loose">
                黏稠的焦油覆蓋在氣囊的內側，會阻隔氧氣，使其難以先溶解於氣囊表面的 
                <select 
                  value={answers.step1a}
                  onChange={(e) => setAnswers(prev => ({ ...prev, step1a: e.target.value }))}
                  className="mx-2 bg-purple-50 border-b-2 border-purple-400 rounded px-2 py-1 font-bold text-purple-900 focus:outline-none"
                >
                  <option value="">請選擇</option>
                  <option value="細胞質">細胞質</option>
                  <option value="薄水膜">薄水膜</option>
                </select>
                中；同時，這層厚厚的焦油亦變相增加了氣體 
                <select 
                  value={answers.step1b}
                  onChange={(e) => setAnswers(prev => ({ ...prev, step1b: e.target.value }))}
                  className="mx-2 bg-purple-50 border-b-2 border-purple-400 rounded px-2 py-1 font-bold text-purple-900 focus:outline-none"
                >
                  <option value="">請選擇</option>
                  <option value="滲透">滲透</option>
                  <option value="擴散">擴散</option>
                </select>
                的距離。
              </p>
            </div>

            {/* Step 2 */}
            <div className={`p-6 rounded-2xl border-2 transition-all duration-500 ${currentStep >= 1 ? 'bg-white border-purple-200 shadow-md' : 'opacity-50 pointer-events-none grayscale'}`}>
              <h4 className="font-bold text-purple-800 mb-3">Step 2: 分析「氣囊破裂及融合」的影響</h4>
              <p className="leading-loose">
                原本數以億計的微小氣囊，破裂並融合成少數的大氣囊。這會大幅減少肺部進行氣體交換的總 
                <select 
                  value={answers.step2}
                  onChange={(e) => setAnswers(prev => ({ ...prev, step2: e.target.value }))}
                  className="mx-2 bg-purple-50 border-b-2 border-purple-400 rounded px-2 py-1 font-bold text-purple-900 focus:outline-none"
                >
                  <option value="">請選擇</option>
                  <option value="體積">體積</option>
                  <option value="表面積">表面積</option>
                </select>
                。
              </p>
            </div>

            {/* Step 3 */}
            <div className={`p-6 rounded-2xl border-2 transition-all duration-500 ${currentStep >= 2 ? 'bg-white border-purple-200 shadow-md' : 'opacity-50 pointer-events-none grayscale'}`}>
              <h4 className="font-bold text-purple-800 mb-3">Step 3: 得出對「過程」的整體影響</h4>
              <p className="leading-loose">
                綜合 Step 1 及 Step 2 的結構破壞，氧氣進入血液及二氧化碳排出血液的 
                <select 
                  value={answers.step3}
                  onChange={(e) => setAnswers(prev => ({ ...prev, step3: e.target.value }))}
                  className="mx-2 bg-purple-50 border-b-2 border-purple-400 rounded px-2 py-1 font-bold text-purple-900 focus:outline-none"
                >
                  <option value="">請選擇</option>
                  <option value="濃度">濃度</option>
                  <option value="速率">速率</option>
                </select>
                會大幅下降。
              </p>
            </div>

            {/* Step 4 */}
            <div className={`p-6 rounded-2xl border-2 transition-all duration-500 ${currentStep >= 3 ? 'bg-white border-purple-200 shadow-md' : 'opacity-50 pointer-events-none grayscale'}`}>
              <h4 className="font-bold text-purple-800 mb-3">Step 4: 解釋「氣喘」的最終原因</h4>
              <p className="leading-loose">
                由於血液無法獲得充足的氧氣，身體細胞便缺乏足夠的氧氣進行 
                <select 
                  value={answers.step4}
                  onChange={(e) => setAnswers(prev => ({ ...prev, step4: e.target.value }))}
                  className="mx-2 bg-purple-50 border-b-2 border-purple-400 rounded px-2 py-1 font-bold text-purple-900 focus:outline-none"
                >
                  <option value="">請選擇</option>
                  <option value="呼吸">呼吸</option>
                  <option value="光合">光合</option>
                </select>
                作用來釋放能量。因此，患者的大腦會發出指令，迫使他們加快呼吸（氣喘）來嘗試補償氧氣的不足。
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Pathology Simulator */}
        <div className="bg-slate-900 rounded-3xl relative overflow-hidden shadow-2xl border-8 border-slate-800 min-h-[600px] flex flex-col">
          
          {/* Status & Legend (Top Left/Right) */}
          <div className="absolute top-4 left-4 z-20 space-y-3 w-48">
            <div className="bg-slate-800/90 backdrop-blur-md px-4 py-2 rounded-xl text-white text-sm font-bold flex items-center gap-2 border border-white/10 shadow-lg">
              <Activity className={`w-4 h-4 ${currentStep === 0 ? 'text-emerald-400' : 'text-red-400'}`} />
              狀態: {currentStep === 0 ? '健康' : currentStep === 1 ? '焦油積聚' : '肺氣腫'}
            </div>
            {/* 交換速率儀表板 */}
            <div className="bg-slate-800/90 backdrop-blur-md p-3 rounded-xl border border-white/10 shadow-lg">
              <div className="text-xs text-slate-300 font-bold mb-1">整體交換速率</div>
              <div className="h-2 w-full bg-slate-700 rounded-full overflow-hidden">
                <motion.div 
                  className={`h-full ${getExchangeRate().color}`}
                  animate={{ width: getExchangeRate().width }}
                  transition={{ duration: 1, ease: "easeInOut" }}
                />
              </div>
              <div className="text-right text-[10px] text-white font-black mt-1">
                {getExchangeRate().text}
              </div>
            </div>
          </div>

          <div className="absolute top-4 right-4 z-20">
            <div className="bg-slate-800/90 backdrop-blur-md px-3 py-2 rounded-xl border border-white/10 flex flex-col gap-2 shadow-lg">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <div className="w-3 h-3 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>
                氧氣 (O₂) 粒子
              </div>
            </div>
          </div>

          {/* Patient Avatar & Warning */}
          <AnimatePresence>
            {currentStep >= 3 && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-28 right-6 z-20 flex flex-col items-end gap-3"
              >
                <div className="relative">
                  <motion.div 
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{ repeat: Infinity, duration: 0.3 }}
                    className="text-6xl filter drop-shadow-lg"
                  >
                    👨‍🦱
                  </motion.div>
                  <motion.div
                    animate={{ y: [-10, -30], opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                    className="absolute -top-4 -right-2 text-2xl"
                  >
                    💦
                  </motion.div>
                </div>
                <div className="bg-red-500 text-white px-4 py-2 rounded-xl font-black text-sm animate-pulse shadow-lg border-2 border-red-400 text-center">
                  ⚠️ 缺氧警報<br/>呼吸加速補償中！
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Surface Area Warning */}
          <AnimatePresence>
            {currentStep >= 2 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute bottom-16 left-6 z-20 bg-orange-500 text-white p-4 rounded-2xl shadow-xl border-2 border-orange-400"
              >
                <div className="font-black text-lg flex items-center gap-2">
                  📉 總表面積：急劇下降！
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Visual Simulation Area */}
          <div className="relative flex-1">
            {/* SVG Alveoli Layer */}
            <svg viewBox="0 0 400 400" className="absolute inset-0 w-full h-full pointer-events-none">
              <defs>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>

              {/* Capillary */}
              <path 
                d="M 300 0 L 300 400" 
                stroke="#EF4444" 
                strokeWidth="60" 
                strokeOpacity="0.3"
                fill="none"
              />
              <path 
                d="M 300 0 L 300 400" 
                stroke="#EF4444" 
                strokeWidth="2" 
                strokeDasharray="10 5"
                fill="none"
              />

              {/* Membrane Boundary Indicator */}
              <line 
                x1="250" y1="0" x2="250" y2="400" 
                stroke="white" strokeWidth="2" strokeDasharray="5 5" strokeOpacity="0.2"
              />
              <text 
                x="255" y="380" 
                fill="white" fillOpacity="0.5" 
                fontSize="12" fontWeight="bold" 
                className="uppercase tracking-widest"
              >
                ← 擴散屏障 (Membrane)
              </text>

              {/* Alveoli Shape Transition */}
              <AnimatePresence mode="wait">
                {currentStep < 2 ? (
                  <motion.g 
                    key="healthy"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Grape-like structure */}
                    {HEALTHY_CIRCLES.map((c, i) => (
                      <g key={i}>
                        <circle 
                          cx={c.cx} cy={c.cy} r={c.r} 
                          fill="#FBCFE8" fillOpacity="0.4" 
                          stroke="#F9A8D4" strokeWidth="3" 
                        />
                        {/* Tar Layer */}
                        {currentStep >= 1 && (
                          <motion.circle 
                            initial={{ opacity: 0, strokeWidth: 0 }}
                            animate={{ opacity: 1, strokeWidth: 8 }}
                            transition={{ duration: 1.5 }}
                            cx={c.cx} cy={c.cy} r={c.r - 4} 
                            fill="none" stroke="#78350F" strokeOpacity="0.8"
                          />
                        )}
                      </g>
                    ))}
                  </motion.g>
                ) : (
                  <motion.g 
                    key="emphysema"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1.5, ease: "easeInOut" }}
                  >
                    {/* Large, inelastic circle */}
                    <circle 
                      cx={EMPHYSEMA_CIRCLE.cx} cy={EMPHYSEMA_CIRCLE.cy} r={EMPHYSEMA_CIRCLE.r} 
                      fill="#D1D5DB" fillOpacity="0.4" 
                      stroke="#9CA3AF" strokeWidth="5" 
                    />
                    {/* Thick Tar Layer */}
                    <circle 
                      cx={EMPHYSEMA_CIRCLE.cx} cy={EMPHYSEMA_CIRCLE.cy} r={EMPHYSEMA_CIRCLE.r - 5} 
                      fill="none" stroke="#78350F" strokeWidth="12" strokeOpacity="0.9"
                    />
                  </motion.g>
                )}
              </AnimatePresence>
            </svg>

            {/* Particle Canvas Layer */}
            <canvas 
              ref={canvasRef} 
              width={400} 
              height={400} 
              className="absolute inset-0 w-full h-full"
            />
          </div>

          {/* Labels */}
          <div className="absolute bottom-0 w-full p-4 flex justify-between pointer-events-none z-10">
            <div className="bg-black/40 backdrop-blur-sm px-3 py-1 rounded-lg border border-white/20">
              <span className="text-white/90 text-xs font-black uppercase tracking-widest">氣囊內部</span>
            </div>
            <div className="bg-red-900/40 backdrop-blur-sm px-3 py-1 rounded-lg border border-red-500/30">
              <span className="text-red-200 text-xs font-black uppercase tracking-widest">微血管流向 ↓</span>
            </div>
          </div>
        </div>
      </div>

      {/* Success Message */}
      <AnimatePresence>
        {currentStep === 4 && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 p-8 bg-emerald-50 border-2 border-emerald-200 rounded-3xl shadow-xl flex flex-col items-center text-center gap-4 relative overflow-hidden"
          >
            <div className="absolute -right-10 -top-10 opacity-10">
              <CheckCircle2 className="w-64 h-64 text-emerald-500" />
            </div>
            <CheckCircle2 className="w-16 h-16 text-emerald-500 z-10" />
            <h3 className="text-3xl font-black text-emerald-900 z-10">恭喜完成終極挑戰！</h3>
            <p className="text-xl text-emerald-800 max-w-2xl z-10 font-bold leading-relaxed">
              你已經成功運用物理學與生物學知識，完整分析了吸煙對肺部的毀滅性影響。
              <br/>
              保護肺部，遠離煙草，是維持生命能量的關鍵！
            </p>
            <button 
              onClick={onBack}
              className="mt-6 bg-emerald-600 text-white px-8 py-3 rounded-2xl font-black text-lg hover:bg-emerald-700 hover:scale-105 transition-all shadow-lg z-10"
            >
              🎉 完成學習，返回主頁
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Warning */}
      <div className="mt-8 p-6 bg-purple-100/50 rounded-2xl border border-purple-200 flex items-start gap-4">
        <AlertTriangle className="text-purple-600 shrink-0 mt-1" />
        <div className="space-y-1">
          <p className="text-purple-900 font-bold uppercase text-xs tracking-widest">醫學小知識</p>
          <p className="text-purple-800 font-medium italic">
            肺氣腫是不可逆轉的損傷。一旦氣囊壁破裂融合，目前的醫學技術無法令其恢復原狀。這就是為什麼預防吸煙如此重要。
          </p>
        </div>
      </div>
    </div>
  );
};

export default Part5Content;