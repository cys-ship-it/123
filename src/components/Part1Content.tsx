import React, { useState, useEffect, useRef } from 'react';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import { AlertCircle, CheckCircle2, RefreshCw, Home } from 'lucide-react';

interface Part1Props {
  onBack?: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const Part1Content: React.FC<Part1Props> = ({ onBack }) => {
  const { width: windowWidth, height: windowHeight } = useWindowSize();
  
  // --- States ---
  const [surfaceArea, setSurfaceArea] = useState<'small' | 'large'>('small');
  const [distance, setDistance] = useState<'long' | 'short'>('long');
  const [concentration, setConcentration] = useState<'low' | 'high'>('low');
  const [temperature, setTemperature] = useState<'low' | 'high'>('low');
  const [particleSize, setParticleSize] = useState<'large' | 'small'>('large');
  const [polarity, setPolarity] = useState<'polar' | 'non-polar'>('polar');
  const [selectedFactors, setSelectedFactors] = useState<string[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);

  // --- Canvas Logic ---
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const requestRef = useRef<number>(null);

  // 1. 初始化粒子 (只有當「濃度」改變時，才重新生成粒子並重置位置)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const leftCount = concentration === 'low' ? 30 : 150;
    const rightCount = 10;
    const newParticles: Particle[] = [];

    const createParticle = (minX: number, maxX: number) => {
      const speed = temperature === 'low' ? 1.5 : 4;
      return {
        x: minX + Math.random() * (maxX - minX),
        y: Math.random() * canvas.height,
        vx: (Math.random() > 0.5 ? 1 : -1) * (0.5 + Math.random()) * speed,
        vy: (Math.random() > 0.5 ? 1 : -1) * (0.5 + Math.random()) * speed,
      };
    };

    // 左側 (高濃度)
    for (let i = 0; i < leftCount; i++) {
      newParticles.push(createParticle(10, canvas.width / 2 - 30));
    }
    // 右側 (低濃度)
    for (let i = 0; i < rightCount; i++) {
      newParticles.push(createParticle(canvas.width / 2 + 30, canvas.width - 10));
    }

    particlesRef.current = newParticles;
  }, [concentration]); // 注意：這裡拿掉了 temperature，以免改變溫度時重置擴散進度

  // 2. 溫度改變時，即時更新現有粒子的速度 (不改變位置)
  useEffect(() => {
    const speedMultiplier = temperature === 'low' ? 1.5 : 4;
    particlesRef.current.forEach(p => {
      const signX = p.vx > 0 ? 1 : -1;
      const signY = p.vy > 0 ? 1 : -1;
      p.vx = signX * (0.5 + Math.random()) * speedMultiplier;
      p.vy = signY * (0.5 + Math.random()) * speedMultiplier;
    });
  }, [temperature]);

  // 3. 動畫渲染迴圈
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const midX = canvas.width / 2;
      const membraneWidth = distance === 'long' ? 40 : 8;
      const currentRadius = particleSize === 'large' ? 6 : 3; // 即時反應粒子大小選項

      // 繪製細胞膜
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = membraneWidth;
      ctx.beginPath();
      if (surfaceArea === 'small') {
        ctx.moveTo(midX, 0);
        ctx.lineTo(midX, canvas.height);
      } else {
        ctx.moveTo(midX, 0);
        for (let y = 0; y <= canvas.height; y += 5) {
          const xOffset = Math.sin(y / 10) * 15;
          ctx.lineTo(midX + xOffset, y);
        }
      }
      ctx.stroke();

      // 計算穿透機率 (改為加法疊加，大幅增強視覺回饋)
      let passChance = 0.02; // 基礎機率提高至 2%

      if (distance === 'short') passChance += 0.25;      // 距離短：+25% 機率
      if (surfaceArea === 'large') passChance += 0.20;   // 表面積大：+20% 機率
      if (particleSize === 'small') passChance += 0.15;  // 粒子小：+15% 機率
      if (polarity === 'non-polar') passChance += 0.30;  // 非極性：+30% 機率 (脂溶性極度容易穿透)

      // 確保機率最高不超過 0.95 (保留一點點隨機反彈的真實感)
      passChance = Math.min(passChance, 0.95);

      const leftEdge = midX - membraneWidth / 2;
      const rightEdge = midX + membraneWidth / 2;

      // 更新與繪製粒子
      particlesRef.current.forEach((p) => {
        const nextX = p.x + p.vx;
        const nextY = p.y + p.vy;

        // 外部邊界碰撞反彈 (畫布邊緣)
        if (nextX - currentRadius < 0 || nextX + currentRadius > canvas.width) p.vx *= -1;
        if (nextY - currentRadius < 0 || nextY + currentRadius > canvas.height) p.vy *= -1;

        // 細胞膜邊界碰撞偵測 (只在即將「撞擊邊緣」的那一刻計算機率，防止卡在膜內)
        // 從左側撞擊
        if (p.x < leftEdge && nextX >= leftEdge) {
          if (Math.random() > passChance) {
            p.vx *= -1; // 失敗，反彈
          }
        }
        // 從右側撞擊
        else if (p.x > rightEdge && nextX <= rightEdge) {
          if (Math.random() > passChance) {
            p.vx *= -1; // 失敗，反彈
          }
        }

        // 成功穿透或未碰壁的粒子，繼續移動
        p.x += p.vx;
        p.y += p.vy;

        // 繪製粒子
        ctx.fillStyle = '#60A5FA'; 
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
        ctx.fill();
      });

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [surfaceArea, distance, particleSize, polarity]); // 確保所有選項都在依賴陣列中

  // --- Success Logic ---
  useEffect(() => {
    const isCorrect = 
      selectedFactors.includes('a') && 
      selectedFactors.includes('b') && 
      selectedFactors.includes('c') && 
      !selectedFactors.includes('d') && 
      !selectedFactors.includes('e') &&
      selectedFactors.length === 3;
    
    setShowSuccess(isCorrect);
  }, [selectedFactors]);

  const toggleFactor = (factor: string) => {
    setSelectedFactors(prev => 
      prev.includes(factor) ? prev.filter(f => f !== factor) : [...prev, factor]
    );
  };

  const handleReset = () => {
    setSurfaceArea('small');
    setDistance('long');
    setConcentration('low');
    setTemperature('low');
    setParticleSize('large');
    setPolarity('polar');
    setSelectedFactors([]);
    setShowSuccess(false);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 p-4 lg:p-8 bg-white rounded-3xl shadow-lg border border-sky-100 overflow-hidden relative">
      {showSuccess && <Confetti width={windowWidth} height={windowHeight} recycle={false} numberOfPieces={500} />}
      
      {/* Left Column: Form */}
      <div className="flex-1 space-y-8">
        <div className="flex justify-between items-center mb-6">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-sky-600 hover:bg-sky-50 px-4 py-2 rounded-xl transition-colors font-bold"
          >
            <Home className="w-5 h-5" />
            返回主頁
          </button>
          <button 
            onClick={handleReset}
            className="flex items-center gap-2 text-gray-500 hover:bg-gray-100 px-4 py-2 rounded-xl transition-colors font-bold"
          >
            <RefreshCw className="w-5 h-5" />
            重置
          </button>
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl font-black text-gray-800 flex items-center gap-2">
            🎯 第一部分：提取設計靈感
          </h2>
          <p className="text-lg text-gray-500 font-medium">
            回顧「擴散作用」，要令氣體擴散得更快，我們需要：
          </p>
        </div>

        <div className="space-y-6 bg-sky-50/50 p-6 rounded-2xl border border-sky-100">
          <div className="flex flex-wrap items-center gap-2 text-lg font-medium text-gray-700">
            <span>a.</span>
            <select 
              value={surfaceArea} 
              onChange={(e) => setSurfaceArea(e.target.value as any)}
              className="bg-white border-2 border-sky-200 rounded-xl px-3 py-1 text-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-400 transition-all cursor-pointer"
            >
              <option value="small">極小</option>
              <option value="large">極大</option>
            </select>
            <span>的表面積</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-lg font-medium text-gray-700">
            <span>b.</span>
            <select 
              value={distance} 
              onChange={(e) => setDistance(e.target.value as any)}
              className="bg-white border-2 border-orange-200 rounded-xl px-3 py-1 text-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all cursor-pointer"
            >
              <option value="long">極長</option>
              <option value="short">極短</option>
            </select>
            <span>的擴散距離</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-lg font-medium text-gray-700">
            <span>c.</span>
            <select 
              value={concentration} 
              onChange={(e) => setConcentration(e.target.value as any)}
              className="bg-white border-2 border-emerald-200 rounded-xl px-3 py-1 text-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all cursor-pointer"
            >
              <option value="low">平緩</option>
              <option value="high">陡峭</option>
            </select>
            <span>的濃度差異（濃度梯度）</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-lg font-medium text-gray-700">
            <span>d.</span>
            <select 
              value={temperature} 
              onChange={(e) => setTemperature(e.target.value as any)}
              className="bg-white border-2 border-red-200 rounded-xl px-3 py-1 text-red-600 focus:outline-none focus:ring-2 focus:ring-red-400 transition-all cursor-pointer"
            >
              <option value="low">較低</option>
              <option value="high">較高</option>
            </select>
            <span>的温度</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-lg font-medium text-gray-700">
            <span>e. 粒子大小較</span>
            <select 
              value={particleSize} 
              onChange={(e) => setParticleSize(e.target.value as any)}
              className="bg-white border-2 border-purple-200 rounded-xl px-3 py-1 text-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all cursor-pointer"
            >
              <option value="large">大</option>
              <option value="small">小</option>
            </select>
            <span>，而且</span>
            <select 
              value={polarity} 
              onChange={(e) => setPolarity(e.target.value as any)}
              className="bg-white border-2 border-indigo-200 rounded-xl px-3 py-1 text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all cursor-pointer"
            >
              <option value="polar">極性</option>
              <option value="non-polar">非極性</option>
            </select>
            <span>分子 能較快跨越細胞膜</span>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-xl font-bold text-gray-800">以上哪些因素能應用在氣囊的設計上？</p>
          <div className="flex flex-wrap gap-4">
            {['a', 'b', 'c', 'd', 'e'].map((factor) => (
              <label key={factor} className="flex items-center gap-2 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={selectedFactors.includes(factor)}
                  onChange={() => toggleFactor(factor)}
                  className="w-6 h-6 rounded-lg border-2 border-sky-200 text-sky-500 focus:ring-sky-400 transition-all cursor-pointer"
                />
                <span className="text-lg font-bold text-gray-600 group-hover:text-sky-600 transition-colors uppercase">{factor}</span>
              </label>
            ))}
          </div>
          
          {showSuccess && (
            <div className="flex items-center gap-2 text-emerald-600 font-black text-xl animate-bounce mt-4">
              <CheckCircle2 className="w-8 h-8" />
              答對了！這三點是氣囊設計的核心物理原則！
            </div>
          )}
        </div>

        <div className="p-4 bg-orange-50 border-l-4 border-orange-400 rounded-r-xl flex items-start gap-3">
          <AlertCircle className="text-orange-500 shrink-0 mt-1" />
          <p className="text-orange-800 font-bold">
            注意：氣體的專屬限制——氧氣和二氧化碳不能直接穿過乾燥的細胞膜，需要想辦法！
          </p>
        </div>
      </div>

      {/* Right Column: Canvas */}
      <div className="flex-1 min-h-[400px] bg-slate-900 rounded-3xl relative overflow-hidden shadow-inner border-8 border-slate-800">
        <div className="absolute top-4 left-4 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-white/70 text-xs font-bold uppercase tracking-widest z-10">
          高濃度區
        </div>
        <div className="absolute top-4 right-4 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-white/70 text-xs font-bold uppercase tracking-widest z-10">
          低濃度區
        </div>
        <canvas 
          ref={canvasRef} 
          width={600} 
          height={600} 
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
};

export default Part1Content;