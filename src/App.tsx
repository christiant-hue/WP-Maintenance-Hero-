/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Database, 
  RefreshCw, 
  ShieldCheck, 
  Zap, 
  CheckCircle2, 
  AlertTriangle, 
  Cpu, 
  Clock, 
  Trophy, 
  ExternalLink, 
  Menu, 
  User, 
  Settings, 
  LayoutDashboard, 
  FileText, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  MessageSquare, 
  Plus, 
  Search, 
  Bell 
} from 'lucide-react';

// --- Types & Constants ---

type ToolType = 'backup' | 'update' | 'security' | 'optimize' | 'check';

interface Tool {
  id: ToolType;
  label: string;
  icon: React.ElementType;
  color: string;
}

const TOOLS: Tool[] = [
  { id: 'backup', label: 'Backup', icon: Database, color: '#2271b1' },
  { id: 'security', label: 'Security', icon: ShieldCheck, color: '#d63638' },
  { id: 'update', label: 'Update', icon: RefreshCw, color: '#ffb900' },
  { id: 'optimize', label: 'Optimize', icon: Zap, color: '#46b450' },
  { id: 'check', label: 'Check', icon: CheckCircle2, color: '#1d2327' },
];

interface TaskType {
  id: string;
  title: string;
  description: string;
  sequence: ToolType[];
  points: number;
}

const TASK_TYPES: TaskType[] = [
  { 
    id: 'malware', 
    title: 'Malware Cleanup', 
    description: 'Critical security breach detected!', 
    sequence: ['backup', 'security', 'update', 'optimize'], 
    points: 100 
  },
  { 
    id: 'core', 
    title: 'Core Update', 
    description: 'WordPress 6.5 is available.', 
    sequence: ['backup', 'update', 'check'], 
    points: 60 
  },
  { 
    id: 'performance', 
    title: 'Performance Boost', 
    description: 'Site loading speed is slow.', 
    sequence: ['backup', 'optimize', 'check'], 
    points: 60 
  },
  { 
    id: 'patch', 
    title: 'Security Patch', 
    description: 'Plugin vulnerability found.', 
    sequence: ['security', 'update', 'check'], 
    points: 50 
  },
];

type GameState = 'start' | 'playing' | 'gameover' | 'success';

// --- Components ---

const WPHeader = () => (
  <div className="h-8 bg-wp-dark flex items-center justify-between px-3 text-gray-300 text-xs fixed top-0 left-0 right-0 z-50">
    <div className="flex items-center gap-2 sm:gap-4">
      <div className="flex items-center gap-1 font-bold text-white truncate max-w-[120px] sm:max-w-none">
        <LayoutDashboard size={14} />
        <span className="truncate">WP Maintenance Hero</span>
      </div>
      <div className="hidden sm:flex items-center gap-3">
        <div className="flex items-center gap-1"><Plus size={12} /> New</div>
        <div className="flex items-center gap-1"><RefreshCw size={12} /> Updates</div>
        <div className="flex items-center gap-1"><MessageSquare size={12} /> 0</div>
      </div>
    </div>
    <div className="flex items-center gap-2 sm:gap-4">
      <div className="flex items-center gap-1 text-[10px] sm:text-xs truncate max-w-[100px] sm:max-w-none">
        <span className="hidden xs:inline">Howdy, </span>CloudFest Hero <User size={14} />
      </div>
    </div>
  </div>
);

const WPSidebar = () => (
  <div className="hidden md:flex flex-col w-40 bg-wp-dark h-screen fixed left-0 top-8 pt-4 text-gray-300 text-sm z-40">
    {[
      { icon: LayoutDashboard, label: 'Dashboard', active: true },
      { icon: FileText, label: 'Posts' },
      { icon: ImageIcon, label: 'Media' },
      { icon: FileText, label: 'Pages' },
      { icon: MessageSquare, label: 'Comments' },
      { icon: LayoutDashboard, label: 'Appearance' },
      { icon: Settings, label: 'Plugins' },
      { icon: User, label: 'Users' },
      { icon: Settings, label: 'Tools' },
      { icon: Settings, label: 'Settings' },
    ].map((item, i) => (
      <div key={i} className={`flex items-center gap-2 px-3 py-2 hover:bg-[#2c3338] hover:text-wp-blue cursor-pointer ${item.active ? 'bg-wp-blue text-white' : ''}`}>
        <item.icon size={16} />
        <span>{item.label}</span>
      </div>
    ))}
  </div>
);

