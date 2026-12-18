import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Eye,
  FileText,
  Pencil,
  Printer,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { EditorSidebar, EditorTab } from './components/EditorSidebar';
import { PriceListSheet } from './components/PriceListSheet';
import { WuwerLogo } from './components/WuwerLogo';
import { DEFAULT_PRICE_LIST } from './data/defaultPriceList';
import { PriceListDocument } from './types/priceList';
import {
  clearLocalStoragePriceList,
  exportPriceListJson,
  loadPriceListFromLocalStorage,
  parseImportedPriceListJson,
  savePriceListToLocalStorage,
} from './utils/jsonStorage';
import { exportPriceListToWord } from './utils/wordExport';

export default function App() {
  const [doc, setDoc] = useState<PriceListDocument>(() => loadPriceListFromLocalStorage());
  const [activeTab, setActiveTab] = useState<EditorTab>('rates');
  const [zoom, setZoom] = useState<number>(0.9);
  const [inlineEdit, setInlineEdit] = useState<boolean>(true);
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor');
  const [isExportingWord, setIsExportingWord] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const quickJsonInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    savePriceListToLocalStorage(doc);
  }, [doc]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleExportWord = async () => {
    try {
      setIsExportingWord(true);
      await exportPriceListToWord(doc);
      showToast('Wygenerowano i pobrano dokument Word (.docx).');
    } catch {
      showToast('Nie udało się wygenerować pliku Word.');
    } finally {
      setIsExportingWord(false);
    }
  };

  const handleResetDefault = () => {
    clearLocalStoragePriceList();
    setDoc(DEFAULT_PRICE_LIST);
    showToast('Przywrócono domyślny cennik WUWER.pl.');
  };

  const handleQuickJsonImport = async (file: File) => {
    try {
      const text = await file.text();
      const imported = parseImportedPriceListJson(text);
      setDoc(imported);
      showToast(`Wczytano cennik: ${file.name}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Błąd wczytywania pliku JSON.');
    }
  };

  const navItems: { id: EditorTab; label: string }[] = [
    { id: 'rates', label: 'Stawki' },
    { id: 'conditions', label: 'Opłaty' },
    { id: 'company', label: 'WUWER.pl' },
    { id: 'json', label: 'JSON' },
  ];

  return (
    <div className="min-h-screen bg-slate-200/80 text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200 px-5 py-2.5 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <WuwerLogo accentColor={doc.company.accentColor} compact />
          <span className="font-display text-base font-bold tracking-tight text-slate-900">
            WUWER.pl Cennik Serwisowy
          </span>
        </div>

        {/* Zone 2: 4 Clean Single-Line Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileView('editor');
              }}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                activeTab === item.id
                  ? 'text-red-700 font-semibold border-b-2 border-red-600'
                  : 'hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Drukuj / Zapisz PDF</span>
          </button>
        </div>
      </header>

      {/* Mobile View Switcher */}
      <div className="no-print lg:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between gap-2">
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg flex-1">
          <button
            type="button"
            onClick={() => setMobileView('editor')}
            className={`py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              mobileView === 'editor' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Edytor stawek
          </button>
          <button
            type="button"
            onClick={() => setMobileView('preview')}
            className={`py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              mobileView === 'preview' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Podgląd A4
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Left Editor Sidebar */}
        <div className={mobileView === 'editor' ? 'block' : 'hidden lg:block'}>
          <EditorSidebar
            doc={doc}
            onChange={setDoc}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onResetDefault={handleResetDefault}
            onExportWord={handleExportWord}
            onPrintPdf={handlePrintPdf}
          />
        </div>

        {/* Right A4 Print-Accurate Sheet Canvas */}
        <main
          className={`flex-1 flex flex-col min-w-0 ${
            mobileView === 'preview' ? 'block' : 'hidden lg:flex'
          }`}
        >
          {/* Workspace Document Action Bar */}
          <div className="no-print bg-white/90 backdrop-blur-xs border-b border-slate-200 px-4 py-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setInlineEdit((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  inlineEdit
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {inlineEdit ? (
                  <>
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edycja na karcie: Włączona</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Tryb czystego podglądu</span>
                  </>
                )}
              </button>

              <div className="hidden sm:flex items-center gap-1 bg-slate-100 rounded-md p-0.5 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.1).toFixed(2))))}
                  title="Pomniejsz podgląd"
                  className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="px-1.5 text-xs font-mono-num font-semibold text-slate-700">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.15, Number((z + 0.1).toFixed(2))))}
                  title="Powiększ podgląd"
                  className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={quickJsonInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleQuickJsonImport(file);
                }}
              />
              <button
                type="button"
                onClick={() => quickJsonInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Wczytaj JSON</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  exportPriceListJson(doc);
                  showToast('Zapisano cennik jako plik JSON.');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Zapisz JSON</span>
              </button>

              <button
                type="button"
                onClick={handleExportWord}
                disabled={isExportingWord}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-md transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{isExportingWord ? 'Eksportuję...' : 'Eksport Word'}</span>
              </button>
            </div>
          </div>

          {/* Toast feedback */}
          {toastMessage && (
            <div className="no-print fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-slate-900 text-white text-xs font-medium rounded-lg shadow-lg">
              {toastMessage}
            </div>
          )}

          {/* Scrollable Studio Preview Surface */}
          <div className="print-reset-container flex-1 overflow-auto p-4 sm:p-8 flex justify-center items-start">
            <div
              className="print-reset-container origin-top transition-transform duration-150"
              style={{
                transform: `scale(${zoom})`,
                marginBottom: `${(zoom - 1) * 297}mm`,
              }}
            >
              <PriceListSheet doc={doc} onChange={setDoc} interactiveEdit={inlineEdit} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
