// Standalone default data & fallbacks for the Chinese CV (China Standard / 简历) template.
// Strictly additive: never modifies or overwrites existing Bangladeshi or International template schemas.

export const CHINESE_CV_FALLBACKS = {
  showSummary: true,
  showCompetencies: true,
  showExtracurricular: false,
  showReferences: false,
  chineseSummary:
    '5+ years of full-stack product engineering experience building high-concurrency web platforms and growth systems. Strong track record of delivering measurable business impact across cross-functional Agile teams in fast-paced tech environments.',
  coreCompetencies: [
    {
      id: 'cc_1',
      category: 'Frontend & Architecture',
      skills: 'React, TypeScript, Next.js, Tailwind CSS, Micro-Frontends, Performance Optimization'
    },
    {
      id: 'cc_2',
      category: 'Backend & Cloud',
      skills: 'Node.js, Express, Go, PostgreSQL, Redis, Docker, Kubernetes, CI/CD'
    },
    {
      id: 'cc_3',
      category: 'Product & Delivery',
      skills: 'System Design, A/B Testing, Technical Leadership, Cross-border Collaboration'
    }
  ],
  chineseWorkExperience: [
    {
      id: 'cn_work_1',
      company: 'ByteCloud Technology Co., Ltd.',
      role: 'Senior Full-Stack Engineer',
      location: 'Shanghai, China',
      period: '2022.06 – Present',
      bullets: [
        'Architected core SaaS workflow serving 800K+ monthly active users, cutting p95 API latency by 42%.',
        'Led a 5-engineer squad to migrate legacy modules to React + TypeScript, increasing release velocity by 2.1x.',
        'Built automated observability dashboards and alert pipelines, improving service SLA from 99.5% to 99.96%.'
      ]
    },
    {
      id: 'cn_work_2',
      company: 'Shenzhen FinLink Digital Ltd.',
      role: 'Software Engineer',
      location: 'Shenzhen, China',
      period: '2020.07 – 2022.05',
      bullets: [
        'Developed merchant settlement portal and real-time transaction reporting modules using Node.js and PostgreSQL.',
        'Optimized SQL indexing and Redis caching strategies, reducing peak checkout response time by 38%.'
      ]
    }
  ],
  projects: [
    {
      id: 'cn_proj_1',
      name: 'Enterprise Growth Analytics & BI Platform',
      role: 'Tech Lead',
      timeline: '2023.03 – 2024.08',
      outcomes: [
        'Designed real-time funnel and retention analytics supporting 15M+ daily events with sub-second query response.',
        'Adopted by 120+ enterprise accounts, contributing to a 28% lift in annual contract renewals.'
      ]
    },
    {
      id: 'cn_proj_2',
      name: 'Cross-Border E-Commerce Checkout Engine',
      role: 'Core Developer',
      timeline: '2021.04 – 2022.04',
      outcomes: [
        'Integrated multi-currency payment gateways (Alipay, WeChat Pay, Stripe) with automated reconciliation.',
        'Reduced checkout drop-off rate by 19% across mobile web and mini-program channels.'
      ]
    }
  ],
  chineseEducation: [
    {
      id: 'cn_edu_1',
      university: 'Zhejiang University',
      degreeMajor: 'B.Eng. in Computer Science and Technology',
      timeline: '2016.09 – 2020.06',
      gpaHonors: 'GPA: 3.82 / 4.0 • National Scholarship Recipient'
    }
  ],
  chineseLanguages: [
    {
      id: 'cn_lang_1',
      label: '英语 / English',
      proficiency: 'Full Professional Proficiency (C1/C2 — technical documentation, international communication)'
    },
    {
      id: 'cn_lang_2',
      label: '中文 / Mandarin Chinese',
      proficiency: 'Conversational / Working Knowledge (Pinyin typing and everyday communication)'
    }
  ],
  chineseExtracurricular: [
    {
      id: 'cn_act_1',
      organization: 'University Computer Science Association',
      role: 'Vice President & Hackathon Organizer',
      period: '2018.09 – 2020.06',
      bullets: [
        'Organized annual campus hackathon with 300+ participants and 12 corporate sponsors.',
        'Mentored 40+ junior students in web development workshops and open-source projects.'
      ]
    }
  ],
  chineseReferences: [
    {
      id: 'cn_ref_1',
      name: 'Zhang Ming (张明)',
      title: 'Engineering Director',
      organization: 'ByteCloud Technology Co., Ltd.',
      contact: '+86 139-0013-9000',
      email: 'zhang.ming@bytecloud.cn'
    }
  ],
  chineseLabels: {
    targetRoleLabel: '求职意向 / Target Role',
    wechatLabel: '微信',
    linkedinLabel: '',
    githubLabel: '',
    dobLabel: 'DOB',
    nationalityLabel: 'Nationality',
    summaryZh: '个人优势',
    summaryEn: 'Professional Summary',
    competenciesZh: '核心竞争力',
    competenciesEn: 'Core Competencies',
    workZh: '工作经历',
    workEn: 'Work Experience',
    projectsZh: '项目经历',
    projectsEn: 'Project Experience',
    educationZh: '教育经历',
    educationEn: 'Education',
    skillsZh: '语言能力',
    skillsEn: 'Languages',
    extracurricularZh: '校园与社会实践',
    extracurricularEn: 'Extracurricular & Leadership Activities',
    referencesZh: '推荐人',
    referencesEn: 'References'
  }
};

