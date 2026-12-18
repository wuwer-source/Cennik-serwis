import React, { useRef, useState } from 'react';
import {
  Building2,
  Download,
  FileJson,
  FileText,
  Percent,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Upload,
} from 'lucide-react';
import { ConditionBlock, PriceListDocument, ServiceSection } from '../types/priceList';
import {
  applyPercentageToRates,
  exportPriceListJson,
  parseImportedPriceListJson,
} from '../utils/jsonStorage';

export type EditorTab = 'rates' | 'conditions' | 'company' | 'json';

interface EditorSidebarProps {
  doc: PriceListDocument;
  onChange: (updated: PriceListDocument) => void;
  activeTab: EditorTab;
  onTabChange: (tab: EditorTab) => void;
  onResetDefault: () => void;
  onExportWord: () => void;
  onPrintPdf: () => void;
}

const ACCENT_PRESETS = [
  { label: 'Czerwień WUWER', color: '#D92B2B' },
  { label: 'Karmazyn', color: '#B91C1C' },
  { label: 'Granat Inżynieryjny', color: '#1D4ED8' },
  { label: 'Antracyt', color: '#1E293B' },
];

export const EditorSidebar: React.FC<EditorSidebarProps> = ({
  doc,
  onChange,
  activeTab,
  onTabChange,
  onResetDefault,
  onExportWord,
  onPrintPdf,
}) => {
  const [customPercent, setCustomPercent] = useState<string>('5');
  const [scaleConditionsToo, setScaleConditionsToo] = useState<boolean>(false);
  const [jsonStatus, setJsonStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [rawJsonInput, setRawJsonInput] = useState<string>('');
  const jsonFileInputRef = useRef<HTMLInputElement>(null);
  const logoFileInputRef = useRef<HTMLInputElement>(null);
  const signatureFileInputRef = useRef<HTMLInputElement>(null);

  const handleBulkPercent = (percent: number) => {
    onChange(applyPercentageToRates(doc, percent, scaleConditionsToo));
  };

  const updateSection = (id: string, updater: (sec: ServiceSection) => ServiceSection) => {
    onChange({
      ...doc,
      sections: doc.sections.map((s) => (s.id === id ? updater(s) : s)),
    });
  };

  const addSection = () => {
    const newId = `sec-${Date.now()}`;
    const newSection: ServiceSection = {
      id: newId,
      group: 2,
      title: 'NOWA KATEGORIA SERWISU',
      subtitle: '',
      mergeSundayCell: true,
      colHeaders: {
        hours: 'Praca w godzinach',
        weekday: 'Poniedziałek - Piątek',
        saturday: 'Sobota',
        sunday: 'Niedziela i święta',
      },
      rows: [
        {
          id: `${newId}-r1`,
          hours: '08:00 – 16:00',
          weekdayRate: '80',
          saturdayRate: '120',
          sundayRate: '160',
        },
        {
          id: `${newId}-r2`,
          hours: '16:00 – 08:00',
          weekdayRate: '120',
          saturdayRate: '160',
          sundayRate: '160',
        },
      ],
    };
    onChange({ ...doc, sections: [...doc.sections, newSection] });
  };

  const removeSection = (id: string) => {
    if (doc.sections.length <= 1) return;
    onChange({ ...doc, sections: doc.sections.filter((s) => s.id !== id) });
  };

  const addRateRow = (secId: string) => {
    updateSection(secId, (s) => ({
      ...s,
      rows: [
        ...s.rows,
        {
          id: `${secId}-r-${Date.now()}`,
          hours: '00:00 – 24:00',
          weekdayRate: '90',
          saturdayRate: '135',
          sundayRate: '180',
        },
      ],
    }));
  };

  const removeRateRow = (secId: string, rowId: string) => {
    updateSection(secId, (s) => {
      if (s.rows.length <= 1) return s;
      return { ...s, rows: s.rows.filter((r) => r.id !== rowId) };
    });
  };

  const updateCondition = (condId: string, updater: (c: ConditionBlock) => ConditionBlock) => {
    onChange({
      ...doc,
      conditions: doc.conditions.map((c) => (c.id === condId ? updater(c) : c)),
    });
  };

  const handleJsonFileUpload = async (file: File) => {
    try {
      const text = await file.text();
      const imported = parseImportedPriceListJson(text);
      onChange(imported);
      setJsonStatus({ type: 'ok', msg: `Wczytano cennik z pliku: ${file.name}` });
    } catch (err) {
      setJsonStatus({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Błąd odczytu pliku JSON.',
      });
    }
  };

  const handleRawJsonImport = () => {
    try {
      const imported = parseImportedPriceListJson(rawJsonInput);
      onChange(imported);
      setRawJsonInput('');
      setJsonStatus({ type: 'ok', msg: 'Wczytano cennik z wklejonego kodu JSON.' });
    } catch (err) {
      setJsonStatus({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Niepoprawna składnia JSON.',
      });
    }
  };

  const handleImageUpload = (
    file: File,
    onLoaded: (dataUrl: string) => void
  ) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const tabs: { id: EditorTab; label: string; icon: React.ReactNode }[] = [
    { id: 'rates', label: 'Stawki', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
    { id: 'conditions', label: 'Opłaty', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'company', label: 'WUWER.pl', icon: <Building2 className="w-3.5 h-3.5" /> },
    { id: 'json', label: 'JSON', icon: <FileJson className="w-3.5 h-3.5" /> },
  ];

  return (
    <aside className="no-print w-full lg:w-[460px] xl:w-[490px] shrink-0 bg-white border-r border-slate-200 flex flex-col lg:h-[calc(100vh-57px)]">
      {/* Segmented Tabs */}
      <div className="p-3 border-b border-slate-200 bg-slate-50/80">
        <div className="grid grid-cols-4 gap-1 p-1 bg-slate-200/70 rounded-lg">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Editor Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {activeTab === 'rates' && (
          <>
            {/* Quick Currency & Bulk Adjustment Bar */}
            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Szybka zmiana waluty i stawek
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Możesz też kliknąć dowolną stawkę bezpośrednio na karcie A4
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-md p-0.5 shrink-0">
                  {['EUR', 'PLN', 'USD'].map((curr) => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() =>
                        onChange({
                          ...doc,
                          header: { ...doc.header, currency: curr },
                        })
                      }
                      className={`px-2 py-1 text-xs font-bold rounded transition-colors cursor-pointer ${
                        doc.header.currency === curr
                          ? 'bg-red-600 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-200/80">
                <span className="text-[11px] font-medium text-slate-600 mr-1 flex items-center gap-1">
                  <Percent className="w-3 h-3" />
                  Waloryzacja:
                </span>
                {[-10, -5, 5, 10].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => handleBulkPercent(pct)}
                    className="px-2 py-1 text-xs font-semibold font-mono-num bg-white border border-slate-200 rounded hover:border-slate-400 hover:bg-slate-100 text-slate-800 transition-colors cursor-pointer"
                  >
                    {pct > 0 ? `+${pct}%` : `${pct}%`}
                  </button>
                ))}
                <div className="flex items-center gap-1 ml-auto">
                  <input
                    type="number"
                    value={customPercent}
                    onChange={(e) => setCustomPercent(e.target.value)}
                    aria-label="Własny procent zmiany stawek"
                    className="w-14 px-2 py-1 text-xs font-mono-num bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const parsed = Number(customPercent);
                      if (!Number.isNaN(parsed) && parsed !== 0) {
                        handleBulkPercent(parsed);
                      }
                    }}
                    className="px-2.5 py-1 text-xs font-semibold bg-slate-900 text-white rounded hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Zastosuj %
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-[11px] text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={scaleConditionsToo}
                  onChange={(e) => setScaleConditionsToo(e.target.checked)}
                  className="rounded border-slate-300 text-red-600 focus:ring-red-500"
                />
                <span>Przelicz również opłaty dodatkowe (Hotline, dojazd, hotel)</span>
              </label>
            </div>

            {/* Header Metadata */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-slate-800">Nagłówek cennika</div>
              <div className="grid grid-cols-1 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Tytuł dokumentu
                  </label>
                  <input
                    type="text"
                    value={doc.header.title}
                    onChange={(e) =>
                      onChange({ ...doc, header: { ...doc.header, title: e.target.value } })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Podtytuł (zastępuje cennik)
                  </label>
                  <input
                    type="text"
                    value={doc.header.replacesText}
                    onChange={(e) =>
                      onChange({
                        ...doc,
                        header: { ...doc.header, replacesText: e.target.value },
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>
            </div>

            {/* Service Rate Sections */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Tabele stawek godzinowych ({doc.sections.length})
                </span>
                <button
                  type="button"
                  onClick={addSection}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-md transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Dodaj dział
                </button>
              </div>

              {doc.sections.map((sec) => (
                <div
                  key={sec.id}
                  className="border border-slate-200 rounded-lg overflow-hidden bg-white"
                >
                  <div className="p-2.5 bg-slate-50 border-b border-slate-200 space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={sec.title}
                        onChange={(e) =>
                          updateSection(sec.id, (s) => ({ ...s, title: e.target.value }))
                        }
                        aria-label="Nazwa działu"
                        className="flex-1 px-2 py-1 text-xs font-bold bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                      />
                      <select
                        value={sec.group}
                        onChange={(e) =>
                          updateSection(sec.id, (s) => ({
                            ...s,
                            group: Number(e.target.value) === 1 ? 1 : 2,
                          }))
                        }
                        aria-label="Grupa tabeli"
                        className="px-2 py-1 text-[11px] bg-white border border-slate-200 rounded focus:outline-none"
                      >
                        <option value={1}>Tabela 1</option>
                        <option value={2}>Tabela 2</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => removeSection(sec.id)}
                        disabled={doc.sections.length <= 1}
                        title="Usuń sekcję"
                        className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={sec.subtitle}
                        placeholder="Opcjonalny podtytuł (np. Parametryzacja, falowniki)"
                        onChange={(e) =>
                          updateSection(sec.id, (s) => ({ ...s, subtitle: e.target.value }))
                        }
                        className="flex-1 px-2 py-1 text-[11px] bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                      />
                      <label className="flex items-center gap-1 text-[11px] text-slate-600 whitespace-nowrap cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sec.mergeSundayCell}
                          onChange={(e) =>
                            updateSection(sec.id, (s) => ({
                              ...s,
                              mergeSundayCell: e.target.checked,
                            }))
                          }
                          className="rounded border-slate-300 text-red-600"
                        />
                        Scal Niedz.
                      </label>
                    </div>
                  </div>

                  {/* Rate Grid */}
                  <div className="p-2.5 space-y-1.5">
                    <div className="grid grid-cols-12 gap-1.5 text-[10px] font-semibold text-slate-500 px-0.5">
                      <div className="col-span-4">Godziny</div>
                      <div className="col-span-2 text-center">Pon-Pt</div>
                      <div className="col-span-2 text-center">Sobota</div>
                      <div className="col-span-3 text-center">Niedz./Św.</div>
                      <div className="col-span-1" />
                    </div>

                    {sec.rows.map((row, idx) => (
                      <div key={row.id} className="grid grid-cols-12 gap-1.5 items-center">
                        <input
                          type="text"
                          value={row.hours}
                          onChange={(e) =>
                            updateSection(sec.id, (s) => ({
                              ...s,
                              rows: s.rows.map((r) =>
                                r.id === row.id ? { ...r, hours: e.target.value } : r
                              ),
                            }))
                          }
                          className="col-span-4 px-2 py-1 text-xs font-mono-num bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-none focus:border-red-500"
                        />
                        <input
                          type="text"
                          value={row.weekdayRate}
                          onChange={(e) =>
                            updateSection(sec.id, (s) => ({
                              ...s,
                              rows: s.rows.map((r) =>
                                r.id === row.id ? { ...r, weekdayRate: e.target.value } : r
                              ),
                            }))
                          }
                          className="col-span-2 px-1.5 py-1 text-xs text-center font-bold font-mono-num bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                        />
                        <input
                          type="text"
                          value={row.saturdayRate}
                          onChange={(e) =>
                            updateSection(sec.id, (s) => ({
                              ...s,
                              rows: s.rows.map((r) =>
                                r.id === row.id ? { ...r, saturdayRate: e.target.value } : r
                              ),
                            }))
                          }
                          className="col-span-2 px-1.5 py-1 text-xs text-center font-bold font-mono-num bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                        />
                        <input
                          type="text"
                          value={row.sundayRate}
                          disabled={sec.mergeSundayCell && idx > 0}
                          onChange={(e) =>
                            updateSection(sec.id, (s) => ({
                              ...s,
                              rows: s.rows.map((r) =>
                                sec.mergeSundayCell || r.id === row.id
                                  ? { ...r, sundayRate: e.target.value }
                                  : r
                              ),
                            }))
                          }
                          className="col-span-3 px-1.5 py-1 text-xs text-center font-bold font-mono-num bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500 disabled:bg-slate-100 disabled:text-slate-400"
                        />
                        <button
                          type="button"
                          onClick={() => removeRateRow(sec.id, row.id)}
                          disabled={sec.rows.length <= 1}
                          className="col-span-1 flex justify-center text-slate-400 hover:text-red-600 disabled:opacity-25 cursor-pointer"
                          title="Usuń wiersz"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => addRateRow(sec.id)}
                      className="mt-1 text-[11px] font-medium text-slate-600 hover:text-red-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      Dodaj przedział godzin
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'conditions' && (
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-800">
              Opłaty dodatkowe (Hotline, Dojazd, Zakwaterowanie)
            </div>

            {doc.conditions.map((cond) => (
              <div key={cond.id} className="border border-slate-200 rounded-lg p-3 space-y-2.5">
                <input
                  type="text"
                  value={cond.heading}
                  onChange={(e) =>
                    updateCondition(cond.id, (c) => ({ ...c, heading: e.target.value }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-bold text-red-700 bg-red-50/40 border border-slate-200 rounded focus:outline-none focus:border-red-500"
                />

                {cond.lines.map((line) => (
                  <div key={line.id} className="flex items-start gap-2">
                    {line.hasRate && (
                      <input
                        type="text"
                        value={line.rate}
                        onChange={(e) =>
                          updateCondition(cond.id, (c) => ({
                            ...c,
                            lines: c.lines.map((l) =>
                              l.id === line.id ? { ...l, rate: e.target.value } : l
                            ),
                          }))
                        }
                        aria-label="Stawka"
                        className="w-16 shrink-0 px-2 py-1.5 text-xs font-bold font-mono-num text-center bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                      />
                    )}
                    <input
                      type="text"
                      value={line.text}
                      onChange={(e) =>
                        updateCondition(cond.id, (c) => ({
                          ...c,
                          lines: c.lines.map((l) =>
                            l.id === line.id ? { ...l, text: e.target.value } : l
                          ),
                        }))
                      }
                      className="flex-1 px-2 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                    />
                  </div>
                ))}
              </div>
            ))}

            {/* Terms & Validity */}
            <div className="border border-slate-200 rounded-lg p-3 space-y-2.5">
              <div className="text-xs font-bold text-slate-800">Warunki i ważność</div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Treść klauzuli OWŚUS
                </label>
                <textarea
                  rows={2}
                  value={doc.header.termsText}
                  onChange={(e) =>
                    onChange({ ...doc, header: { ...doc.header, termsText: e.target.value } })
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Link do warunków
                  </label>
                  <input
                    type="text"
                    value={doc.header.termsUrl}
                    onChange={(e) =>
                      onChange({ ...doc, header: { ...doc.header, termsUrl: e.target.value } })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Data ważności
                  </label>
                  <input
                    type="text"
                    value={doc.header.validUntilText}
                    onChange={(e) =>
                      onChange({
                        ...doc,
                        header: { ...doc.header, validUntilText: e.target.value },
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>
            </div>

            {/* Signature Settings */}
            <div className="border border-slate-200 rounded-lg p-3 space-y-2.5">
              <div className="text-xs font-bold text-slate-800">Podpis i pieczątka</div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={doc.signature.role}
                  placeholder="Stanowisko"
                  onChange={(e) =>
                    onChange({ ...doc, signature: { ...doc.signature, role: e.target.value } })
                  }
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                />
                <input
                  type="text"
                  value={doc.signature.personName}
                  placeholder="Imię i nazwisko"
                  onChange={(e) =>
                    onChange({
                      ...doc,
                      signature: { ...doc.signature, personName: e.target.value },
                    })
                  }
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                />
              </div>
              <input
                type="text"
                value={doc.signature.company}
                placeholder="Nazwa firmy przy podpisie"
                onChange={(e) =>
                  onChange({ ...doc, signature: { ...doc.signature, company: e.target.value } })
                }
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
              />
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={doc.signature.showVectorSignature}
                    onChange={(e) =>
                      onChange({
                        ...doc,
                        signature: { ...doc.signature, showVectorSignature: e.target.checked },
                      })
                    }
                    className="rounded border-slate-300 text-red-600"
                  />
                  Pokaż podpis wektorowy
                </label>

                <input
                  ref={signatureFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleImageUpload(file, (dataUrl) =>
                        onChange({
                          ...doc,
                          signature: { ...doc.signature, signatureImageDataUrl: dataUrl },
                        })
                      );
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => signatureFileInputRef.current?.click()}
                  className="ml-auto px-2.5 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded cursor-pointer"
                >
                  Wgraj skan podpisu
                </button>
                {doc.signature.signatureImageDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...doc,
                        signature: { ...doc.signature, signatureImageDataUrl: null },
                      })
                    }
                    className="px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  >
                    Usuń skan
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'company' && (
          <div className="space-y-4">
            <div className="border border-slate-200 rounded-lg p-3.5 space-y-3 bg-slate-50/50">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-slate-900">Logo i identyfikacja WUWER.pl</div>
                <div className="flex items-center gap-1.5">
                  {ACCENT_PRESETS.map((preset) => (
                    <button
                      key={preset.color}
                      type="button"
                      title={preset.label}
                      onClick={() =>
                        onChange({
                          ...doc,
                          company: { ...doc.company, accentColor: preset.color },
                        })
                      }
                      className={`w-5 h-5 rounded-full border-2 cursor-pointer transition-transform ${
                        doc.company.accentColor === preset.color
                          ? 'border-slate-900 scale-110'
                          : 'border-white shadow-xs'
                      }`}
                      style={{ backgroundColor: preset.color }}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Nazwa firmy (nagłówek)
                  </label>
                  <input
                    type="text"
                    value={doc.company.name}
                    onChange={(e) =>
                      onChange({ ...doc, company: { ...doc.company, name: e.target.value } })
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Napis na kostce logo
                  </label>
                  <input
                    type="text"
                    value={doc.company.logoBadgeSubtitle}
                    onChange={(e) =>
                      onChange({
                        ...doc,
                        company: { ...doc.company, logoBadgeSubtitle: e.target.value },
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Krótka specjalizacja (tagline WUWER.pl)
                </label>
                <input
                  type="text"
                  value={doc.company.tagline}
                  onChange={(e) =>
                    onChange({ ...doc, company: { ...doc.company, tagline: e.target.value } })
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Opis firmy WUWER.pl
                </label>
                <textarea
                  rows={3}
                  value={doc.company.description}
                  onChange={(e) =>
                    onChange({ ...doc, company: { ...doc.company, description: e.target.value } })
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-red-500"
                />
                <label className="mt-1.5 flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={doc.company.showDescriptionOnSheet}
                    onChange={(e) =>
                      onChange({
                        ...doc,
                        company: { ...doc.company, showDescriptionOnSheet: e.target.checked },
                      })
                    }
                    className="rounded border-slate-300 text-red-600"
                  />
                  Pokaż opis firmy bezpośrednio na wydruku A4
                </label>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  ref={logoFileInputRef}
                  type="file"
                  accept="image/*,.svg"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleImageUpload(file, (dataUrl) =>
                        onChange({
                          ...doc,
                          company: { ...doc.company, customLogoDataUrl: dataUrl },
                        })
                      );
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => logoFileInputRef.current?.click()}
                  className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-100 rounded-md cursor-pointer"
                >
                  Wgraj własne logo (PNG/SVG)
                </button>
                {doc.company.customLogoDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...doc,
                        company: { ...doc.company, customLogoDataUrl: null },
                      })
                    }
                    className="px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                  >
                    Przywróć logo WUWER.pl
                  </button>
                )}
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-3.5 space-y-2.5">
              <div className="text-xs font-bold text-slate-900">Dane adresowe i Hotline 24h</div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Adres</label>
                  <input
                    type="text"
                    value={doc.company.address}
                    onChange={(e) =>
                      onChange({ ...doc, company: { ...doc.company, address: e.target.value } })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Miasto i data</label>
                  <input
                    type="text"
                    value={doc.company.cityAndDate}
                    onChange={(e) =>
                      onChange({
                        ...doc,
                        company: { ...doc.company, cityAndDate: e.target.value },
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Nagłówek tel.</label>
                  <input
                    type="text"
                    value={doc.company.hotlineTitle}
                    onChange={(e) =>
                      onChange({
                        ...doc,
                        company: { ...doc.company, hotlineTitle: e.target.value },
                      })
                    }
                    className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Telefon 1</label>
                  <input
                    type="text"
                    value={doc.company.hotlinePhone1}
                    onChange={(e) =>
                      onChange({
                        ...doc,
                        company: { ...doc.company, hotlinePhone1: e.target.value },
                      })
                    }
                    className="w-full px-2 py-1.5 text-xs font-mono-num bg-white border border-slate-200 rounded"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Telefon 2</label>
                  <input
                    type="text"
                    value={doc.company.hotlinePhone2}
                    onChange={(e) =>
                      onChange({
                        ...doc,
                        company: { ...doc.company, hotlinePhone2: e.target.value },
                      })
                    }
                    className="w-full px-2 py-1.5 text-xs font-mono-num bg-white border border-slate-200 rounded"
                  />
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-3.5 space-y-2">
              <div className="text-xs font-bold text-slate-900">Stopka rejestrowa (dół karty)</div>
              <input
                type="text"
                value={doc.company.legalFooterLine1}
                onChange={(e) =>
                  onChange({
                    ...doc,
                    company: { ...doc.company, legalFooterLine1: e.target.value },
                  })
                }
                className="w-full px-2.5 py-1.5 text-[11px] bg-white border border-slate-200 rounded"
              />
              <input
                type="text"
                value={doc.company.legalFooterLine2}
                onChange={(e) =>
                  onChange({
                    ...doc,
                    company: { ...doc.company, legalFooterLine2: e.target.value },
                  })
                }
                className="w-full px-2.5 py-1.5 text-[11px] bg-white border border-slate-200 rounded"
              />
              <input
                type="text"
                value={doc.company.legalFooterLine3}
                onChange={(e) =>
                  onChange({
                    ...doc,
                    company: { ...doc.company, legalFooterLine3: e.target.value },
                  })
                }
                className="w-full px-2.5 py-1.5 text-[11px] bg-white border border-slate-200 rounded"
              />
            </div>
          </div>
        )}

        {activeTab === 'json' && (
          <div className="space-y-4">
            <div className="border border-slate-200 rounded-lg p-3.5 space-y-3 bg-slate-50">
              <div className="text-xs font-bold text-slate-900">Zapis i odczyt pliku JSON</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Wszystkie zmiany zapisują się automatycznie w przeglądarce. Możesz wyeksportować
                cennik do pliku <span className="font-mono-num font-semibold">.json</span> jako
                kopię zapasową lub wczytać zapisany plik na innym komputerze.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    exportPriceListJson(doc);
                    setJsonStatus({ type: 'ok', msg: 'Wyeksportowano plik JSON.' });
                  }}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Zapisz JSON
                </button>

                <input
                  ref={jsonFileInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleJsonFileUpload(file);
                  }}
                />
                <button
                  type="button"
                  onClick={() => jsonFileInputRef.current?.click()}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-300 text-slate-800 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Wczytaj JSON
                </button>
              </div>

              {jsonStatus && (
                <div
                  className={`px-3 py-2 rounded text-xs font-medium ${
                    jsonStatus.type === 'ok'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
                >
                  {jsonStatus.msg}
                </div>
              )}
            </div>

            <div className="border border-slate-200 rounded-lg p-3.5 space-y-2.5">
              <div className="text-xs font-bold text-slate-900">Import z tekstu JSON</div>
              <textarea
                rows={6}
                value={rawJsonInput}
                onChange={(e) => setRawJsonInput(e.target.value)}
                placeholder="Wklej zawartość pliku JSON cennika..."
                className="w-full px-2.5 py-2 text-[11px] font-mono-num bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-none focus:border-red-500"
              />
              <button
                type="button"
                onClick={handleRawJsonImport}
                disabled={!rawJsonInput.trim()}
                className="w-full px-3 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-md disabled:opacity-40 cursor-pointer"
              >
                Wczytaj wklejony JSON
              </button>
            </div>

            <div className="border border-slate-200 rounded-lg p-3.5 space-y-2.5">
              <div className="text-xs font-bold text-slate-900">Eksport dokumentu</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onPrintPdf}
                  className="px-3 py-2 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-md cursor-pointer"
                >
                  Drukuj / PDF
                </button>
                <button
                  type="button"
                  onClick={onExportWord}
                  className="px-3 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-md cursor-pointer"
                >
                  Eksport Word (.docx)
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  onResetDefault();
                  setJsonStatus({
                    type: 'ok',
                    msg: 'Przywrócono domyślny szablon WUWER.pl.',
                  });
                }}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-md transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Przywróć domyślne stawki WUWER.pl
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Quick Action Bar in Sidebar */}
      <div className="p-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => exportPriceListJson(doc)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-300 text-slate-800 hover:bg-slate-100 rounded-md transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          Zapisz JSON
        </button>
        <button
          type="button"
          onClick={onExportWord}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
        >
          <FileText className="w-3.5 h-3.5" />
          Word (.docx)
        </button>
      </div>
    </aside>
  );
};
