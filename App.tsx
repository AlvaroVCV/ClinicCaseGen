import React, { useState, useCallback, useEffect } from 'react';
import { generateClinicalCase, generateComplication } from './services/geminiService';

declare const jspdf: any;

// --- Icon Components ---
const Icon: React.FC<{ path: string; className?: string }> = ({ path, className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}>
        <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
);
const ICONS = {
    LOGO: "M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 0 1-2.25 2.25M16.5 7.5V18a2.25 2.25 0 0 0 2.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 0 0 2.25 2.25h13.5M6 7.5h3v3H6v-3Z",
    SUN: "M12 3v2.25m6.364.364l-1.591 1.591M21 12h-2.25m-.364 6.364l-1.591-1.591M12 18.75V21m-4.95-4.243l-1.59-1.59M3 12h2.25m.364-6.364L5.05 7.05M12 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z",
    MOON: "M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z",
    HISTORY: "M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25",
    USER: "M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z",
    CLIPBOARD: "M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 6.25 6h.25M12 6h3.75a2.25 2.25 0 0 1 2.25 2.25v11.25a2.25 2.25 0 0 1-2.25 2.25H6.25a2.25 2.25 0 0 1-2.25-2.25V8.25a2.25 2.25 0 0 1 2.25-2.25h3.75M12 6a2.25 2.25 0 0 0-2.25-2.25H6.25A2.25 2.25 0 0 0 4 6v12a2.25 2.25 0 0 0 2.25 2.25h10.5A2.25 2.25 0 0 0 19 18V8.25a2.25 2.25 0 0 0-2.25-2.25h-2.25",
    HEART: "M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z",
    BEAKER: "M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75",
    PILLS: "M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.47 2.118 2.25 2.25 0 0 0-2.47-2.118c-.113.03-.223.067-.33.1v-5.163h3.423a.75.75 0 0 1 .465.145l4.33 3.48a3.75 3.75 0 0 1 .432 4.96l-.707.707a3.75 3.75 0 0 1-5.303 0l-1.768-1.767a.75.75 0 0 1 1.06-1.06l1.768 1.767a2.25 2.25 0 0 0 3.182 0l.707-.707a2.25 2.25 0 0 0-.432-3.18l-4.33-3.48a.75.75 0 0 1-.465-.145H2.25V8.622c.113-.03.223-.067.33-.1a2.25 2.25 0 0 0 2.47-2.118 2.25 2.25 0 0 1 2.47-2.118 2.25 2.25 0 0 0 0 4.236 2.25 2.25 0 0 1 2.47 2.118 2.25 2.25 0 0 0 2.47 2.118c.113-.03.223-.067.33-.1v5.163h-3.423a.75.75 0 0 1-.465-.145l-4.33-3.48a3.75 3.75 0 0 1-.432-4.96l.707-.707a3.75 3.75 0 0 1 5.303 0l1.768 1.767a.75.75 0 0 1-1.06 1.06l-1.768-1.767a2.25 2.25 0 0 0-3.182 0l-.707.707a2.25 2.25 0 0 0 .432 3.18l4.33 3.48a.75.75 0 0 1 .465.145H16.5v2.25h.75a.75.75 0 0 0 0-1.5h-2.25a.75.75 0 0 0-.75.75v3a.75.75 0 0 0 .75.75h3.75a.75.75 0 0 0 0-1.5H18v-2.25a.75.75 0 0 0-.75-.75h-2.25a.75.75 0 0 0-.75.75v3a.75.75 0 0 0 .75.75h3.75a.75.75 0 0 0 0-1.5H18V18h2.25a.75.75 0 0 0 0-1.5h-2.25a.75.75 0 0 0-.75.75v3a.75.75 0 0 0 .75.75h3.75a.75.75 0 0 0 0-1.5H18v-2.25a.75.75 0 0 0-.75-.75h-3.38a3.75 3.75 0 0 0-3.485 2.189 3.75 3.75 0 0 0-3.485-2.189H2.25v2.25h-1.5a.75.75 0 0 0 0 1.5h1.5v3a.75.75 0 0 0 .75.75h3a.75.75 0 0 0 .75-.75v-3a.75.75 0 0 0-.75-.75H3v-2.25a.75.75 0 0 0-.75-.75h-1.5a.75.75 0 0 0 0 1.5h.03c.12 1.29.98 2.37 2.03 2.684a3.75 3.75 0 0 1 1.696 6.516.75.75 0 0 0 1.06 1.06 3.75 3.75 0 0 1-1.695-6.516 2.25 2.25 0 0 0-2.03-2.684H.75a.75.75 0 0 0-.75.75v3a.75.75 0 0 0 .75.75H3a.75.75 0 0 0 .75-.75v-3a.75.75 0 0 0-.75-.75H.75a.75.75 0 0 0-.75.75v3a.75.75 0 0 0 .75.75h3a.75.75 0 0 0 .75-.75v-3a.75.75 0 0 0-.75-.75H.75a.75.75 0 0 0 0 1.5h2.25v3h-2.25a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 .75-.75v-3a.75.75 0 0 0-.75-.75H.75a.75.75 0 0 0-.75.75v4.5a.75.75 0 0 0 .75.75h3a.75.75 0 0 0 .75-.75v-4.5a.75.75 0 0 0-.75-.75H.75a.75.75 0 0 0 0 1.5h2.25V18h-2.25a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 .75-.75v-3a.75.75 0 0 0-.75-.75H.75a.75.75 0 0 0-.75.75v3a.75.75 0 0 0 .75.75h3a.75.75 0 0 0 .75-.75v-3a.75.75 0 0 0-.75-.75H.75a.75.75 0 0 0 0 1.5h2.25v3h-2.25a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 .75-.75v-3a.75.75 0 0 0-.75-.75H.75a.75.75 0 0 0-.75.75v4.5a.75.75 0 0 0 .75.75h3a.75.75 0 0 0 .75-.75v-4.5a.75.75 0 0 0-.75-.75h-.03z",
    CHEVRON: "M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z",
    TRASH: "M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12.576 0c-.229.056-.459.113-.69.175m11.265 0A48.11 48.11 0 0 1 12 5.69c-2.255 0-4.363.3-6.28.872m11.265 0c-.229.056-.459.113-.69.175m-11.265 0c-.229.056-.459.113-.69.175M9 4.125l.173-1.04a2.25 2.25 0 0 1 2.22-1.83h1.214a2.25 2.25 0 0 1 2.22 1.83l.173 1.04M9 4.125a2.25 2.25 0 0 0-2.25 2.25v.75h9v-.75a2.25 2.25 0 0 0-2.25-2.25H9Z",
};

