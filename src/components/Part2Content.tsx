import React, { useState, useEffect } from 'react';
import { Home, RefreshCw, CheckCircle2, Check } from 'lucide-react';

interface Part2Props {
  onBack?: () => void;
}

const INITIAL_WORD_BANK = [
  '表面積', '表面積', '絨毛', '微絨毛', '單層細胞', '距離', '線粒體', '微血管網', '濃度梯度'
];

const CORRECT_ANSWERS: Record<string, string> = {
  'slot-b-1': '表面積',
  'slot-c-1': '絨毛',
  'slot-d-1': '微絨毛',
  'slot-d-2': '表面積',
  'slot-e-1': '單層細胞',
  'slot-e-2': '距離',
  'slot-f-1': '線粒體',
  'slot-g-1': '微血管網',
  'slot-g-2': '濃度梯度',
};

const Part2Content: React.FC<Part2Props> = ({ onBack }) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [wordBank, setWordBank] = useState<string[]>(INITIAL_WORD_BANK);
  const [selectedFactors, setSelectedFactors] = useState<string[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);

  // --- Audio Logic ---
  const playDing = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);
      
      gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.2, audioCtx.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      console.error('AudioContext not supported', e);
    }
  };

  // --- Drag and Drop Logic ---
  const handleDragStart = (e: React.DragEvent, word: string, index: number) => {
    e.dataTransfer.setData('word', word);
    e.dataTransfer.setData('index', index.toString());
  };

  const handleDrop = (e: React.DragEvent, slotId: string) => {
    e.preventDefault();
    const word = e.dataTransfer.getData('word');
    const index = parseInt(e.dataTransfer.getData('index'));

    if (CORRECT_ANSWERS[slotId] === word) {
      playDing();
      setAnswers(prev => ({ ...prev, [slotId]: word }));
      setWordBank(prev => {
        const newBank = [...prev];
        newBank.splice(index, 1);
        return newBank;
      });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // --- Reset Logic ---
  const handleReset = () => {
    setAnswers({});
    setWordBank(INITIAL_WORD_BANK);
    setSelectedFactors([]);
    setShowSuccess(false);
  };

  // --- Multiple Choice Logic ---
  const toggleFactor = (factor: string) => {
    setSelectedFactors(prev => 
      prev.includes(factor) ? prev.filter(f => f !== factor) : [...prev, factor]
    );
  };

  useEffect(() => {
    const correctFactors = ['b', 'e', 'g'];
    const isCorrect = 
      selectedFactors.length === 3 && 
      correctFactors.every(f => selectedFactors.includes(f));
    
    setShowSuccess(isCorrect);
  }, [selectedFactors]);

  const renderDropZone = (slotId: string) => {
    const isFilled = !!answers[slotId];
    return (
      <span
        onDragOver={handleDragOver}
        onDrop={(e) => handleDrop(e, slotId)}
        className={`inline-flex items-center justify-center min-w-[80px] h-8 mx-1 px-2 rounded-lg border-2 transition-all duration-300 ${
          isFilled
            ? 'bg-emerald-100 border-emerald-400 text-emerald-700 shadow-sm'
            : 'border-dashed border-orange-300 bg-orange-100/50 animate-pulse'
        }`}
      >
        {isFilled ? (
          <>
            <span className="font-bold">{answers[slotId]}</span>
            <Check className="w-4 h-4 ml-1" />
          </>
        ) : (
          <span className="text-orange-300 text-xs">拖曳至此</span>
        )}
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-8 p-4 lg:p-8 bg-orange-50/30 rounded-3xl shadow-lg border border-orange-100 overflow-hidden relative min-h-screen">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-orange-600 hover:bg-orange-100 px-4 py-2 rounded-xl transition-colors font-bold"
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

      {/* Main Content */}
      <div className="space-y-8">
        <div className="space-y-2">
          <h2 className="text-3xl font-black text-orange-800 flex items-center gap-2">
            🌭 第二部分：借鑑「小腸」
          </h2>
          <p className="text-lg text-orange-700 font-medium">
            回憶小腸吸收食物的適應特徵，將正確的字眼拖曳到發光槽中：
          </p>
        </div>

        {/* Fill in the blanks text */}
        <div className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-sm border border-orange-100 space-y-4 text-gray-800 leading-relaxed text-lg">
          <p>a. 小腸很長，提供足夠時間讓腸道吸收食物。</p>
          <p>b. 小腸內的環狀摺疊進一步增加其 {renderDropZone('slot-b-1')}。</p>
          <p>c. 摺疊上有大量 {renderDropZone('slot-c-1')}，也可增加表面積以吸收食物。</p>
          <p>d. 絨毛的上皮細胞的表面有許多 {renderDropZone('slot-d-1')}，可大大增加 {renderDropZone('slot-d-2')} 以吸收食物。</p>
          <p>e. 絨毛的上皮十分薄，只由 {renderDropZone('slot-e-1')} 構成，這可大大縮短食物分子轉運的 {renderDropZone('slot-e-2')}。</p>
          <p>f. 上皮細胞具有許多 {renderDropZone('slot-f-1')}，能提供主動轉運所需的能量。</p>
          <p>g. 每條絨毛內都有一條淋巴管，稱為乳糜管，被密集的 {renderDropZone('slot-g-1')} 包圍着。乳糜管能迅速運走脂質，而微血管則迅速運走糖和氨基酸。這樣有助維持陡峭的 {renderDropZone('slot-g-2')} 以迅速吸收食物。</p>
          <p>h. 小腸肌肉壁的蠕動會引致絨毛隨之搖擺。這樣可增加絨毛與已消化的食物分子的接觸機會，促進吸收。</p>
        </div>

        {/* Word Bank */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-orange-800">詞彙庫 (Word Bank)</h3>
          <div className="flex flex-wrap gap-3 p-6 bg-white/50 rounded-2xl border border-orange-200 min-h-[100px]">
            {wordBank.map((word, index) => (
              <div
                key={`${word}-${index}`}
                draggable
                onDragStart={(e) => handleDragStart(e, word, index)}
                className="bg-orange-500 text-white px-4 py-2 rounded-full font-bold shadow-md cursor-grab active:cursor-grabbing hover:bg-orange-600 transition-colors select-none"
              >
                {word}
              </div>
            ))}
            {wordBank.length === 0 && (
              <p className="text-gray-400 italic flex items-center justify-center w-full">所有詞彙已填入！✨</p>
            )}
          </div>
        </div>

        {/* Multiple Choice */}
        <div className="space-y-6 pt-8 border-t border-orange-200">
          <p className="text-xl font-bold text-orange-900">以上哪些因素能應用在氣囊的設計上？（請勾選）</p>
          <div className="flex flex-wrap gap-4">
            {['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((factor) => (
              <label key={factor} className="flex items-center gap-2 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={selectedFactors.includes(factor)}
                  onChange={() => toggleFactor(factor)}
                  className="w-6 h-6 rounded-lg border-2 border-orange-300 text-orange-500 focus:ring-orange-400 transition-all cursor-pointer"
                />
                <span className="text-lg font-bold text-gray-600 group-hover:text-orange-600 transition-colors uppercase">{factor}</span>
              </label>
            ))}
          </div>
          
          {showSuccess && (
            <div className="flex items-center gap-3 text-emerald-600 font-black text-xl animate-bounce mt-4 bg-emerald-50 p-6 rounded-2xl border border-emerald-200 shadow-sm">
              <CheckCircle2 className="w-10 h-10 shrink-0" />
              <p>答對了！氣囊同樣運用了「增加表面積」、「極薄的屏障」與「豐富的微血管網」來最大化氣體交換效率！</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer Decoration */}
      <div className="mt-12 p-4 bg-orange-100/50 rounded-2xl border border-orange-200 flex items-start gap-3">
        <div className="bg-orange-500 text-white p-1 rounded-full">
          <Check className="w-4 h-4" />
        </div>
        <p className="text-orange-800 font-medium italic">
          提示：小腸與肺部（氣囊）雖然功能不同，但在「最大化交換效率」的設計邏輯上驚人地相似。
        </p>
      </div>
    </div>
  );
};

export default Part2Content;