interface Incident {
  question: string;
  options: string[];
  correctIndex: number;
}

const INCIDENTS: Incident[] = [
  {
    question: "Error establishing a database connection!",
    options: ["Check wp-config.php credentials", "Restart your local router", "Delete the database and start over"],
    correctIndex: 0
  },
  {
    question: "White Screen of Death after plugin update!",
    options: ["Buy more Server RAM", "Rename plugin folder via FTP", "Wait for it to fix itself"],
    correctIndex: 1
  },
  {
    question: "Sudden 500% traffic spike detected!",
    options: ["Panic and pull the plug", "Enable Object Caching & CDN", "Post a 'Help' thread on Reddit"],
    correctIndex: 1
  },
  {
    question: "Suspicious login from unknown IP!",
    options: ["Ignore, it's probably a fan", "Enable 2FA & Limit Login Attempts", "Delete the 'admin' user immediately"],
    correctIndex: 1
  },
  {
    question: "PHP Version deprecated by host!",
    options: ["Upgrade to PHP 8.4", "Stick with PHP 5.6 for 'stability'", "Switch to Node.js entirely"],
    correctIndex: 0
  },
  {
    question: "Google Search Console: 404 errors spike!",
    options: ["Redirect all to Homepage", "Fix broken links & Setup 301s", "Ignore, 404 is a feature"],
    correctIndex: 1
  },
  {
    question: "Customer reports: Site is slow!",
    options: ["Install 10 more plugins", "Optimize images & DB", "Tell them to get better internet"],
    correctIndex: 1
  },
  {
    question: "Plugin conflict: Slider vs. Gallery!",
    options: ["Deactivate both", "Debug with Query Monitor", "Delete the site"],
    correctIndex: 1
  }
];