// --- Helper Components ---

const Header: React.FC<{ onToggleHistory: () => void; onToggleTheme: () => void; theme: string }> = ({ onToggleHistory, onToggleTheme, theme }) => (
    <header className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-lg sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <Icon path={ICONS.LOGO} className="w-8 h-8 text-blue-600 dark:text-blue-500" />
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-200">
                    CliniGen AI
                </h1>
            </div>
            <div className="flex items-center gap-2">
                <button onClick={onToggleHistory} title="Ver Historial" className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                    <Icon path={ICONS.HISTORY} className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                </button>
                <button onClick={onToggleTheme} title="Cambiar Tema" className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                    <Icon path={theme === 'light' ? ICONS.MOON : ICONS.SUN} className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                </button>
            </div>
        </div>
    </header>
);

const LoadingSpinner: React.FC = () => (
    <div className="flex flex-col items-center justify-center text-center text-slate-600 dark:text-slate-400 p-8">
        <svg className="animate-spin h-10 w-10 text-blue-600 dark:text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="mt-4 text-lg font-semibold">Consultando al especialista...</p>
        <p className="text-sm">La IA está elaborando el caso clínico.</p>
    </div>
);

const ErrorMessage: React.FC<{ message: string }> = ({ message }) => (
    <div className="border-l-4 border-red-500 bg-red-100 dark:bg-red-900/30 p-4 text-red-700 dark:text-red-300 rounded-r-lg" role="alert">
        <p className="font-bold">Error</p>
        <p>{message}</p>
    </div>
);