export const CHINESE_DEMO = {
  id: 'cn_demo_data',
  title: 'Lin Wei (林伟) - Chinese CV',
  styleMode: 'chinese',
  design: {
    fontFamily: 'Inter',
    fontSize: 'medium',
    lineSpacing: 'compact',
    accentColor: '#1e3a8a',
    headingStyle: 'underline',
    headerAlignment: 'left',
    showHeaderTitle: false,
    headerTitle: '',
    showHeaderSubtitle: false,
    headerSubtitle: '',
    contactStyle: 'icons-inline',
    showContactIcons: true,
    photo: {
      show: true,
      url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
      shape: 'passport',
      position: 'top-right'
    }
  },
  personal: {
    fullName: 'LIN WEI',
    chineseName: '林伟',
    targetRole: 'Senior Full-Stack Engineer / 技术负责人',
    jobTitle: 'Senior Full-Stack Engineer',
    mobile: '+86 138-0013-8000',
    email: 'linwei.dev@email.com',
    wechatId: 'linwei_tech88',
    nationality: 'Chinese',
    address: 'Shanghai, China',
    dateOfBirth: '1998.04',
    gender: 'Male',
    whatsapp: '',
    linkedin: 'linkedin.com/in/linwei-dev',
    github: 'github.com/linwei-dev',
    website: ''
  },
  showSummary: CHINESE_CV_FALLBACKS.showSummary,
  showCompetencies: CHINESE_CV_FALLBACKS.showCompetencies,
  showExtracurricular: CHINESE_CV_FALLBACKS.showExtracurricular,
  showReferences: CHINESE_CV_FALLBACKS.showReferences,
  chineseSummary: CHINESE_CV_FALLBACKS.chineseSummary,
  coreCompetencies: CHINESE_CV_FALLBACKS.coreCompetencies,
  chineseWorkExperience: CHINESE_CV_FALLBACKS.chineseWorkExperience,
  projects: CHINESE_CV_FALLBACKS.projects,
  chineseEducation: CHINESE_CV_FALLBACKS.chineseEducation,
  chineseExtracurricular: CHINESE_CV_FALLBACKS.chineseExtracurricular,
  chineseLanguages: CHINESE_CV_FALLBACKS.chineseLanguages,
  chineseReferences: CHINESE_CV_FALLBACKS.chineseReferences,
  chineseLabels: { ...CHINESE_CV_FALLBACKS.chineseLabels }
};

/**
 * Resolves Chinese CV data with safe fallbacks so existing saved/default CVs
 * never throw undefined errors when switching to the Chinese CV template.
 */
