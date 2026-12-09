import React from 'react';
import { Phone, Mail, MapPin, MessageCircle, User } from 'lucide-react';
import { LinkedinIcon, GithubIcon } from '../Common/Icons';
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
    chineseLanguages,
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
        return 'text-[8.6pt] leading-[1.35]';
      case 'large':
        return 'text-[9.8pt] leading-[1.42]';
      case 'medium':
      default:
        return 'text-[9.1pt] leading-[1.38]';
    }
  };

  const hasPhoto = !!(design.photo?.show && design.photo?.url);

  // Parse summary lines to support either a concise paragraph or bulleted value proposition
  const summaryLines = (chineseSummary || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const isBulletedSummary = summaryLines.length > 0 && summaryLines.every((l) => /^[-•*·]\s*/.test(l));

  // Executive Chinese CV section heading with vertical accent bar & clean divider
  const renderSectionHeading = (zhTitle, enTitle) => {
    if (!zhTitle && !enTitle) return null;
    return (
      <div className="mb-1.5">
        <div className="flex items-center justify-between pb-1 border-b border-slate-200 relative">
          <div className="flex items-center gap-2">
            <span
              className="w-[3.5px] h-[14px] rounded-full shrink-0"
              style={{ backgroundColor: accentColor }}
            />
            {zhTitle && (
              <span
                className="text-[10.5pt] font-bold tracking-wide leading-none"
                style={{ color: accentColor }}
              >
                {zhTitle}
              </span>
            )}
            {zhTitle && enTitle && <span className="text-slate-300 text-[9pt] font-light">/</span>}
            {enTitle && (
              <span className="text-[8pt] font-bold uppercase tracking-[0.12em] text-slate-500 leading-none">
                {enTitle}
              </span>
            )}
          </div>
          <span
            className="absolute bottom-[-1px] left-0 h-[2px] w-16 rounded-full"
            style={{ backgroundColor: accentColor }}
          />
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
      className={`chinese-cv-page w-full bg-white text-slate-800 px-8 py-6 print:px-0 print:py-0 ${getFontClass()} ${getFontSizeClass()} select-text`}
    >
      {/* Subtle Top Executive Accent Line */}
      <div
        className="w-full h-[3px] rounded-full mb-3.5"
        style={{ background: `linear-gradient(90deg, ${accentColor} 0%, ${accentColor}66 65%, transparent 100%)` }}
      />

      {/* Top Header: Left/Center Candidate Info + Top-Right 35x45mm Passport Photo */}
      <header
        data-section-id="personal"
        className={`flex items-start justify-between gap-4 pb-3 mb-3 border-b border-slate-200 interactive-preview-section ${
          activeSectionId === 'personal' ? 'active-focused-section' : ''
        }`}
        title="Click to edit Personal Info & Photo"
      >
        <div className="flex-1 min-w-0 space-y-1.5">
          {/* Name + Optional Chinese Name */}
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h1
              data-field-key="fullName"
              className="text-[18.5pt] font-extrabold tracking-tight text-slate-950 leading-none"
            >
              {personal.fullName}
            </h1>
            {personal.chineseName && (
              <span
                data-field-key="chineseName"
                className="text-[13.5pt] font-semibold tracking-wider leading-none"
                style={{ color: accentColor }}
              >
                {personal.chineseName}
              </span>
            )}
          </div>

          {/* Target Role / Job Objective (求职意向) — Highlighted Strip */}
          {personal.targetRole && (
            <div
              data-field-key="targetRole"
              className="inline-flex flex-wrap items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[9.5pt] font-bold"
              style={{
                backgroundColor: `${accentColor}0e`,
                borderLeft: `3px solid ${accentColor}`,
                color: accentColor
              }}
            >
              {chineseLabels.targetRoleLabel && (
                <span className="text-slate-600 font-semibold text-[8.8pt]">
                  {chineseLabels.targetRoleLabel}:
                </span>
              )}
              <span>{personal.targetRole}</span>
            </div>
          )}

          {/* Primary Contact Row: Phone, Email, WeChat ID, Location */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[8.6pt] text-slate-700 pt-0.5">
            {personal.mobile && (
              <span data-field-key="mobile" className="inline-flex items-center gap-1 font-medium">
                <Phone className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
                <span>{personal.mobile}</span>
              </span>
            )}
            {personal.email && (
              <span data-field-key="email" className="inline-flex items-center gap-1 font-medium">
                <Mail className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
                <span>{personal.email}</span>
              </span>
            )}
            {personal.wechatId && (
              <span data-field-key="wechatId" className="inline-flex items-center gap-1 font-medium">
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
              <span data-field-key="address" className="inline-flex items-center gap-1 font-medium">
                <MapPin className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
                <span>{personal.address}</span>
              </span>
            )}
          </div>

          {/* Social / Portfolio Links Row: LinkedIn & GitHub (clickable in PDF & preview) */}
          {(personal.linkedin || personal.github) && (
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[8.5pt] text-slate-700">
              {personal.linkedin && (
                <a
                  data-field-key="linkedin"
                  href={`https://${personal.linkedin.replace(/^https?:\/\//i, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 font-medium hover:underline"
                >
                  <LinkedinIcon className="w-3 h-3 shrink-0 text-blue-700" />
                  <span>
                    {chineseLabels.linkedinLabel && (
                      <strong className="font-semibold text-slate-800">{chineseLabels.linkedinLabel}: </strong>
                    )}
                    {personal.linkedin.replace(/^https?:\/\//i, '')}
                  </span>
                </a>
              )}
              {personal.github && (
                <a
                  data-field-key="github"
                  href={`https://${personal.github.replace(/^https?:\/\//i, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 font-medium hover:underline"
                >
                  <GithubIcon className="w-3 h-3 shrink-0 text-slate-800" />
                  <span>
                    {chineseLabels.githubLabel && (
                      <strong className="font-semibold text-slate-800">{chineseLabels.githubLabel}: </strong>
                    )}
                    {personal.github.replace(/^https?:\/\//i, '')}
                  </span>
                </a>
              )}
            </div>
          )}

          {/* Secondary Metadata Row: Gender, DOB, Nationality */}
          {personalMeta.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[8.3pt] text-slate-500 font-medium">
              <User className="w-3 h-3 shrink-0 text-slate-400" />
              {personalMeta.map((item, idx) => (
                <React.Fragment key={idx}>
                  <span>{item}</span>
                  {idx < personalMeta.length - 1 && <span className="text-slate-300">•</span>}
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
              className="overflow-hidden rounded-[3px] p-[2px] bg-white border border-slate-200 shadow-xs"
              style={{
                width: '25.5mm',
                height: '32.8mm', // Exact 35:45 passport headshot aspect ratio
                aspectRatio: '35 / 45'
              }}
            >
              <img
                src={design.photo.url}
                alt={personal.fullName || 'Headshot Photo'}
                className="w-full h-full object-cover rounded-[1px]"
              />
            </div>
          </div>
        )}
      </header>

      {/* Main Single-Column High-Density Body */}
      <div className="space-y-3">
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
            <div
              className="rounded-r-md px-2.5 py-1.5"
              style={{
                backgroundColor: `${accentColor}06`,
                borderLeft: `2.5px solid ${accentColor}55`
              }}
            >
              {isBulletedSummary ? (
                <ul className="space-y-0.5 text-slate-700">
                  {summaryLines.map((line, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full mt-[5.5px] shrink-0"
                        style={{ backgroundColor: accentColor }}
                      />
                      <span className="flex-1">{line.replace(/^[-•*·]\s*/, '')}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-slate-700 text-justify whitespace-pre-line">{chineseSummary}</p>
              )}
            </div>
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
            <div className="space-y-1.5">
              {coreCompetencies.map((item, idx) => {
                const skillTags = (item.skills || '')
                  .split(/[,，、]+/)
                  .map((s) => s.trim())
                  .filter(Boolean);
                return (
                  <div
                    key={item.id || idx}
                    className="grid grid-cols-1 sm:grid-cols-[148px_1fr] print:grid-cols-[148px_1fr] gap-x-2 gap-y-0.5 items-baseline"
                  >
                    {item.category && (
                      <span
                        className="font-bold text-[8.8pt] shrink-0"
                        style={{ color: accentColor }}
                      >
                        {item.category}
                      </span>
                    )}
                    <div className="flex flex-wrap gap-1">
                      {skillTags.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-1.5 py-[1px] rounded text-[8.2pt] font-medium text-slate-800 border"
                          style={{
                            backgroundColor: `${accentColor}09`,
                            borderColor: `${accentColor}24`
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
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
            <div className="space-y-2.5">
              {chineseWorkExperience.map((work, idx) => (
                <div key={work.id || idx} className="break-inside-avoid">
                  <div className="flex items-start justify-between gap-2 leading-snug">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 flex-1 min-w-0">
                      <span className="font-bold text-slate-950 text-[9.6pt] tracking-tight">
                        {work.company}
                      </span>
                      {work.role && (
                        <>
                          <span className="text-slate-300">|</span>
                          <span className="font-semibold text-[9.2pt]" style={{ color: accentColor }}>
                            {work.role}
                          </span>
                        </>
                      )}
                      {work.location && (
                        <span className="text-[8.2pt] text-slate-500 font-medium">· {work.location}</span>
                      )}
                    </div>
                    {work.period && (
                      <span className="text-[8pt] font-semibold text-slate-600 bg-slate-100 px-1.5 py-[1px] rounded shrink-0 tabular-nums mt-0.5">
                        {work.period}
                      </span>
                    )}
                  </div>
                  {Array.isArray(work.bullets) && work.bullets.filter(Boolean).length > 0 && (
                    <ul className="mt-1.5 space-y-0.5 text-slate-700 pl-1">
                      {work.bullets.filter(Boolean).map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span
                            className="w-1 h-1 rounded-full mt-[6px] shrink-0"
                            style={{ backgroundColor: accentColor }}
                          />
                          <span className="flex-1">{b}</span>
                        </li>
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
            <div className="space-y-2.5">
              {projects.map((proj, idx) => (
                <div key={proj.id || idx} className="break-inside-avoid">
                  <div className="flex items-start justify-between gap-2 leading-snug">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 flex-1 min-w-0">
                      <span className="font-bold text-slate-950 text-[9.6pt] tracking-tight">
                        {proj.name}
                      </span>
                      {proj.role && (
                        <>
                          <span className="text-slate-300">|</span>
                          <span className="font-semibold text-[9.1pt]" style={{ color: accentColor }}>
                            {proj.role}
                          </span>
                        </>
                      )}
                    </div>
                    {proj.timeline && (
                      <span className="text-[8pt] font-semibold text-slate-600 bg-slate-100 px-1.5 py-[1px] rounded shrink-0 tabular-nums mt-0.5">
                        {proj.timeline}
                      </span>
                    )}
                  </div>
                  {Array.isArray(proj.outcomes) && proj.outcomes.filter(Boolean).length > 0 && (
                    <ul className="mt-1.5 space-y-0.5 text-slate-700 pl-1">
                      {proj.outcomes.filter(Boolean).map((o, oIdx) => (
                        <li key={oIdx} className="flex items-start gap-1.5">
                          <span
                            className="w-1 h-1 rounded-full mt-[6px] shrink-0"
                            style={{ backgroundColor: accentColor }}
                          />
                          <span className="flex-1">{o}</span>
                        </li>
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
                  <div className="flex items-start justify-between gap-2 leading-snug">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 flex-1 min-w-0">
                      <span className="font-bold text-slate-950 text-[9.5pt]">{edu.university}</span>
                      {edu.degreeMajor && (
                        <>
                          <span className="text-slate-300">|</span>
                          <span className="text-slate-800 font-semibold">{edu.degreeMajor}</span>
                        </>
                      )}
                    </div>
                    {edu.timeline && (
                      <span className="text-[8pt] font-semibold text-slate-600 bg-slate-100 px-1.5 py-[1px] rounded shrink-0 tabular-nums mt-0.5">
                        {edu.timeline}
                      </span>
                    )}
                  </div>
                  {edu.gpaHonors && (
                    <div className="text-[8.4pt] text-slate-600 mt-0.5 pl-0.5 font-medium">
                      {edu.gpaHonors}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 6: Extracurricular & Leadership Activities (校园与社会实践) — Optional Toggle */}
        {showExtracurricular && chineseExtracurricular.length > 0 && (
          <section
            data-section-id="cn_extracurricular"
            className={`interactive-preview-section ${
              activeSectionId === 'cn_extracurricular' ? 'active-focused-section' : ''
            }`}
            title="Click to edit Extracurricular & Leadership Activities (校园与社会实践)"
          >
            {renderSectionHeading(chineseLabels.extracurricularZh, chineseLabels.extracurricularEn)}
            <div className="space-y-2">
              {chineseExtracurricular.map((act, idx) => (
                <div key={act.id || idx} className="break-inside-avoid">
                  <div className="flex items-start justify-between gap-2 leading-snug">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 flex-1 min-w-0">
                      <span className="font-bold text-slate-950 text-[9.5pt]">{act.organization}</span>
                      {act.role && (
                        <>
                          <span className="text-slate-300">|</span>
                          <span className="font-semibold text-[9pt]" style={{ color: accentColor }}>
                            {act.role}
                          </span>
                        </>
                      )}
                    </div>
                    {act.period && (
                      <span className="text-[8pt] font-semibold text-slate-600 bg-slate-100 px-1.5 py-[1px] rounded shrink-0 tabular-nums mt-0.5">
                        {act.period}
                      </span>
                    )}
                  </div>
                  {Array.isArray(act.bullets) && act.bullets.filter(Boolean).length > 0 && (
                    <ul className="mt-1.5 space-y-0.5 text-slate-700 pl-1">
                      {act.bullets.filter(Boolean).map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span
                            className="w-1 h-1 rounded-full mt-[6px] shrink-0"
                            style={{ backgroundColor: accentColor }}
                          />
                          <span className="flex-1">{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 7: Languages (语言能力) */}
        {chineseLanguages.length > 0 && (
          <section
            data-section-id="cn_skills"
            className={`break-inside-avoid interactive-preview-section ${
              activeSectionId === 'cn_skills' ? 'active-focused-section' : ''
            }`}
            title="Click to edit Languages (语言能力)"
          >
            {renderSectionHeading(chineseLabels.skillsZh, chineseLabels.skillsEn)}
            <div className="space-y-1">
              {chineseLanguages.map((lang, idx) => (
                <div
                  key={lang.id || idx}
                  className="grid grid-cols-1 sm:grid-cols-[165px_1fr] print:grid-cols-[165px_1fr] gap-x-2 items-baseline"
                >
                  {lang.label && (
                    <span className="font-bold text-[8.8pt] shrink-0" style={{ color: accentColor }}>
                      {lang.label}
                    </span>
                  )}
                  <span className="text-slate-700">{lang.proficiency}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 8: References (推荐人) — Optional Toggle */}
        {showReferences && chineseReferences.length > 0 && (
          <section
            data-section-id="cn_references"
            className={`break-inside-avoid interactive-preview-section ${
              activeSectionId === 'cn_references' ? 'active-focused-section' : ''
            }`}
            title="Click to edit References (推荐人)"
          >
            {renderSectionHeading(chineseLabels.referencesZh, chineseLabels.referencesEn)}
            <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5">
              {chineseReferences.map((ref, idx) => (
                <div
                  key={ref.id || idx}
                  className="rounded-r-md px-2.5 py-1.5 bg-slate-50/80 border-l-2"
                  style={{ borderColor: accentColor }}
                >
                  <div className="font-bold text-slate-950 text-[9pt] leading-tight">
                    {ref.name}
                    {ref.title && (
                      <span className="font-semibold text-[8.4pt]" style={{ color: accentColor }}>
                        {' '}
                        · {ref.title}
                      </span>
                    )}
                  </div>
                  {ref.organization && (
                    <div className="text-[8.3pt] text-slate-600 leading-tight mt-0.5">{ref.organization}</div>
                  )}
                  {(ref.contact || ref.email) && (
                    <div className="text-[8pt] text-slate-500 leading-tight mt-0.5 font-medium">
                      {[ref.contact, ref.email].filter(Boolean).join('  |  ')}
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