const ClinicalCaseDisplay: React.FC<{ text: string }> = ({ text }) => {
    const sectionIcons: { [key: string]: string } = {
        'Datos del Paciente': ICONS.USER,
        'Contexto Situacional y Anamnesis': ICONS.CLIPBOARD,
        'Examen Físico': ICONS.HEART,
        'Diagnósticos Sindromáticos': ICONS.CLIPBOARD,
        'Diagnóstico Etiológico': ICONS.CLIPBOARD,
        'Resultados de Exámenes': ICONS.BEAKER,
        'Tratamiento y Plan': ICONS.PILLS,
        'Evolución': ICONS.CLIPBOARD,
        'Evolución y Complicación': ICONS.CLIPBOARD,
        'Reevaluación del Examen Físico': ICONS.HEART,
        'Nuevos Exámenes Solicitados y Resultados': ICONS.BEAKER,
        'Diagnóstico de la Complicación': ICONS.CLIPBOARD,
        'Ajuste del Plan de Tratamiento': ICONS.PILLS,
    };

    const renderContent = () => {
        const elements: React.ReactNode[] = [];
        let listItems: React.ReactNode[] = [];

        const flushList = () => {
            if (listItems.length > 0) {
                elements.push(<ul key={`ul-${elements.length}`} className="list-disc pl-6 my-2 space-y-1.5 text-slate-600 dark:text-slate-300">{listItems}</ul>);
                listItems = [];
            }
        };

        text.split('\n').forEach((line, index) => {
            if (line.startsWith('## ')) {
                flushList();
                const title = line.substring(3);
                const iconPath = sectionIcons[title] || ICONS.CLIPBOARD;
                elements.push(
                    <div key={index} className="flex items-center gap-3 mt-6 mb-3 border-b border-slate-200 dark:border-slate-700 pb-2">
                        <Icon path={iconPath} className="w-6 h-6 text-blue-600 dark:text-blue-500" />
                        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200">{title}</h2>
                    </div>
                );
            } else if (line.startsWith('- ')) {
                const parts = line.substring(2).split(/(\*\*.*?\*\*)/g);
                listItems.push(<li key={index}>{parts.map((part, i) => part.startsWith('**') ? <strong key={i} className="font-semibold text-slate-700 dark:text-slate-200">{part.slice(2, -2)}</strong> : part)}</li>);
            } else if (line.trim() !== '') {
                flushList();
                const parts = line.split(/(\*\*.*?\*\*)/g);
                elements.push(<p key={index} className="my-2 text-slate-600 dark:text-slate-300 leading-relaxed">{parts.map((part, i) => part.startsWith('**') ? <strong key={i} className="font-semibold text-slate-700 dark:text-slate-200">{part.slice(2, -2)}</strong> : part)}</p>);
            }
        });
        flushList();
        return elements;
    };
    return <div id="clinical-case-content" className="bg-white dark:bg-slate-800 p-6 md:p-8 rounded-lg shadow-inner mt-4">{renderContent()}</div>;
};

// --- Main App Component ---
type CaseHistoryItem = { id: number; pathology: string; caseText: string; complicationText: string; };