export default function App() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [timer, setTimer] = useState(45);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [cpuLoad, setCpuLoad] = useState(0);
  const [queue, setQueue] = useState<TaskType[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [shake, setShake] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<'success' | 'error' | null>(null);
  const [activeIncident, setActiveIncident] = useState<Incident | null>(null);

  const gameInterval = useRef<NodeJS.Timeout | null>(null);
  const taskInterval = useRef<NodeJS.Timeout | null>(null);
  const incidentTimeout = useRef<NodeJS.Timeout | null>(null);

  const [totalClicks, setTotalClicks] = useState(0);
  const [correctClicks, setCorrectClicks] = useState(0);
  const [tasksCompleted, setTasksCompleted] = useState(0);

  // --- Game Logic ---

  const startGame = () => {
    setGameState('playing');
    setTimer(45);
    setScore(0);
    setCombo(1);
    setCpuLoad(0);
    setQueue([TASK_TYPES[Math.floor(Math.random() * TASK_TYPES.length)]]);
    setCurrentStepIndex(0);
    setTotalClicks(0);
    setCorrectClicks(0);
    setTasksCompleted(0);
    setActiveIncident(null);
    // First incident happens faster to ensure it appears
    scheduleNextIncident(true);
  };

  const scheduleNextIncident = (first: boolean = false) => {
    if (incidentTimeout.current) clearTimeout(incidentTimeout.current);
    // Increased delay: 5s for first, then 12-18s for others
    const delay = first ? 5000 : (12000 + Math.random() * 6000); 
    incidentTimeout.current = setTimeout(() => {
      setActiveIncident(prev => {
        if (prev) return prev;
        return INCIDENTS[Math.floor(Math.random() * INCIDENTS.length)];
      });
    }, delay);
  };

  const handleIncidentChoice = (index: number) => {
    if (!activeIncident) return;

    if (index === activeIncident.correctIndex) {
      setScore(prev => prev + 250);
      setCpuLoad(prev => Math.max(0, prev - 15));
      setLastFeedback('success');
    } else {
      setScore(prev => Math.max(0, prev - 100));
      setCpuLoad(prev => Math.min(100, prev + 20));
      setLastFeedback('error');
      setShake(true);
      setTimeout(() => setShake(false), 200);
    }

    setActiveIncident(null);
    setTimeout(() => setLastFeedback(null), 500);
    scheduleNextIncident();
  };

  const endGame = (success: boolean) => {
    setGameState(success ? 'success' : 'gameover');
    if (gameInterval.current) clearInterval(gameInterval.current);
    if (taskInterval.current) clearInterval(taskInterval.current);
    if (incidentTimeout.current) clearTimeout(incidentTimeout.current);
    setActiveIncident(null);
  };

  const spawnTask = useCallback(() => {
    setQueue(prev => {
      if (prev.length >= 5) return prev;
      const newTask = TASK_TYPES[Math.floor(Math.random() * TASK_TYPES.length)];
      return [...prev, newTask];
    });
  }, []);

  useEffect(() => {
    if (gameState === 'playing') {
      gameInterval.current = setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) {
            endGame(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      taskInterval.current = setInterval(() => {
        spawnTask();
      }, 4000);

      return () => {
        if (gameInterval.current) clearInterval(gameInterval.current);
        if (taskInterval.current) clearInterval(taskInterval.current);
        if (incidentTimeout.current) clearTimeout(incidentTimeout.current);
      };
    }
  }, [gameState, spawnTask]);

  useEffect(() => {
    if (gameState === 'playing' && !activeIncident) {
      const loadIncrease = queue.length * 2.8;
      const interval = setInterval(() => {
        setCpuLoad(prev => {
          const next = prev + (loadIncrease / 10);
          if (next >= 100) {
            endGame(false);
            return 100;
          }
          return next;
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [gameState, queue.length, activeIncident]);

  const handleToolClick = (toolId: ToolType) => {
    if (gameState !== 'playing' || queue.length === 0 || activeIncident) return;

    setTotalClicks(prev => prev + 1);
    const currentTask = queue[0];
    const expectedTool = currentTask.sequence[currentStepIndex];

    if (toolId === expectedTool) {
      // Correct
      setCorrectClicks(prev => prev + 1);
      setLastFeedback('success');
      setTimeout(() => setLastFeedback(null), 200);
      
      if (currentStepIndex === currentTask.sequence.length - 1) {
        // Task Complete
        setScore(prev => prev + (currentTask.points * combo));
        setCombo(prev => Math.min(prev + 0.5, 5));
        setQueue(prev => prev.slice(1));
        setCurrentStepIndex(0);
        setCpuLoad(prev => Math.max(0, prev - 22));
        setTasksCompleted(prev => prev + 1);
      } else {
        setCurrentStepIndex(prev => prev + 1);
      }
    } else {
      // Wrong
      setLastFeedback('error');
      setTimeout(() => setLastFeedback(null), 300);
      setShake(true);
      setTimeout(() => setShake(false), 200);
      setCombo(1);
      setCpuLoad(prev => Math.min(100, prev + 15));
    }
  };

  const calculateFinalStats = () => {
    const accuracy = totalClicks > 0 ? (correctClicks / totalClicks) : 0;
    const speedBonus = (tasksCompleted / 30) * 1000; // Tasks per second bonus
    const technicalDebtPenalty = cpuLoad * 6;
    const finalScore = Math.max(0, (score * accuracy) + speedBonus - technicalDebtPenalty);
    
    return {
      finalScore: Math.floor(finalScore),
      accuracy: Math.floor(accuracy * 100),
      tasks: tasksCompleted,
      load: Math.floor(cpuLoad)
    };
  };

  const getRank = (stats: ReturnType<typeof calculateFinalStats>) => {
    const s = stats.finalScore;
    if (s > 3500) return { title: 'The 10x Developer', grade: 'S++', color: '#46b450', msg: 'You don\'t write code, you manifest it. The server is actually cooling down when you touch it.' };
    if (s > 3100) return { title: 'Assembly Language Poet', grade: 'S+', color: '#46b450', msg: 'You speak directly to the silicon. Your code is so efficient it runs on a potato.' };
    if (s > 2800) return { title: 'Kubernetes Whisperer', grade: 'S', color: '#2271b1', msg: 'Your orchestration is flawless. YAML is your native tongue and Kubernetes is your playground.' };
    if (s > 2500) return { title: 'Vim Sorcerer Supreme', grade: 'A++', color: '#2271b1', msg: 'You exit Vim with a single thought. Your muscle memory is a national treasure.' };
    if (s > 2200) return { title: 'Git Rebase Surgeon', grade: 'A+', color: '#2271b1', msg: 'You force push with absolute confidence. Merge conflicts are child\'s play for you.' };
    if (s > 1900) return { title: 'Tailwind CSS Wizard', grade: 'A', color: '#2271b1', msg: 'You build entire UIs with just utility classes. Flexbox and Grid obey your every command.' };
    if (s > 1600) return { title: 'PHP 8.4 Strict-Type Purist', grade: 'B++', color: '#ffb900', msg: 'No mixed types allowed. Your code is so clean it\'s practically sterile.' };
    if (s > 1400) return { title: 'CSS Grid Architect', grade: 'B+', color: '#ffb900', msg: 'Centering a div in 3D space is easy for you. IE11 is just a distant, bad memory.' };
    if (s > 1200) return { title: 'Flexbox Master', grade: 'B', color: '#ffb900', msg: 'You can align anything, anywhere. You are the master of the layout universe.' };
    if (s > 1000) return { title: 'Stack Overflow Senior Contributor', grade: 'C++', color: '#ffb900', msg: 'You copy-paste with surgical precision. You know exactly which answer to trust.' };
    if (s > 800) return { title: 'jQuery Legacy Maintainer', grade: 'C+', color: '#ffb900', msg: 'You still remember the days of $.ajax and document.ready. A true veteran of the web.' };
    if (s > 600) return { title: 'Legacy Code Archaeologist', grade: 'C', color: '#ffb900', msg: 'You survived a site running on PHP 5.2 and tables for layout. You\'ve seen things.' };
    if (s > 400) return { title: 'Fullstack Copy-Paster', grade: 'D++', color: '#d63638', msg: 'You know where to find the code, but not necessarily what it does. It works... mostly.' };
    if (s > 200) return { title: 'Console.log Enthusiast', grade: 'D+', color: '#d63638', msg: 'Debugging by print, one log at a time. It\'s slow, but it gets the job done... eventually.' };
    if (s > 50) return { title: 'Script Kiddie', grade: 'D', color: '#d63638', msg: 'You found the "Update" button, but you forgot to check for backups. Living on the edge!' };
    return { title: 'Internet Explorer 6 Enthusiast', grade: 'F', color: '#d63638', msg: 'You still use <marquee> tags and upload via 56k modem. Please stop, for everyone\'s sake.' };
  };

  // --- Render Helpers ---

  if (gameState === 'start') {
    return (
      <div className="min-h-screen bg-wp-bg flex flex-col overflow-y-auto">
        <WPHeader />
        <div className="flex flex-1 pt-8">
          <WPSidebar />
          <div className="flex-1 flex flex-col items-center justify-start sm:justify-center p-4 md:p-6 md:ml-40 py-12">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-md w-full bg-white p-6 md:p-8 shadow-sm border border-gray-200 rounded-sm text-center"
            >
              <div className="w-20 h-20 bg-wp-blue rounded-full flex items-center justify-center mx-auto mb-6 text-white shadow-lg shadow-wp-blue/20">
                <LayoutDashboard size={40} />
              </div>
              <h1 className="text-2xl font-bold mb-2">WP Maintenance Hero</h1>
              <p className="text-gray-500 mb-6 italic text-sm">CloudFest 2026 Edition</p>
              
              <div className="text-left space-y-4 mb-8 text-sm text-gray-700">
                <p>Maintenance is not just clicking "Update". It's a professional sequence of steps to keep sites healthy.</p>
                <div className="bg-wp-bg p-4 border-l-4 border-wp-blue rounded-r-sm">
                  <strong className="text-wp-blue block mb-2">Mission Briefing:</strong>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <div className="mt-1 text-wp-blue"><CheckCircle2 size={14} /></div>
                      <span>Follow the tool sequence for each incident.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="mt-1 text-wp-red"><AlertTriangle size={14} /></div>
                      <span>Don't let the CPU Load reach 100% (WSoD).</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="mt-1 text-wp-green"><Zap size={14} /></div>
                      <span>Maintain combos for massive score multipliers.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="mt-1 text-wp-yellow"><Bell size={14} /></div>
                      <span>Solve random incidents for massive bonus points!</span>
                    </li>
                  </ul>
                </div>
              </div>

              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={startGame}
                className="w-full bg-wp-blue text-white py-4 rounded-sm font-bold hover:bg-[#135e96] transition-colors shadow-md active:shadow-inner"
              >
                INITIATE MAINTENANCE SPRINT
              </motion.button>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'gameover') {
    return (
      <div className="min-h-screen bg-wp-dark flex flex-col items-center justify-start sm:justify-center p-6 text-center overflow-y-auto py-12">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md bg-white p-8 rounded-sm shadow-2xl"
        >
          <div className="text-wp-red mb-6">
            <motion.div
              animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <AlertTriangle size={80} className="mx-auto" />
            </motion.div>
          </div>
          <h1 className="text-4xl font-bold mb-4 text-wp-red">WSoD!</h1>
          <p className="text-xl text-gray-600 mb-8 font-medium">The server collapsed under technical debt. Your Rank: <span className="text-wp-red font-black">Internet Explorer 6 Enthusiast</span></p>
          
          <div className="bg-gray-100 p-6 rounded-lg mb-8 border-2 border-dashed border-wp-red/20">
            <p className="text-sm uppercase tracking-widest text-gray-500 mb-1">Base Score</p>
            <p className="text-5xl font-black text-wp-dark">{Math.floor(score)}</p>
          </div>

          <div className="flex flex-col gap-3">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={startGame}
              className="bg-wp-blue text-white py-4 px-8 rounded-sm font-bold text-lg hover:bg-[#135e96] transition-colors shadow-lg"
            >
              REBOOT & TRY AGAIN
            </motion.button>
            <a 
              href="https://wp-wartung24.de/leistung/wordpress-wartung/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 text-wp-blue font-bold hover:underline mt-4"
            >
              Let professionals handle it <ExternalLink size={16} />
            </a>
          </div>
        </motion.div>
      </div>
    );
  }

  if (gameState === 'success') {
    const stats = calculateFinalStats();
    const rank = getRank(stats);
    return (
      <div className="min-h-screen bg-wp-bg flex flex-col overflow-y-auto">
        <WPHeader />
        <div className="flex flex-1 pt-8">
          <WPSidebar />
          <div className="flex-1 flex flex-col items-center justify-start sm:justify-center p-4 md:p-6 md:ml-40 py-12">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-md w-full bg-white p-6 md:p-8 shadow-xl border border-gray-200 rounded-sm text-center"
            >
              <div className="text-wp-green mb-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1, rotate: 360 }}
                  transition={{ type: 'spring', damping: 10 }}
                >
                  <Trophy size={80} className="mx-auto" />
                </motion.div>
              </div>
              <h1 className="text-2xl font-bold mb-1">Sprint Complete!</h1>
              <p className="text-wp-blue font-black text-xl mb-6">{rank.title}</p>
              
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-wp-bg p-3 rounded-sm border border-gray-100">
                  <p className="text-[10px] text-gray-400 uppercase font-bold">Net Performance</p>
                  <p className="text-2xl font-black">{stats.finalScore}</p>
                </div>
                <div className="bg-wp-bg p-3 rounded-sm border border-gray-100">
                  <p className="text-[10px] text-gray-400 uppercase font-bold">Grade</p>
                  <p className="text-2xl font-black" style={{ color: rank.color }}>{rank.grade}</p>
                </div>
                <div className="bg-wp-bg p-3 rounded-sm border border-gray-100">
                  <p className="text-[10px] text-gray-400 uppercase font-bold">Accuracy</p>
                  <p className="text-xl font-bold">{stats.accuracy}%</p>
                </div>
                <div className="bg-wp-bg p-3 rounded-sm border border-gray-100">
                  <p className="text-[10px] text-gray-400 uppercase font-bold">Tasks Done</p>
                  <p className="text-xl font-bold">{stats.tasks}</p>
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-8 italic">"{rank.msg}"</p>

              <div className="bg-blue-50 p-5 rounded-sm text-sm text-blue-800 mb-8 border-l-4 border-wp-blue text-left">
                <p className="font-bold mb-2 flex items-center gap-2">
                  <Zap size={16} /> WP-Wartung24 Insight:
                </p>
                <div className="space-y-3">
                  <p>Professional maintenance is the heartbeat of a successful digital presence. It's not just about uptime; it's about the security of your business and the trust of your customers.</p>
                  <p className="font-bold text-wp-blue">Every second of downtime is a lost opportunity. WP-Wartung24 ensures your business never misses a beat, allowing you to focus on what you love while we handle the technical complexity.</p>
                  <p className="italic text-xs opacity-75">"Technical debt is a silent killer. Our experts transform your legacy burden into a competitive advantage."</p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <motion.a 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  href="https://wp-wartung24.de/leistung/wordpress-wartung/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full bg-wp-blue text-white py-4 rounded-sm font-bold hover:bg-[#135e96] transition-colors flex items-center justify-center gap-2 shadow-lg"
                >
                  VISIT WP-WARTUNG24.DE <ExternalLink size={18} />
                </motion.a>
                <button 
                  onClick={startGame}
                  className="text-gray-400 hover:text-wp-dark text-xs font-bold uppercase tracking-widest mt-2"
                >
                  Play another round
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-wp-bg flex flex-col select-none">
      <WPHeader />
      
      <div className="flex flex-1 pt-8 pb-32">
        <WPSidebar />
        
        <main className="flex-1 p-4 md:ml-40 overflow-y-auto">
          {/* Dashboard Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <motion.div 
              className="bg-white p-4 border border-gray-200 shadow-sm rounded-sm"
              animate={timer < 10 ? { scale: [1, 1.05, 1] } : {}}
              transition={{ repeat: Infinity, duration: 1 }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Time Left</span>
                <Clock size={14} className={timer < 10 ? 'text-wp-red' : 'text-gray-300'} />
              </div>
              <p className={`text-2xl font-black ${timer < 10 ? 'text-wp-red' : 'text-wp-dark'}`}>{timer}s</p>
            </motion.div>
            
            <div className="bg-white p-4 border border-gray-200 shadow-sm rounded-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Score</span>
                <Trophy size={14} className="text-wp-yellow" />
              </div>
              <motion.p 
                key={score}
                initial={{ scale: 1.2, color: '#2271b1' }}
                animate={{ scale: 1, color: '#1d2327' }}
                className="text-2xl font-black"
              >
                {Math.floor(score)}
              </motion.p>
            </div>

            <div className="bg-white p-4 border border-gray-200 shadow-sm rounded-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Combo</span>
                <Zap size={14} className="text-wp-blue" />
              </div>
              <motion.p 
                key={combo}
                animate={{ scale: [1, 1.3, 1] }}
                className="text-2xl font-black text-wp-blue"
              >
                x{combo.toFixed(1)}
              </motion.p>
            </div>

            <div className="bg-white p-4 border border-gray-200 shadow-sm rounded-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">CPU Load</span>
                <Cpu size={14} className={cpuLoad > 70 ? 'text-wp-red' : 'text-gray-300'} />
              </div>
              <div className="w-full bg-gray-100 h-2 mt-2 rounded-full overflow-hidden border border-gray-200">
                <motion.div 
                  className={`h-full ${cpuLoad > 80 ? 'bg-wp-red' : cpuLoad > 50 ? 'bg-wp-yellow' : 'bg-wp-green'}`}
                  animate={{ width: `${cpuLoad}%` }}
                />
              </div>
              <p className={`text-[10px] mt-1 font-black ${cpuLoad > 80 ? 'text-wp-red' : 'text-gray-500'}`}>{Math.floor(cpuLoad)}%</p>
            </div>
          </div>

          {/* Active Workbench */}
          <div className="mb-6">
            <h2 className="text-sm font-black mb-4 flex items-center gap-2 text-gray-500 uppercase tracking-widest">
              <LayoutDashboard size={16} className="text-wp-blue" />
              Active Maintenance Workbench
            </h2>
            
            <AnimatePresence mode="wait">
              {queue.length > 0 ? (
                <motion.div 
                  key={queue[0].id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`bg-white border-l-4 border-wp-blue p-8 shadow-md rounded-sm relative overflow-hidden ${shake ? 'animate-shake' : ''}`}
                >
                  {/* Background Watermark */}
                  <div className="absolute -right-8 -bottom-8 text-gray-50 opacity-[0.03] pointer-events-none">
                    <LayoutDashboard size={200} />
                  </div>

                  <div className="flex items-start justify-between mb-6 relative z-10">
                    <div>
                      <h3 className="text-2xl font-black text-wp-dark leading-tight">{queue[0].title}</h3>
                      <p className="text-gray-500 font-medium">{queue[0].description}</p>
                    </div>
                    <div className="bg-blue-50 text-wp-blue px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border border-blue-100">
                      {queue.length} TASK{queue.length > 1 ? 'S' : ''} PENDING
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4 mt-6 sm:mt-10 relative z-10">
                    {queue[0].sequence.map((step, idx) => {
                      const ToolIcon = TOOLS.find(t => t.id === step)?.icon || Database;
                      const isCompleted = idx < currentStepIndex;
                      const isCurrent = idx === currentStepIndex;
                      
                      return (
                        <React.Fragment key={idx}>
                          <div className="flex flex-col items-center gap-2 sm:gap-3">
                            <motion.div 
                              animate={{ 
                                scale: isCurrent ? 1.15 : 1,
                                backgroundColor: isCompleted ? '#46b450' : isCurrent ? '#2271b1' : '#f8f9fa',
                                color: isCompleted || isCurrent ? '#fff' : '#d1d5db',
                                boxShadow: isCurrent ? '0 10px 15px -3px rgba(34, 113, 177, 0.3)' : 'none'
                              }}
                              className="w-10 h-10 sm:w-14 sm:h-14 rounded-full flex items-center justify-center border-2 border-transparent transition-all"
                            >
                              <ToolIcon size={20} className="sm:size-[28px]" />
                              {isCompleted && (
                                <motion.div 
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="absolute -top-1 -right-1 bg-white text-wp-green rounded-full p-0.5 shadow-sm opacity-60 scale-75"
                                >
                                  <CheckCircle2 size={12} className="sm:size-[16px]" />
                                </motion.div>
                              )}
                            </motion.div>
                            <span className={`text-[8px] sm:text-[9px] uppercase font-black tracking-tighter ${isCurrent ? 'text-wp-blue' : 'text-gray-300'}`}>
                              {step}
                            </span>
                          </div>
                          {idx < queue[0].sequence.length - 1 && (
                            <div className={`h-[1px] sm:h-[2px] w-4 sm:w-10 ${isCompleted ? 'bg-wp-green' : 'bg-gray-100'}`} />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                <div className="bg-white p-16 text-center border-2 border-dashed border-gray-200 rounded-sm text-gray-300">
                  <CheckCircle2 size={64} className="mx-auto mb-4 opacity-10" />
                  <p className="font-bold uppercase tracking-widest text-sm">Server Status: Optimized</p>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Queue Preview */}
          {queue.length > 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 opacity-50">
              {queue.slice(1).map((task, i) => (
                <div key={i} className="bg-white p-4 border-l-2 border-gray-200 text-xs shadow-sm rounded-sm">
                  <p className="font-black uppercase tracking-tighter text-wp-dark mb-1">{task.title}</p>
                  <p className="text-gray-500 truncate font-medium">{task.description}</p>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Tool Bar (Input) */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-3 sm:p-6 z-50 md:ml-40 shadow-[0_-10px_20px_-5px_rgba(0,0,0,0.05)]">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between gap-2 sm:gap-6">
            {TOOLS.map((tool) => (
              <motion.button
                key={tool.id}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.9, y: 0 }}
                onClick={() => handleToolClick(tool.id)}
                className="flex-1 flex flex-col items-center gap-1 sm:gap-2 group"
              >
                <div 
                  className="w-12 h-12 sm:w-20 sm:h-20 rounded-lg sm:rounded-xl flex items-center justify-center text-white shadow-lg group-hover:brightness-110 transition-all relative overflow-hidden"
                  style={{ backgroundColor: tool.color }}
                >
                  <tool.icon size={24} className="sm:size-[32px]" />
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-active:opacity-100 transition-opacity" />
                </div>
                <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-wider text-gray-500 group-hover:text-wp-dark transition-colors truncate w-full text-center">{tool.label}</span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Incident Popup (WordPress Admin Style) */}
      <AnimatePresence>
        {activeIncident && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-wp-dark/40 backdrop-blur-sm">
            <motion.div 
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="max-w-lg w-full bg-white shadow-[0_20px_50px_rgba(0,0,0,0.2)] border border-[#c3c4c7] rounded-sm overflow-hidden"
            >
              <div className="bg-[#f0f0f1] border-b border-[#c3c4c7] px-4 py-2 flex items-center justify-between">
                <div className="flex items-center gap-2 text-wp-red font-bold text-sm uppercase tracking-wider">
                  <AlertTriangle size={16} />
                  <span>Critical System Notice</span>
                </div>
                <div className="text-[10px] text-gray-400 font-mono">ID: {Math.floor(Math.random() * 10000)}</div>
              </div>
              
              <div className="p-6 border-l-4 border-wp-red">
                <h3 className="text-lg font-bold text-wp-dark mb-4 leading-tight">
                  {activeIncident.question}
                </h3>
                
                <div className="space-y-2">
                  {activeIncident.options.map((option, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleIncidentChoice(idx)}
                      className="w-full text-left px-4 py-3 bg-white hover:bg-wp-bg border border-[#c3c4c7] hover:border-wp-blue text-wp-blue font-medium text-sm transition-all rounded-sm flex items-center justify-between group"
                    >
                      <span>{option}</span>
                      <div className="w-4 h-4 rounded-full border border-[#c3c4c7] group-hover:border-wp-blue flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-wp-blue opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="bg-[#f0f0f1] border-t border-[#c3c4c7] p-3 text-right">
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                  Action required to maintain server stability
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Visual Feedback Overlay */}
      <AnimatePresence>
        {lastFeedback && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5, rotate: lastFeedback === 'success' ? 0 : -10 }}
            animate={{ opacity: 1, scale: 1.2, rotate: 0 }}
            exit={{ opacity: 0, scale: 1.5 }}
            className="fixed inset-0 pointer-events-none flex items-center justify-center z-[100]"
          >
            <div className={`p-12 rounded-full shadow-2xl backdrop-blur-sm ${lastFeedback === 'success' ? 'bg-wp-green/10 text-wp-green' : 'bg-wp-red/10 text-wp-red'}`}>
              {lastFeedback === 'success' ? <CheckCircle2 size={160} /> : <AlertTriangle size={160} />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
