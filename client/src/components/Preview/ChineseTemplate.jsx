import React from 'react';
import { Phone, Mail, MapPin, Globe, MessageCircle, User } from 'lucide-react';
import { resolveChineseCvData } from '../../data/chineseTemplateDefaults';

export default function ChineseTemplate({ cvData, activeSectionId }) {
  const { design = {} } = cvData || {};
  const resolved = resolveChineseCvData(cvData);
  const {
    personal,
    showSummary,
    showCompetencies,
    showExtracurricular,
    showReferences,
    chineseSummary,
    coreCompetencies,
    chineseWorkExperience,
    projects,
    chineseEducation,
    chineseExtracurricular,
    chineseSkillsLanguages,
    chineseReferences,
    chineseLabels
  } = resolved;

  const accentColor = design.accentColor && design.accentColor !== '#4b5563' ? design.accentColor : '#1e3a8a';

  const getFontClass = () => {
    switch (design.fontFamily) {
      case 'Calibri':
        return 'font-calibri';
      case 'Arial':
        return 'font-arial';
      case 'Roboto':
        return 'font-roboto';
      case 'Times New Roman':
        return 'font-times';
      case 'Georgia':
        return 'font-serif-classic';
      case 'Garamond':
        return 'font-garamond';
      case 'Inter':
      default:
        return 'font-chinese-sans';
    }
  };

  const getFontSizeClass = () => {
    switch (design.fontSize) {
      case 'small':
        return 'text-[8.8pt] leading-[1.32]';
      case 'large':
        return 'text-[10pt] leading-[1.4]';
      case 'medium':
      default:
        return 'text-[9.3pt] leading-[1.35]';
    }
  };

  const hasPhoto = !!(design.photo?.show && design.photo?.url);

  // Parse summary lines to support either a concise paragraph or bulleted value proposition
  const summaryLines = (chineseSummary || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const isBulletedSummary = summaryLines.length > 0 && summaryLines.every((l) => /^[-•*·]\s*/.test(l));

  const renderSectionHeading = (zhTitle, enTitle) => {
    if (!zhTitle && !enTitle) return null;
    return (
      <div
        className="flex items-baseline justify-between border-b-[1.5px] pb-0.5 mb-1.5"
        style={{ borderColor: accentColor }}
      >
        <div className="flex items-baseline gap-1.5">
          {zhTitle && (
            <span
              className="text-[10.5pt] font-bold tracking-wide"
              style={{ color: accentColor }}
            >
              {zhTitle}
            </span>
          )}
          {enTitle && (
            <span className="text-[8.5pt] font-bold uppercase tracking-wider text-slate-500">
              {enTitle}
            </span>
          )}
        </div>
      </div>
    );
  };

  // Build compact metadata items for header
  const personalMeta = [
    personal.gender,
    personal.dateOfBirth
      ? chineseLabels.dobLabel
        ? `${chineseLabels.dobLabel}: ${personal.dateOfBirth}`
        : personal.dateOfBirth
      : '',
    personal.nationality
      ? chineseLabels.nationalityLabel
        ? `${chineseLabels.nationalityLabel}: ${personal.nationality}`
        : personal.nationality
      : ''
  ].filter(Boolean);

  return (
    <div
      className={`chinese-cv-page w-full bg-white text-slate-900 px-8 py-6 print:px-0 print:py-0 ${getFontClass()} ${getFontSizeClass()} select-text`}
    >
      {/* Top Header: Left/Center Candidate Info + Top-Right 35x45mm Passport Photo */}
      <header
        data-section-id="personal"
        className={`flex items-start justify-between gap-4 pb-3 mb-3 border-b-2 interactive-preview-section ${
          activeSectionId === 'personal' ? 'active-focused-section' : ''
        }`}
        style={{ borderColor: accentColor }}
        title="Click to edit Personal Info & Photo"
      >
        <div className="flex-1 min-w-0 space-y-1">
          {/* Name + Optional Chinese Name */}
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h1
              data-field-key="fullName"
              className="text-[18pt] font-extrabold tracking-tight text-slate-950 leading-none"
            >
              {personal.fullName}
            </h1>
            {personal.chineseName && (
              <span
                data-field-key="chineseName"
                className="text-[14pt] font-bold text-slate-700 leading-none"
              >
                {personal.chineseName}
              </span>
            )}
          </div>

          {/* Target Role / Job Objective (求职意向) */}
          {personal.targetRole && (
            <div
              data-field-key="targetRole"
              className="text-[10pt] font-bold flex items-center gap-1.5 pt-0.5"
              style={{ color: accentColor }}
            >
              {chineseLabels.targetRoleLabel && (
                <span className="text-slate-600 font-semibold">{chineseLabels.targetRoleLabel}:</span>
              )}
              <span>{personal.targetRole}</span>
            </div>
          )}

          {/* Primary Contact Row: Phone, Email, WeChat ID, Location */}
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[8.8pt] text-slate-700 pt-1">
            {personal.mobile && (
              <span data-field-key="mobile" className="inline-flex items-center gap-1">
                <Phone className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
                <span>{personal.mobile}</span>
              </span>
            )}
            {personal.email && (
              <span data-field-key="email" className="inline-flex items-center gap-1">
                <Mail className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
                <span>{personal.email}</span>
              </span>
            )}
            {personal.wechatId && (
              <span data-field-key="wechatId" className="inline-flex items-center gap-1">
                <MessageCircle className="w-3 h-3 shrink-0 text-emerald-600" />
                <span>
                  {chineseLabels.wechatLabel && (
                    <strong className="font-semibold text-slate-800">{chineseLabels.wechatLabel}: </strong>
                  )}
                  {personal.wechatId}
                </span>
              </span>
            )}
            {personal.address && (
              <span data-field-key="address" className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
                <span>{personal.address}</span>
              </span>
            )}
          </div>

          {/* Secondary Metadata Row: Gender, DOB, Nationality */}
          {personalMeta.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[8.5pt] text-slate-600">
              <User className="w-3 h-3 shrink-0 text-slate-400" />
              {personalMeta.map((item, idx) => (
                <React.Fragment key={idx}>
                  <span>{item}</span>
                  {idx < personalMeta.length - 1 && <span className="text-slate-300">|</span>}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        {/* Top-Right Standard 35mm x 45mm Passport Photo Container */}
        {hasPhoto && (
          <div
            data-field-key="photo"
            className="shrink-0 cursor-pointer"
            title="Click to edit Photo"
          >
            <div
              className="overflow-hidden border border-slate-300 bg-slate-50 shadow-2xs"
              style={{
                width: '25mm',
                height: '32.14mm', // Exact 35:45 passport headshot aspect ratio
                aspectRatio: '35 / 45'
              }}
            >
              <img
                src={design.photo.url}
                alt={personal.fullName || 'Headshot Photo'}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}
      </header>

      {/* Main Single-Column High-Density Body */}
      <div className="space-y-2.5">
        {/* Section 1: Professional Summary (个人优势) — Optional Toggle */}
        {showSummary && summaryLines.length > 0 && (
          <section
            data-section-id="cn_summary"
            className={`break-inside-avoid interactive-preview-section ${
              activeSectionId === 'cn_summary' ? 'active-focused-section' : ''
            }`}
            title="Click to edit Professional Summary (个人优势)"
          >
            {renderSectionHeading(chineseLabels.summaryZh, chineseLabels.summaryEn)}
            {isBulletedSummary ? (
              <ul className="list-disc pl-4 space-y-0.5 text-slate-800">
                {summaryLines.map((line, i) => (
                  <li key={i}>{line.replace(/^[-•*·]\s*/, '')}</li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-800 text-justify whitespace-pre-line">{chineseSummary}</p>
            )}
          </section>
        )}

        {/* Section 2: Core Competencies (核心竞争力) — Optional Toggle */}
        {showCompetencies && coreCompetencies.length > 0 && (
          <section
            data-section-id="cn_competencies"
            className={`break-inside-avoid interactive-preview-section ${
              activeSectionId === 'cn_competencies' ? 'active-focused-section' : ''
            }`}
            title="Click to edit Core Competencies (核心竞争力)"
          >
            {renderSectionHeading(chineseLabels.competenciesZh, chineseLabels.competenciesEn)}
            <div className="space-y-1">
              {coreCompetencies.map((item, idx) => (
                <div key={item.id || idx} className="flex flex-wrap sm:flex-nowrap items-baseline gap-1.5">
                  {item.category && (
                    <span className="font-bold text-slate-900 shrink-0 min-w-[135px]">
                      {item.category}:
                    </span>
                  )}
                  <span className="text-slate-800 flex-1">{item.skills}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 3: Work Experience (工作经历) */}
        {chineseWorkExperience.length > 0 && (
          <section
            data-section-id="cn_work"
            className={`interactive-preview-section ${
              activeSectionId === 'cn_work' ? 'active-focused-section' : ''
            }`}
            title="Click to edit Work Experience (工作经历)"
          >
            {renderSectionHeading(chineseLabels.workZh, chineseLabels.workEn)}
            <div className="space-y-2">
              {chineseWorkExperience.map((work, idx) => (
                <div key={work.id || idx} className="break-inside-avoid">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-bold text-slate-950 text-[9.8pt]">{work.company}</span>
                      {work.role && (
                        <span className="font-semibold text-slate-800">• {work.role}</span>
                      )}
                      {work.location && (
                        <span className="text-[8.5pt] text-slate-500">({work.location})</span>
                      )}
                    </div>
                    {work.period && (
                      <span className="text-[8.5pt] font-semibold text-slate-600 shrink-0 tabular-nums">
                        {work.period}
                      </span>
                    )}
                  </div>
                  {Array.isArray(work.bullets) && work.bullets.filter(Boolean).length > 0 && (
                    <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-800 marker:text-slate-400">
                      {work.bullets.filter(Boolean).map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 4: Project Experience (项目经历) */}
        {projects.length > 0 && (
          <section
            data-section-id="cn_projects"
            className={`interactive-preview-section ${
              activeSectionId === 'cn_projects' ? 'active-focused-section' : ''
            }`}
            title="Click to edit Project Experience (项目经历)"
          >
            {renderSectionHeading(chineseLabels.projectsZh, chineseLabels.projectsEn)}
            <div className="space-y-2">
              {projects.map((proj, idx) => (
                <div key={proj.id || idx} className="break-inside-avoid">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-bold text-slate-950 text-[9.8pt]">{proj.name}</span>
                      {proj.role && (
                        <span className="font-semibold text-slate-700">• {proj.role}</span>
                      )}
                    </div>
                    {proj.timeline && (
                      <span className="text-[8.5pt] font-semibold text-slate-600 shrink-0 tabular-nums">
                        {proj.timeline}
                      </span>
                    )}
                  </div>
                  {Array.isArray(proj.outcomes) && proj.outcomes.filter(Boolean).length > 0 && (
                    <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-800 marker:text-slate-400">
                      {proj.outcomes.filter(Boolean).map((o, oIdx) => (
                        <li key={oIdx}>{o}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 5: Education (教育经历) */}
        {chineseEducation.length > 0 && (
          <section
            data-section-id="cn_education"
            className={`break-inside-avoid interactive-preview-section ${
              activeSectionId === 'cn_education' ? 'active-focused-section' : ''
            }`}
            title="Click to edit Education (教育经历)"
          >
            {renderSectionHeading(chineseLabels.educationZh, chineseLabels.educationEn)}
            <div className="space-y-1.5">
              {chineseEducation.map((edu, idx) => (
                <div key={edu.id || idx}>
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-bold text-slate-950 text-[9.6pt]">{edu.university}</span>
                      {edu.degreeMajor && (
                        <span className="text-slate-800 font-medium">• {edu.degreeMajor}</span>
                      )}
                    </div>
                    {edu.timeline && (
                      <span className="text-[8.5pt] font-semibold text-slate-600 shrink-0 tabular-nums">
                        {edu.timeline}
                      </span>
                    )}
                  </div>
                  {edu.gpaHonors && (
                    <div className="text-[8.6pt] text-slate-600 mt-0.5">{edu.gpaHonors}</div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section: Extracurricular & Leadership Activities (校园与社会实践) — Optional Toggle */}
        {showExtracurricular && chineseExtracurricular.length > 0 && (
          <section
            data-section-id="cn_extracurricular"
            className={`interactive-preview-section ${
              activeSectionId === 'cn_extracurricular' ? 'active-focused-section' : ''
            }`}
            title="Click to edit Extracurricular & Leadership Activities (校园与社会实践)"
          >
            {renderSectionHeading(chineseLabels.extracurricularZh, chineseLabels.extracurricularEn)}
            <div className="space-y-1.5">
              {chineseExtracurricular.map((act, idx) => (
                <div key={act.id || idx} className="break-inside-avoid">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-bold text-slate-950 text-[9.6pt]">{act.organization}</span>
                      {act.role && (
                        <span className="font-semibold text-slate-700">• {act.role}</span>
                      )}
                    </div>
                    {act.period && (
                      <span className="text-[8.5pt] font-semibold text-slate-600 shrink-0 tabular-nums">
                        {act.period}
                      </span>
                    )}
                  </div>
                  {Array.isArray(act.bullets) && act.bullets.filter(Boolean).length > 0 && (
                    <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-800 marker:text-slate-400">
                      {act.bullets.filter(Boolean).map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 6: Skills & Languages (技能与语言) */}
        {(chineseSkillsLanguages?.tools || chineseSkillsLanguages?.languages) && (
          <section
            data-section-id="cn_skills"
            className={`break-inside-avoid interactive-preview-section ${
              activeSectionId === 'cn_skills' ? 'active-focused-section' : ''
            }`}
            title="Click to edit Skills & Languages (技能与语言)"
          >
            {renderSectionHeading(chineseLabels.skillsZh, chineseLabels.skillsEn)}
            <div className="space-y-1">
              {chineseSkillsLanguages.tools && (
                <div className="flex flex-wrap sm:flex-nowrap items-baseline gap-1.5">
                  {chineseLabels.toolsLabel && (
                    <span className="font-bold text-slate-900 shrink-0 min-w-[135px]">
                      {chineseLabels.toolsLabel}:
                    </span>
                  )}
                  <span className="text-slate-800 flex-1">{chineseSkillsLanguages.tools}</span>
                </div>
              )}
              {chineseSkillsLanguages.languages && (
                <div className="flex flex-wrap sm:flex-nowrap items-baseline gap-1.5">
                  {chineseLabels.languagesLabel && (
                    <span className="font-bold text-slate-900 shrink-0 min-w-[135px] inline-flex items-center gap-1">
                      <Globe className="w-3 h-3 text-slate-400" />
                      <span>{chineseLabels.languagesLabel}:</span>
                    </span>
                  )}
                  <span className="text-slate-800 flex-1">{chineseSkillsLanguages.languages}</span>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Section 7: References (推荐人) — Optional Toggle */}
        {showReferences && chineseReferences.length > 0 && (
          <section
            data-section-id="cn_references"
            className={`break-inside-avoid interactive-preview-section ${
              activeSectionId === 'cn_references' ? 'active-focused-section' : ''
            }`}
            title="Click to edit References (推荐人)"
          >
            {renderSectionHeading(chineseLabels.referencesZh, chineseLabels.referencesEn)}
            <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-x-4 gap-y-1.5">
              {chineseReferences.map((ref, idx) => (
                <div key={ref.id || idx} className="border-l-2 pl-2 py-0.5" style={{ borderColor: `${accentColor}55` }}>
                  <div className="font-bold text-slate-950 text-[9.2pt] leading-tight">
                    {ref.name}
                    {ref.title && <span className="font-normal text-slate-700"> • {ref.title}</span>}
                  </div>
                  {ref.organization && (
                    <div className="text-[8.5pt] text-slate-700 leading-tight">{ref.organization}</div>
                  )}
                  {(ref.contact || ref.email) && (
                    <div className="text-[8.2pt] text-slate-600 leading-tight mt-0.5">
                      {[ref.contact, ref.email].filter(Boolean).join(' | ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