const App: React.FC = () => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [pathology, setPathology] = useState<string>('');
  const [difficulty, setDifficulty] = useState<string>('Estudiante');
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [age, setAge] = useState<string>('');
  const [gender, setGender] = useState<string>('');
  const [history, setHistory] = useState<string>('');
  const [lifestyle, setLifestyle] = useState<string>('');
  
  const [clinicalCase, setClinicalCase] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const [complication, setComplication] = useState<string>('');
  const [isComplicationLoading, setIsComplicationLoading] = useState<boolean>(false);
  const [complicationError, setComplicationError] = useState<string>('');

  const [exportFormat, setExportFormat] = useState('pdf');
  const [caseHistory, setCaseHistory] = useState<CaseHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState<boolean>(false);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [theme]);

  const toggleTheme = () => setTheme(prev => (prev === 'light' ? 'dark' : 'light'));

  useEffect(() => {
      try {
        const savedHistory = localStorage.getItem('clinicalCaseHistory');
        if (savedHistory) setCaseHistory(JSON.parse(savedHistory));
      } catch (e) { console.error("Failed to load history", e); }
  }, []);

  const saveHistory = (newHistory: CaseHistoryItem[]) => {
      try {
          localStorage.setItem('clinicalCaseHistory', JSON.stringify(newHistory));
      } catch (e) { console.error("Failed to save history", e); }
  };

  const handleSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    if (!pathology.trim()) {
      setError('Por favor, ingrese una patología.');
      return;
    }
    
    setIsLoading(true);
    setError(''); setClinicalCase(''); setComplication(''); setComplicationError('');

    try {
      const patientProfile = { age, gender, history, lifestyle };
      const result = await generateClinicalCase(pathology, difficulty, patientProfile);
      setClinicalCase(result);

      const newHistoryItem: CaseHistoryItem = { id: Date.now(), pathology, caseText: result, complicationText: '' };
      const updatedHistory = [newHistoryItem, ...caseHistory];
      setCaseHistory(updatedHistory);
      saveHistory(updatedHistory);

    } catch (e) {
      setError(`Error al generar el caso: ${e instanceof Error ? e.message : 'Ocurrió un error inesperado.'}`);
    } finally {
      setIsLoading(false);
    }
  }, [pathology, difficulty, age, gender, history, lifestyle, caseHistory]);

  const handleGenerateComplication = useCallback(async () => {
    if (!clinicalCase) return;
    setIsComplicationLoading(true);
    setComplicationError(''); setComplication('');

    try {
        const result = await generateComplication(clinicalCase);
        setComplication(result);

        const latestCase = caseHistory[0];
        if(latestCase && latestCase.caseText === clinicalCase) {
            latestCase.complicationText = result;
            const updatedHistory = [...caseHistory];
            setCaseHistory(updatedHistory);
            saveHistory(updatedHistory);
        }
    } catch (e) {
        setComplicationError(`Error al generar la complicación: ${e instanceof Error ? e.message : 'Ocurrió un error inesperado.'}`);
    } finally {
        setIsComplicationLoading(false);
    }
  }, [clinicalCase, caseHistory]);

   const handleExport = () => {
    if (!clinicalCase) return;
    const fullCaseText = `${clinicalCase}\n\n${complication || ''}`;
    const filename = `caso-clinico-${pathology.replace(/\s+/g, '-').toLowerCase()}`;

    switch (exportFormat) {
      case 'pdf':
        const { jsPDF } = jspdf;
        const doc = new jsPDF();
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(10);
        const margin = 15;
        const textLines = doc.splitTextToSize(fullCaseText.replace(/## /g, '\n').replace(/\*\*/g, ''), doc.internal.pageSize.getWidth() - margin * 2);
        doc.text(textLines, margin, margin);
        doc.save(`${filename}.pdf`);
        break;
      default:
        const blob = new Blob([fullCaseText], { type: 'text/plain;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${filename}.${exportFormat}`;
        link.click();
        URL.revokeObjectURL(link.href);
        break;
    }
  };

  const handleSelectFromHistory = (item: CaseHistoryItem) => {
    setPathology(item.pathology); setClinicalCase(item.caseText); setComplication(item.complicationText);
    setShowHistory(false); setError(''); setComplicationError('');
  }

  const handleClearHistory = () => { setCaseHistory([]); saveHistory([]); }

  return (
    <div className="min-h-screen font-sans text-slate-900 dark:text-slate-200">
      <Header onToggleHistory={() => setShowHistory(s => !s)} onToggleTheme={toggleTheme} theme={theme}/>
      <main className="container mx-auto p-4 md:p-6">
        <div className="flex gap-6">
            <aside className={`flex-shrink-0 transition-all duration-300 ease-in-out ${showHistory ? 'w-64' : 'w-0 -ml-4'}`}>
                {showHistory && (
                    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg h-full flex flex-col animate-fade-in-right">
                        <div className="p-3 flex justify-between items-center border-b border-slate-200 dark:border-slate-700">
                           <h3 className="font-semibold text-slate-700 dark:text-slate-200">Historial</h3>
                           <button onClick={handleClearHistory} className="p-1 rounded-md hover:bg-red-100 dark:hover:bg-red-900/40 text-red-500" title="Limpiar historial">
                                <Icon path={ICONS.TRASH} className="w-5 h-5"/>
                           </button>
                        </div>
                        <ul className="overflow-y-auto flex-grow p-1">
                            {caseHistory.length > 0 ? caseHistory.map(item => (
                                <li key={item.id} onClick={() => handleSelectFromHistory(item)} className="p-2.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer text-sm text-slate-600 dark:text-slate-300 truncate transition-colors">
                                    {item.pathology}
                                </li>
                            )) : <li className="p-3 text-sm text-center text-slate-400 dark:text-slate-500">No hay casos.</li>}
                        </ul>
                    </div>
                )}
            </aside>
            <div className="flex-grow transition-all duration-300 ease-in-out">
                <div className="bg-white dark:bg-slate-800/50 rounded-lg shadow-lg p-6 md:p-8 max-w-4xl mx-auto border border-transparent dark:border-slate-700/50">
                  <div className="text-center mb-6">
                    <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">Ingrese una Patología</h2>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">La IA generará un caso clínico completo para su estudio.</p>
                  </div>
                  <div className="mb-5">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 text-center">Nivel de Dificultad</label>
                      <div className="flex justify-center bg-slate-100 dark:bg-slate-700/50 rounded-lg p-1">
                          {['Estudiante', 'Residente', 'Especialista'].map(level => (
                               <button key={level} onClick={() => setDifficulty(level)} className={`w-full py-2 text-sm font-semibold rounded-md transition-all duration-200 ${difficulty === level ? 'bg-white dark:bg-blue-600 text-blue-600 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-600/50'}`}>{level}</button>
                          ))}
                      </div>
                  </div>
                  <button onClick={() => setShowAdvanced(s => !s)} className="w-full text-left mb-4 px-4 py-2 text-sm font-medium text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/30 rounded-md hover:bg-blue-200 dark:hover:bg-blue-900/50 focus:outline-none flex justify-between items-center transition-colors">
                    <span>{showAdvanced ? 'Ocultar Opciones Avanzadas' : 'Personalizar Perfil del Paciente (Opcional)'}</span>
                    <Icon path={ICONS.CHEVRON} className={`w-5 h-5 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
                  </button>
                  {showAdvanced && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 p-4 border rounded-md bg-slate-50 dark:bg-slate-700/30 dark:border-slate-600 animate-fade-in-down">
                        {[
                            {id: "age", label: "Rango de Edad", value: age, setter: setAge, options: ["Cualquiera", "Neonato", "Pediátrico", "Adulto Joven", "Adulto Mayor"]},
                            {id: "gender", label: "Sexo", value: gender, setter: setGender, options: ["Cualquiera", "Masculino", "Femenino"]}
                        ].map(f => (
                            <div key={f.id}><label htmlFor={f.id} className="block text-sm font-medium text-slate-700 dark:text-slate-300">{f.label}</label><select id={f.id} value={f.value} onChange={e => f.setter(e.target.value)} className="mt-1 block w-full p-2 text-base bg-white dark:bg-slate-600 border-slate-300 dark:border-slate-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md"><option value="">Cualquiera</option>{f.options.slice(1).map(o => <option key={o} value={o}>{o}</option>)}</select></div>
                        ))}
                        {[
                            {id: "history", label: "Antecedentes Médicos", value: history, setter: setHistory, placeholder: "Ej: Hipertensión, Asma"},
                            {id: "lifestyle", label: "Estilo de Vida", value: lifestyle, setter: setLifestyle, placeholder: "Ej: Fumador, Sedentario"}
                        ].map(f => (
                            <div key={f.id} className="md:col-span-2"><label htmlFor={f.id} className="block text-sm font-medium text-slate-700 dark:text-slate-300">{f.label}</label><input type="text" id={f.id} value={f.value} onChange={e => f.setter(e.target.value)} placeholder={f.placeholder} className="mt-1 p-2 bg-white dark:bg-slate-600 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm border-slate-300 dark:border-slate-500 rounded-md" /></div>
                        ))}
                    </div>
                  )}
                  <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                    <input type="text" value={pathology} onChange={(e) => setPathology(e.target.value)} placeholder="Ej: Diabetes Mellitus Tipo 2" className="flex-grow w-full px-4 py-3 text-lg bg-white dark:bg-slate-700 border-2 border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-300" disabled={isLoading} />
                    <button type="submit" className="inline-flex items-center justify-center px-8 py-3 text-lg font-semibold text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-300 dark:ring-offset-slate-900" disabled={isLoading}>
                      {isLoading ? 'Generando...' : 'Generar Caso'}
                    </button>
                  </form>
                  <div className="mt-8">
                    {isLoading && <LoadingSpinner />}
                    {error && <ErrorMessage message={error} />}
                    {clinicalCase && ( <>
                        <ClinicalCaseDisplay text={clinicalCase} />
                        {!isLoading && (
                            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center border-t border-slate-200 dark:border-slate-700 pt-6">
                                <div className="flex items-center gap-3">
                                  <select value={exportFormat} onChange={e => setExportFormat(e.target.value)} className="block w-full p-2 text-base bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md">
                                    <option value="pdf">PDF</option><option value="txt">Texto (.txt)</option><option value="md">Markdown (.md)</option>
                                  </select>
                                  <button onClick={handleExport} className="inline-flex items-center justify-center px-4 py-2 font-semibold text-white bg-green-600 rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:ring-offset-slate-900">Exportar</button>
                                </div>
                                <div className="text-center md:text-right">
                                  <button onClick={handleGenerateComplication} className="inline-flex items-center justify-center px-5 py-2 font-semibold text-white bg-red-600 rounded-md shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-slate-400 transition-colors dark:ring-offset-slate-900" disabled={isComplicationLoading}>
                                    {isComplicationLoading ? 'Analizando...' : 'Introducir Complicación'}
                                  </button>
                                </div>
                            </div>
                        )}
                        <div className="mt-8">
                            {isComplicationLoading && <LoadingSpinner />}
                            {complicationError && <ErrorMessage message={complicationError} />}
                            {complication && (
                                <div className="border-t-4 border-red-300 dark:border-red-700/50 pt-2">
                                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 text-center my-4">Evolución del Caso</h2>
                                    <ClinicalCaseDisplay text={complication} />
                                </div>
                            )}
                        </div>
                    </>)}
                  </div>
                </div>
            </div>
        </div>
      </main>
      <footer className="text-center py-6 text-slate-500 dark:text-slate-400 text-sm">
        <p>Potenciado por Google Gemini. Creado con fines educativos.</p>
      </footer>
    </div>
  );
};

export default App;