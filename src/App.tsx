/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wind, Search, AlertTriangle, ArrowLeft, ChevronRight } from 'lucide-react';
import Part1Content from './components/Part1Content';
import Part2Content from './components/Part2Content';
import Part5Content from './components/Part5Content';

type Section = 'home' | 'part1' | 'part2' | 'part5';

interface CardProps {
  title: string;
  emoji: string;
  color: string;
  icon: React.ReactNode;
  onClick: () => void;
  description: string;
}

const TaskCard = ({ title, emoji, color, icon, onClick, description }: CardProps) => (
  <motion.div
    whileHover={{ y: -8, scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`cursor-pointer p-8 rounded-3xl shadow-xl transition-all duration-300 ${color} flex flex-col items-center text-center space-y-4 border-4 border-white/50`}
  >
    <div className="bg-white/40 p-4 rounded-2xl mb-2">
      {icon}
    </div>
    <h3 className="text-2xl font-bold text-gray-800">{title}</h3>
    <p className="text-4xl">{emoji}</p>
    <p className="text-gray-600 font-medium">{description}</p>
    <div className="mt-4 bg-white/60 px-4 py-2 rounded-full flex items-center text-sm font-bold text-gray-700">
      開始探索 <ChevronRight className="ml-1 w-4 h-4" />
    </div>
  </motion.div>
);

export default function App() {
  const [currentSection, setCurrentSection] = useState<Section>('home');

  const renderContent = () => {
    switch (currentSection) {
      case 'part1':
        return (
          <div className="max-w-7xl mx-auto px-4">
            <Part1Content onBack={() => setCurrentSection('home')} />
          </div>
        );
      case 'part2':
        return (
          <div className="max-w-7xl mx-auto px-4">
            <Part2Content onBack={() => setCurrentSection('home')} />
          </div>
        );
      case 'part5':
        return (
          <div className="max-w-7xl mx-auto px-4">
            <Part5Content onBack={() => setCurrentSection('home')} />
          </div>
        );
      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto px-4">
            <TaskCard
              title="第一部分：提取設計靈感"
              emoji="🏃‍♂️💨"
              color="bg-sky-200"
              icon={<Wind className="w-10 h-10 text-sky-600" />}
              onClick={() => setCurrentSection('part1')}
              description="從運動與呼吸中尋找靈感"
            />
            <TaskCard
              title="第二部分：借鑑「小腸」"
              emoji="🌭🔍"
              color="bg-orange-200"
              icon={<Search className="w-10 h-10 text-orange-600" />}
              onClick={() => setCurrentSection('part2')}
              description="探索吸收與交換的共通點"
            />
            <TaskCard
              title="第五部分：延伸挑戰題"
              emoji="🚭🫁"
              color="bg-purple-200"
              icon={<AlertTriangle className="w-10 h-10 text-purple-600" />}
              onClick={() => setCurrentSection('part5')}
              description="挑戰你的肺部健康知識"
            />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCF0] font-sans text-gray-900 selection:bg-sky-100">
      {/* Header */}
      <header className="pt-12 pb-8 text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-5xl md:text-6xl font-black tracking-tight text-gray-800 mb-4">
            人體氣體交換站 <span className="inline-block animate-pulse">🫁</span>
          </h1>
          <p className="text-xl text-gray-500 font-medium max-w-2xl mx-auto">
            歡迎來到互動教學中心！讓我們一起探索呼吸系統的奧妙，了解氧氣與二氧化碳是如何在我們體內穿梭的。
          </p>
        </motion.div>
      </header>

      {/* Main Content */}
      <main className="pb-20">
        <div className="container mx-auto">
          {currentSection !== 'home' && currentSection !== 'part1' && currentSection !== 'part2' && currentSection !== 'part5' && (
            <motion.button
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => setCurrentSection('home')}
              className="mb-8 ml-4 md:ml-12 flex items-center text-gray-500 hover:text-gray-800 font-bold transition-colors bg-white/80 px-6 py-3 rounded-full shadow-sm hover:shadow-md"
            >
              <ArrowLeft className="mr-2 w-5 h-5" /> 返回主頁
            </motion.button>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={currentSection}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Footer Decoration */}
      <footer className="fixed bottom-0 w-full h-2 bg-gradient-to-r from-sky-200 via-orange-200 to-purple-200 opacity-50" />
    </div>
  );
}
