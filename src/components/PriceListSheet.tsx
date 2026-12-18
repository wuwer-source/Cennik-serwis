import React from 'react';
import { PriceListDocument, ServiceSection } from '../types/priceList';
import { WuwerLogo } from './WuwerLogo';

interface PriceListSheetProps {
  doc: PriceListDocument;
  onChange: (updated: PriceListDocument) => void;
  interactiveEdit?: boolean;
}

export const PriceListSheet: React.FC<PriceListSheetProps> = ({
  doc,
  onChange,
  interactiveEdit = true,
}) => {
  const accent = doc.company.accentColor || '#D92B2B';
  const currency = doc.header.currency;

  const updateCompany = (patch: Partial<PriceListDocument['company']>) => {
    onChange({ ...doc, company: { ...doc.company, ...patch } });
  };

  const updateHeader = (patch: Partial<PriceListDocument['header']>) => {
    onChange({ ...doc, header: { ...doc.header, ...patch } });
  };

  const updateSection = (sectionId: string, updater: (s: ServiceSection) => ServiceSection) => {
    onChange({
      ...doc,
      sections: doc.sections.map((s) => (s.id === sectionId ? updater(s) : s)),
    });
  };

  const updateConditionRate = (condId: string, lineId: string, newRate: string) => {
    onChange({
      ...doc,
      conditions: doc.conditions.map((c) =>
        c.id === condId
          ? {
              ...c,
              lines: c.lines.map((l) => (l.id === lineId ? { ...l, rate: newRate } : l)),
            }
          : c
      ),
    });
  };

  const updateSignature = (patch: Partial<PriceListDocument['signature']>) => {
    onChange({ ...doc, signature: { ...doc.signature, ...patch } });
  };

  const group1 = doc.sections.filter((s) => s.group === 1);
  const group2 = doc.sections.filter((s) => s.group === 2);

  const renderServiceGroup = (sections: ServiceSection[]) => {
    if (sections.length === 0) return null;
    return (
      <table
        className="w-full border-collapse text-[10.5px] leading-[1.25] text-neutral-900"
        style={{ tableLayout: 'fixed' }}
      >
        <colgroup>
          <col style={{ width: '27%' }} />
          <col style={{ width: '28%' }} />
          <col style={{ width: '19%' }} />
          <col style={{ width: '26%' }} />
        </colgroup>
        <tbody>
          {sections.map((sec) => (
            <React.Fragment key={sec.id}>
              {/* Gray Section Banner Row */}
              <tr>
                <td
                  colSpan={4}
                  className="border border-neutral-800 px-2 py-[3px] text-center font-bold"
                  style={{ backgroundColor: '#E2E2E2' }}
                >
                  {interactiveEdit ? (
                    <input
                      type="text"
                      value={sec.title}
                      aria-label={`Nazwa sekcji ${sec.title}`}
                      onChange={(e) =>
                        updateSection(sec.id, (s) => ({ ...s, title: e.target.value }))
                      }
                      className="w-full bg-transparent text-center font-bold text-neutral-950 focus:outline-none focus:bg-white/70 rounded-xs"
                    />
                  ) : (
                    <span>{sec.title}</span>
                  )}
                  {sec.subtitle && (
                    <div className="font-bold text-[10px] text-neutral-900">
                      {interactiveEdit ? (
                        <input
                          type="text"
                          value={sec.subtitle}
                          aria-label={`Podtytuł sekcji ${sec.title}`}
                          onChange={(e) =>
                            updateSection(sec.id, (s) => ({ ...s, subtitle: e.target.value }))
                          }
                          className="w-full bg-transparent text-center font-bold text-neutral-900 focus:outline-none focus:bg-white/70 rounded-xs"
                        />
                      ) : (
                        sec.subtitle
                      )}
                    </div>
                  )}
                </td>
              </tr>

              {/* Column Header Row */}
              <tr>
                <td className="border border-neutral-800 px-1.5 py-[3px] text-center font-bold">
                  {sec.colHeaders.hours}
                </td>
                <td className="border border-neutral-800 px-1.5 py-[3px] text-center font-bold">
                  {sec.colHeaders.weekday}
                </td>
                <td className="border border-neutral-800 px-1.5 py-[3px] text-center font-bold">
                  {sec.colHeaders.saturday}
                </td>
                <td className="border border-neutral-800 px-1.5 py-[3px] text-center font-bold">
                  {sec.colHeaders.sunday}
                </td>
              </tr>

              {/* Rate Rows */}
              {sec.rows.map((row, rowIdx) => (
                <tr key={row.id}>
                  <td className="border border-neutral-800 px-1.5 py-[3px] text-center font-bold font-mono-num">
                    {interactiveEdit ? (
                      <input
                        type="text"
                        value={row.hours}
                        aria-label="Przedział godzin"
                        onChange={(e) =>
                          updateSection(sec.id, (s) => ({
                            ...s,
                            rows: s.rows.map((r) =>
                              r.id === row.id ? { ...r, hours: e.target.value } : r
                            ),
                          }))
                        }
                        className="w-full bg-transparent text-center font-bold focus:outline-none focus:bg-amber-50 rounded-xs"
                      />
                    ) : (
                      row.hours
                    )}
                  </td>

                  <td className="border border-neutral-800 px-1.5 py-[3px] text-center font-bold font-mono-num">
                    {interactiveEdit ? (
                      <span className="inline-flex items-center justify-center gap-0.5">
                        <input
                          type="text"
                          value={row.weekdayRate}
                          aria-label={`Stawka Pon-Pt ${row.hours}`}
                          onChange={(e) =>
                            updateSection(sec.id, (s) => ({
                              ...s,
                              rows: s.rows.map((r) =>
                                r.id === row.id ? { ...r, weekdayRate: e.target.value } : r
                              ),
                            }))
                          }
                          className="w-11 bg-transparent text-right font-bold hover:bg-red-50/70 focus:outline-none focus:bg-amber-50 rounded-xs"
                        />
                        <span>{currency}</span>
                      </span>
                    ) : (
                      <span>
                        {row.weekdayRate} {currency}
                      </span>
                    )}
                  </td>

                  <td className="border border-neutral-800 px-1.5 py-[3px] text-center font-bold font-mono-num">
                    {interactiveEdit ? (
                      <span className="inline-flex items-center justify-center gap-0.5">
                        <input
                          type="text"
                          value={row.saturdayRate}
                          aria-label={`Stawka Sobota ${row.hours}`}
                          onChange={(e) =>
                            updateSection(sec.id, (s) => ({
                              ...s,
                              rows: s.rows.map((r) =>
                                r.id === row.id ? { ...r, saturdayRate: e.target.value } : r
                              ),
                            }))
                          }
                          className="w-11 bg-transparent text-right font-bold hover:bg-red-50/70 focus:outline-none focus:bg-amber-50 rounded-xs"
                        />
                        <span>{currency}</span>
                      </span>
                    ) : (
                      <span>
                        {row.saturdayRate} {currency}
                      </span>
                    )}
                  </td>

                  {(!sec.mergeSundayCell || rowIdx === 0) && (
                    <td
                      rowSpan={sec.mergeSundayCell && sec.rows.length > 1 ? sec.rows.length : 1}
                      className="border border-neutral-800 px-1.5 py-[3px] text-center font-bold align-middle font-mono-num"
                    >
                      {interactiveEdit ? (
                        <span className="inline-flex items-center justify-center gap-0.5">
                          <input
                            type="text"
                            value={row.sundayRate}
                            aria-label={`Stawka Niedziela ${row.hours}`}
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
                            className="w-11 bg-transparent text-right font-bold hover:bg-red-50/70 focus:outline-none focus:bg-amber-50 rounded-xs"
                          />
                          <span>{currency}</span>
                        </span>
                      ) : (
                        <span>
                          {row.sundayRate} {currency}
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div
      className="a4-sheet a4-document relative bg-white text-neutral-950 shadow-2xl mx-auto flex flex-col justify-between"
      style={{
        width: '210mm',
        minHeight: '297mm',
        padding: '10mm 13mm 9mm 9mm',
      }}
    >
      {/* Main 2-column grid mirroring the attached card */}
      <div className="flex flex-1 items-stretch">
        {/* LEFT SIDEBAR STRIP WITH LOGO + HOTLINE 24h + RED VERTICAL RULE */}
        <div
          className="w-[34mm] shrink-0 pr-[3.5mm] pt-[3mm] flex flex-col items-center text-center"
          style={{
            borderRight: `1.5px solid ${accent}`,
          }}
        >
          <div className="mb-3">
            <WuwerLogo
              accentColor={accent}
              badgeSubtitle={doc.company.logoBadgeSubtitle}
              customLogoDataUrl={doc.company.customLogoDataUrl}
            />
          </div>

          <div className="w-full leading-tight">
            <div
              className="text-[10.5px] font-bold tracking-tight mb-0.5"
              style={{ color: accent }}
            >
              {doc.company.hotlineTitle}
            </div>
            <div className="text-[10px] font-bold text-neutral-950 font-mono-num">
              {doc.company.hotlinePhone1}
            </div>
            {doc.company.hotlineSeparator && (
              <div className="text-[9.5px] font-bold text-neutral-900 my-[1px]">
                {doc.company.hotlineSeparator}
              </div>
            )}
            <div className="text-[10px] font-bold text-neutral-950 font-mono-num">
              {doc.company.hotlinePhone2}
            </div>
          </div>
        </div>

        {/* RIGHT MAIN DOCUMENT BODY */}
        <div className="flex-1 pl-[5.5mm] flex flex-col justify-between min-w-0">
          <div>
            {/* TOP COMPANY HEADER + CITY/DATE + RED UNDERLINE */}
            <div
              className="flex items-baseline justify-between gap-4 pb-[3px]"
              style={{ borderBottom: `1.5px solid ${accent}` }}
            >
              <div className="min-w-0 flex-1">
                {interactiveEdit ? (
                  <input
                    type="text"
                    value={doc.company.name}
                    aria-label="Nazwa firmy"
                    onChange={(e) => updateCompany({ name: e.target.value })}
                    className="w-full bg-transparent text-[22px] font-extrabold tracking-tight leading-none focus:outline-none focus:bg-amber-50/70"
                    style={{ color: accent }}
                  />
                ) : (
                  <div
                    className="text-[22px] font-extrabold tracking-tight leading-none"
                    style={{ color: accent }}
                  >
                    {doc.company.name}
                  </div>
                )}
              </div>

              <div className="shrink-0 text-right">
                {interactiveEdit ? (
                  <input
                    type="text"
                    value={doc.company.cityAndDate}
                    aria-label="Miejscowość i data"
                    onChange={(e) => updateCompany({ cityAndDate: e.target.value })}
                    className="w-44 bg-transparent text-right text-[11px] text-neutral-900 focus:outline-none focus:bg-amber-50/70"
                  />
                ) : (
                  <span className="text-[11px] text-neutral-900">{doc.company.cityAndDate}</span>
                )}
              </div>
            </div>

            {/* ADDRESS & OPTIONAL WUWER.PL DESCRIPTION */}
            <div className="mt-1 mb-2">
              {interactiveEdit ? (
                <input
                  type="text"
                  value={doc.company.address}
                  aria-label="Adres firmy"
                  onChange={(e) => updateCompany({ address: e.target.value })}
                  className="w-full bg-transparent text-[11.5px] font-medium focus:outline-none focus:bg-amber-50/70"
                  style={{ color: accent }}
                />
              ) : (
                <div className="text-[11.5px] font-medium" style={{ color: accent }}>
                  {doc.company.address}
                </div>
              )}

              {doc.company.showDescriptionOnSheet && (
                <div className="mt-0.5 text-[9px] leading-[1.35] text-neutral-600">
                  <span className="font-semibold text-neutral-800">{doc.company.tagline}</span>
                  {doc.company.description ? ` — ${doc.company.description}` : ''}
                </div>
              )}
            </div>

            {/* CENTERED DOCUMENT TITLE + REPLACES TEXT + UNIT */}
            <div className="text-center mt-2 mb-2.5">
              <div>
                {interactiveEdit ? (
                  <input
                    type="text"
                    value={doc.header.title}
                    aria-label="Tytuł cennika"
                    onChange={(e) => updateHeader({ title: e.target.value })}
                    className="w-full bg-transparent text-center text-[14px] font-bold underline underline-offset-2 text-neutral-950 focus:outline-none focus:bg-amber-50/70"
                  />
                ) : (
                  <h1 className="text-[14px] font-bold underline underline-offset-2 text-neutral-950">
                    {doc.header.title}
                  </h1>
                )}
              </div>
              <div className="text-[10.5px] text-neutral-900 mt-0.5">
                {interactiveEdit ? (
                  <input
                    type="text"
                    value={doc.header.replacesText}
                    aria-label="Informacja o zastąpieniu"
                    onChange={(e) => updateHeader({ replacesText: e.target.value })}
                    className="w-full bg-transparent text-center text-[10.5px] text-neutral-900 focus:outline-none focus:bg-amber-50/70"
                  />
                ) : (
                  doc.header.replacesText
                )}
              </div>
              <div className="text-[13px] text-neutral-900 mt-0.5 font-medium">
                {doc.header.unitTextPrefix} <span className="font-bold">{currency}</span>{' '}
                {doc.header.unitTextSuffix}
              </div>
            </div>

            {/* GROUP 1 PRICING TABLE */}
            <div className="mb-2.5">{renderServiceGroup(group1)}</div>

            {/* GROUP 2 PRICING TABLE */}
            <div className="mb-3">{renderServiceGroup(group2)}</div>

            {/* CONDITIONS / EXTRA FEES */}
            <div className="space-y-2 text-[10.5px] leading-[1.32] text-neutral-950 mt-2">
              {doc.conditions.map((cond) => (
                <div key={cond.id}>
                  {cond.inlineFirstLine && cond.lines.length > 0 ? (
                    <p>
                      <span className="font-bold" style={{ color: accent }}>
                        {cond.heading}{' '}
                      </span>
                      <span className="font-bold text-neutral-950">
                        {cond.lines[0].hasRate ? (
                          <>
                            {cond.lines[0].prefix}
                            {interactiveEdit ? (
                              <input
                                type="text"
                                value={cond.lines[0].rate}
                                aria-label={cond.heading}
                                onChange={(e) =>
                                  updateConditionRate(cond.id, cond.lines[0].id, e.target.value)
                                }
                                className="w-10 bg-transparent text-center font-bold font-mono-num underline decoration-dotted decoration-neutral-400 hover:bg-red-50/70 focus:outline-none focus:bg-amber-50"
                              />
                            ) : (
                              cond.lines[0].rate
                            )}{' '}
                            {currency} {cond.lines[0].text}
                          </>
                        ) : (
                          cond.lines[0].text
                        )}
                      </span>
                    </p>
                  ) : (
                    <div>
                      <div className="font-bold" style={{ color: accent }}>
                        {cond.heading}
                      </div>
                      {cond.lines.map((line) => (
                        <div key={line.id} className="font-bold text-neutral-950">
                          {line.hasRate ? (
                            <>
                              {line.prefix}
                              {interactiveEdit ? (
                                <input
                                  type="text"
                                  value={line.rate}
                                  aria-label={`Stawka ${cond.heading}`}
                                  onChange={(e) =>
                                    updateConditionRate(cond.id, line.id, e.target.value)
                                  }
                                  className="w-11 bg-transparent text-center font-bold font-mono-num underline decoration-dotted decoration-neutral-400 hover:bg-red-50/70 focus:outline-none focus:bg-amber-50"
                                />
                              ) : (
                                line.rate
                              )}{' '}
                              {currency} {line.text}
                            </>
                          ) : (
                            line.text
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* TERMS & VALIDITY */}
            <div className="mt-3 space-y-2.5 text-[10.5px] leading-[1.35] font-bold text-neutral-950">
              <p>
                {doc.header.termsText}{' '}
                <span className="underline">{doc.header.termsUrl}</span>
              </p>
              <p>
                {interactiveEdit ? (
                  <input
                    type="text"
                    value={doc.header.validUntilText}
                    aria-label="Data obowiązywania cennika"
                    onChange={(e) => updateHeader({ validUntilText: e.target.value })}
                    className="w-full bg-transparent font-bold focus:outline-none focus:bg-amber-50/70"
                  />
                ) : (
                  doc.header.validUntilText
                )}
              </p>
            </div>
          </div>

          {/* SIGNATURE & BOTTOM LEGAL FOOTER */}
          <div className="mt-3">
            {/* Signature block aligned right */}
            <div className="flex justify-end mb-4">
              <div className="relative w-56 text-left pt-2">
                {doc.signature.signatureImageDataUrl ? (
                  <img
                    src={doc.signature.signatureImageDataUrl}
                    alt="Podpis"
                    className="h-11 w-auto object-contain mb-0.5 ml-4"
                  />
                ) : doc.signature.showVectorSignature ? (
                  <svg
                    viewBox="0 0 180 54"
                    className="h-11 w-36 ml-6 -mb-3 pointer-events-none select-none"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M14 38 C24 12, 34 44, 46 22 C54 8, 60 42, 72 26 C84 12, 92 38, 108 24 C122 14, 134 32, 162 20"
                      stroke="#1E293B"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                    />
                    <path
                      d="M36 46 C72 34, 118 30, 158 32"
                      stroke="#1E293B"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      opacity="0.7"
                    />
                  </svg>
                ) : (
                  <div className="h-8" />
                )}

                <div className="text-[10.5px] font-bold leading-snug text-neutral-950">
                  {interactiveEdit ? (
                    <>
                      <input
                        type="text"
                        value={doc.signature.role}
                        aria-label="Stanowisko podpisującego"
                        onChange={(e) => updateSignature({ role: e.target.value })}
                        className="w-full bg-transparent font-bold focus:outline-none focus:bg-amber-50/70"
                      />
                      <input
                        type="text"
                        value={doc.signature.company}
                        aria-label="Firma na podpisie"
                        onChange={(e) => updateSignature({ company: e.target.value })}
                        className="w-full bg-transparent font-bold focus:outline-none focus:bg-amber-50/70"
                      />
                      <input
                        type="text"
                        value={doc.signature.personName}
                        aria-label="Imię i nazwisko podpisującego"
                        onChange={(e) => updateSignature({ personName: e.target.value })}
                        className="w-full bg-transparent font-bold mt-1 focus:outline-none focus:bg-amber-50/70"
                      />
                    </>
                  ) : (
                    <>
                      <div>{doc.signature.role}</div>
                      <div>{doc.signature.company}</div>
                      <div className="mt-1">{doc.signature.personName}</div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Red Rule + Centered Registration Footer */}
            <div
              className="pt-1.5 text-center text-[8.5px] leading-[1.35] text-neutral-900"
              style={{ borderTop: `1.5px solid ${accent}` }}
            >
              <div>{doc.company.legalFooterLine1}</div>
              <div>{doc.company.legalFooterLine2}</div>
              <div>{doc.company.legalFooterLine3}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