export function resolveChineseCvData(cvData = {}) {
  const personal = cvData.personal || {};
  const sections = Array.isArray(cvData.sections) ? cvData.sections : [];

  // Fallback for summary from existing text section if user hasn't edited chineseSummary yet
  const existingSummarySec = sections.find(
    (s) => s.type === 'text' && s.enabled !== false && s.content
  );

  // Fallback for work experience from existing experience_cards section
  const existingExpSec = sections.find(
    (s) => s.type === 'experience_cards' && Array.isArray(s.items) && s.items.length > 0
  );

  // Fallback for education from existing education_cards or education_list
  const existingEduCards = sections.find(
    (s) => s.type === 'education_cards' && Array.isArray(s.items) && s.items.length > 0
  );
  const existingEduList = sections.find(
    (s) => s.type === 'education_list' && Array.isArray(s.items) && s.items.length > 0
  );

  const fallbackEducation = existingEduCards
    ? existingEduCards.items.map((e, i) => ({
        id: e.id || `cn_edu_map_${i}`,
        university: e.institution || '',
        degreeMajor: e.degree || '',
        timeline: e.period || '',
        gpaHonors: e.gpa || ''
      }))
    : existingEduList
    ? existingEduList.items.map((e, i) => ({
        id: e.id || `cn_edu_list_${i}`,
        university: e.institution || '',
        degreeMajor: [e.examName, e.department].filter(Boolean).join(' — '),
        timeline: e.session || e.yearOfPassing || '',
        gpaHonors: e.gpa || ''
      }))
    : CHINESE_CV_FALLBACKS.chineseEducation;

  const fallbackWork = existingExpSec
    ? existingExpSec.items.map((w, i) => ({
        id: w.id || `cn_work_map_${i}`,
        company: w.company || '',
        role: w.role || '',
        location: w.location || '',
        period: w.period || '',
        bullets: Array.isArray(w.bullets) ? w.bullets : []
      }))
    : CHINESE_CV_FALLBACKS.chineseWorkExperience;

  // Migrate legacy chineseSkillsLanguages into chineseLanguages array if present
  const resolvedLanguages = Array.isArray(cvData.chineseLanguages)
    ? cvData.chineseLanguages
    : cvData.chineseSkillsLanguages
    ? [
        cvData.chineseSkillsLanguages.tools
          ? {
              id: 'cn_lang_migrated_1',
              label: cvData.chineseLabels?.toolsLabel || '英语 / English',
              proficiency: cvData.chineseSkillsLanguages.tools
            }
          : null,
        cvData.chineseSkillsLanguages.languages
          ? {
              id: 'cn_lang_migrated_2',
              label: cvData.chineseLabels?.languagesLabel || '中文 / Mandarin Chinese',
              proficiency: cvData.chineseSkillsLanguages.languages
            }
          : null
      ].filter(Boolean)
    : CHINESE_CV_FALLBACKS.chineseLanguages;

  return {
    personal: {
      fullName: personal.fullName || 'YOUR NAME',
      chineseName: personal.chineseName || '',
      targetRole: personal.targetRole || personal.jobTitle || '',
      mobile: personal.mobile || '',
      email: personal.email || '',
      wechatId: personal.wechatId || '',
      linkedin: personal.linkedin || '',
      github: personal.github || '',
      nationality: personal.nationality || '',
      address: personal.address || '',
      dateOfBirth: personal.dateOfBirth || '',
      gender: personal.gender || ''
    },
    showSummary: cvData.showSummary !== undefined ? cvData.showSummary : CHINESE_CV_FALLBACKS.showSummary,
    showCompetencies:
      cvData.showCompetencies !== undefined ? cvData.showCompetencies : CHINESE_CV_FALLBACKS.showCompetencies,
    showExtracurricular:
      cvData.showExtracurricular !== undefined ? cvData.showExtracurricular : CHINESE_CV_FALLBACKS.showExtracurricular,
    showReferences:
      cvData.showReferences !== undefined ? cvData.showReferences : CHINESE_CV_FALLBACKS.showReferences,
    chineseSummary:
      cvData.chineseSummary !== undefined
        ? cvData.chineseSummary
        : existingSummarySec?.content || CHINESE_CV_FALLBACKS.chineseSummary,
    coreCompetencies: Array.isArray(cvData.coreCompetencies)
      ? cvData.coreCompetencies
      : CHINESE_CV_FALLBACKS.coreCompetencies,
    chineseWorkExperience: Array.isArray(cvData.chineseWorkExperience)
      ? cvData.chineseWorkExperience
      : fallbackWork,
    projects: Array.isArray(cvData.projects) ? cvData.projects : CHINESE_CV_FALLBACKS.projects,
    chineseEducation: Array.isArray(cvData.chineseEducation) ? cvData.chineseEducation : fallbackEducation,
    chineseExtracurricular: Array.isArray(cvData.chineseExtracurricular)
      ? cvData.chineseExtracurricular
      : CHINESE_CV_FALLBACKS.chineseExtracurricular,
    chineseLanguages: resolvedLanguages,
    chineseReferences: Array.isArray(cvData.chineseReferences)
      ? cvData.chineseReferences
      : CHINESE_CV_FALLBACKS.chineseReferences,
    chineseLabels: {
      ...CHINESE_CV_FALLBACKS.chineseLabels,
      ...(cvData.chineseLabels || {})
    }
  };
}
