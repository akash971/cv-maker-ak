import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  WidthType,
  ShadingType,
  ImageRun,
  TabStopType,
  TabStopPosition
} from 'docx';
import { preProcessCvData } from './cvPreProcessor';
import { resolveChineseCvData } from '../data/chineseTemplateDefaults';

// Strip leading '#' from hex color safely for docx (expects 6-char hex without '#')
function cleanHex(color, fallback = '1E3A8A') {
  if (!color || typeof color !== 'string') return fallback;
  const hex = color.replace('#', '').trim();
  if (/^[0-9a-fA-F]{6}$/.test(hex)) return hex.toUpperCase();
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    return hex
      .split('')
      .map((c) => c + c)
      .join('')
      .toUpperCase();
  }
  return fallback;
}

// Convert base64 data URL or remote image URL into Uint8Array + image type for docx ImageRun
async function loadImageForDocx(url) {
  if (!url || typeof url !== 'string') return null;
  try {
    if (url.startsWith('data:image/')) {
      const match = url.match(/^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i);
      if (!match) return null;
      const rawType = match[1].toLowerCase();
      const type = rawType === 'png' ? 'png' : 'jpg';
      const binary = atob(match[2]);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return { data: bytes, type };
    }

    // Attempt fetch for external URLs (gracefully skipped if CORS blocks it)
    const res = await fetch(url);
    if (!res.ok) return null;
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const type = contentType.includes('png') ? 'png' : 'jpg';
    const buffer = await res.arrayBuffer();
    return { data: new Uint8Array(buffer), type };
  } catch {
    return null;
  }
}

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
};

function makeSectionHeading(title, accentHex, shaded = false) {
  if (shaded) {
    return new Paragraph({
      keepNext: true,
      keepLines: true,
      spacing: { before: 180, after: 80 },
      shading: { type: ShadingType.CLEAR, fill: accentHex },
      children: [
        new TextRun({
          text: ` ${title} `,
          bold: true,
          size: 22, // 11pt
          color: 'FFFFFF'
        })
      ]
    });
  }

  return new Paragraph({
    keepNext: true,
    keepLines: true,
    spacing: { before: 160, after: 70 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 10, color: accentHex }
    },
    children: [
      new TextRun({
        text: title,
        bold: true,
        size: 21, // 10.5pt
        color: accentHex
      })
    ]
  });
}

function makeBullet(text, font = 'Calibri', size = 19) {
  return new Paragraph({
    keepLines: true,
    spacing: { before: 20, after: 30 },
    indent: { left: 260, hanging: 140 },
    children: [
      new TextRun({ text: '•  ', bold: true, size, font }),
      new TextRun({ text, size, font, color: '1E293B' })
    ]
  });
}

function makeRightAlignedHeaderRow(leftRuns, rightText, font = 'Calibri') {
  const children = [...leftRuns];
  if (rightText) {
    children.push(
      new TextRun({
        text: `\t${rightText}`,
        size: 17,
        bold: true,
        font,
        color: '475569'
      })
    );
  }
  return new Paragraph({
    keepNext: true,
    keepLines: true,
    spacing: { before: 90, after: 30 },
    tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
    children
  });
}

async function buildChineseDocxChildren(cvData) {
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

  const accentHex = cleanHex(
    cvData.design?.accentColor && cvData.design.accentColor !== '#4b5563'
      ? cvData.design.accentColor
      : '#1e3a8a',
    '1E3A8A'
  );
  const font = 'Calibri';
  const children = [];

  // Load headshot if shown
  const photoImg =
    cvData.design?.photo?.show && cvData.design?.photo?.url
      ? await loadImageForDocx(cvData.design.photo.url)
      : null;

  // Header Paragraphs (Left side)
  const headerLeftParagraphs = [];

  const nameRuns = [
    new TextRun({
      text: personal.fullName || 'YOUR NAME',
      bold: true,
      size: 36, // 18pt
      font,
      color: '0F172A'
    })
  ];
  if (personal.chineseName) {
    nameRuns.push(
      new TextRun({
        text: `  ${personal.chineseName}`,
        bold: true,
        size: 28,
        font,
        color: accentHex
      })
    );
  }
  headerLeftParagraphs.push(new Paragraph({ spacing: { after: 60 }, children: nameRuns }));

  if (personal.targetRole) {
    const roleRuns = [];
    if (chineseLabels.targetRoleLabel) {
      roleRuns.push(
        new TextRun({
          text: `${chineseLabels.targetRoleLabel}: `,
          bold: true,
          size: 20,
          font,
          color: '475569'
        })
      );
    }
    roleRuns.push(
      new TextRun({
        text: personal.targetRole,
        bold: true,
        size: 20,
        font,
        color: accentHex
      })
    );
    headerLeftParagraphs.push(new Paragraph({ spacing: { after: 60 }, children: roleRuns }));
  }

  const contactParts = [
    personal.mobile,
    personal.email,
    personal.wechatId
      ? chineseLabels.wechatLabel
        ? `${chineseLabels.wechatLabel}: ${personal.wechatId}`
        : personal.wechatId
      : '',
    personal.address
  ].filter(Boolean);

  if (contactParts.length > 0) {
    headerLeftParagraphs.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: contactParts.join('  |  '),
            size: 18,
            font,
            color: '334155'
          })
        ]
      })
    );
  }

  const socialParts = [
    personal.linkedin
      ? `${chineseLabels.linkedinLabel ? `${chineseLabels.linkedinLabel}: ` : 'LinkedIn: '}${personal.linkedin.replace(/^https?:\/\//i, '')}`
      : '',
    personal.github
      ? `${chineseLabels.githubLabel ? `${chineseLabels.githubLabel}: ` : 'GitHub: '}${personal.github.replace(/^https?:\/\//i, '')}`
      : ''
  ].filter(Boolean);

  if (socialParts.length > 0) {
    headerLeftParagraphs.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: socialParts.join('  |  '),
            size: 17,
            font,
            color: accentHex
          })
        ]
      })
    );
  }

  const metaParts = [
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

  if (metaParts.length > 0) {
    headerLeftParagraphs.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: metaParts.join('  •  '),
            size: 17,
            font,
            color: '64748B'
          })
        ]
      })
    );
  }

  if (photoImg) {
    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          ...NO_BORDERS,
          bottom: { style: BorderStyle.SINGLE, size: 12, color: accentHex }
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 80, type: WidthType.PERCENTAGE },
                borders: NO_BORDERS,
                children: headerLeftParagraphs
              }),
              new TableCell({
                width: { size: 20, type: WidthType.PERCENTAGE },
                borders: NO_BORDERS,
                children: [
                  new Paragraph({
                    alignment: AlignmentType.RIGHT,
                    children: [
                      new ImageRun({
                        data: photoImg.data,
                        type: photoImg.type,
                        transformation: { width: 88, height: 113 } // 35:45 passport ratio
                      })
                    ]
                  })
                ]
              })
            ]
          })
        ]
      })
    );
  } else {
    children.push(...headerLeftParagraphs);
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: accentHex } },
        children: []
      })
    );
  }

  const fmtHeading = (zh, en) => [zh, en ? en.toUpperCase() : ''].filter(Boolean).join('  /  ');

  // 1. Professional Summary
  if (showSummary && chineseSummary?.trim()) {
    children.push(makeSectionHeading(fmtHeading(chineseLabels.summaryZh, chineseLabels.summaryEn), accentHex));
    const lines = chineseSummary
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    lines.forEach((line) => {
      if (/^[-•*·]\s*/.test(line)) {
        children.push(makeBullet(line.replace(/^[-•*·]\s*/, ''), font, 18));
      } else {
        children.push(
          new Paragraph({
            spacing: { before: 20, after: 40 },
            children: [new TextRun({ text: line, size: 18, font, color: '1E293B' })]
          })
        );
      }
    });
  }

  // 2. Core Competencies
  if (showCompetencies && coreCompetencies.length > 0) {
    children.push(
      makeSectionHeading(fmtHeading(chineseLabels.competenciesZh, chineseLabels.competenciesEn), accentHex)
    );
    coreCompetencies.forEach((comp) => {
      children.push(
        new Paragraph({
          spacing: { before: 20, after: 35 },
          children: [
            ...(comp.category
              ? [new TextRun({ text: `${comp.category}: `, bold: true, size: 18, font, color: accentHex })]
              : []),
            new TextRun({ text: comp.skills || '', size: 18, font, color: '1E293B' })
          ]
        })
      );
    });
  }

  // 3. Work Experience
  if (chineseWorkExperience.length > 0) {
    children.push(makeSectionHeading(fmtHeading(chineseLabels.workZh, chineseLabels.workEn), accentHex));
    chineseWorkExperience.forEach((work) => {
      const leftRuns = [
        new TextRun({ text: work.company || '', bold: true, size: 19, font, color: '0F172A' })
      ];
      if (work.role) {
        leftRuns.push(new TextRun({ text: `  |  ${work.role}`, bold: true, size: 18, font, color: accentHex }));
      }
      if (work.location) {
        leftRuns.push(new TextRun({ text: `  (${work.location})`, size: 17, font, color: '64748B' }));
      }
      children.push(makeRightAlignedHeaderRow(leftRuns, work.period, font));
      (work.bullets || []).filter(Boolean).forEach((b) => children.push(makeBullet(b, font, 18)));
    });
  }

  // 4. Project Experience
  if (projects.length > 0) {
    children.push(makeSectionHeading(fmtHeading(chineseLabels.projectsZh, chineseLabels.projectsEn), accentHex));
    projects.forEach((proj) => {
      const leftRuns = [
        new TextRun({ text: proj.name || '', bold: true, size: 19, font, color: '0F172A' })
      ];
      if (proj.role) {
        leftRuns.push(new TextRun({ text: `  |  ${proj.role}`, bold: true, size: 18, font, color: accentHex }));
      }
      children.push(makeRightAlignedHeaderRow(leftRuns, proj.timeline, font));
      (proj.outcomes || []).filter(Boolean).forEach((o) => children.push(makeBullet(o, font, 18)));
    });
  }

  // 5. Education
  if (chineseEducation.length > 0) {
    children.push(makeSectionHeading(fmtHeading(chineseLabels.educationZh, chineseLabels.educationEn), accentHex));
    chineseEducation.forEach((edu) => {
      const leftRuns = [
        new TextRun({ text: edu.university || '', bold: true, size: 19, font, color: '0F172A' })
      ];
      if (edu.degreeMajor) {
        leftRuns.push(new TextRun({ text: `  |  ${edu.degreeMajor}`, size: 18, font, color: '334155' }));
      }
      children.push(makeRightAlignedHeaderRow(leftRuns, edu.timeline, font));
      if (edu.gpaHonors) {
        children.push(
          new Paragraph({
            spacing: { after: 35 },
            children: [new TextRun({ text: edu.gpaHonors, size: 17, font, color: '475569' })]
          })
        );
      }
    });
  }

  // 6. Extracurricular & Leadership Activities
  if (showExtracurricular && chineseExtracurricular.length > 0) {
    children.push(
      makeSectionHeading(fmtHeading(chineseLabels.extracurricularZh, chineseLabels.extracurricularEn), accentHex)
    );
    chineseExtracurricular.forEach((act) => {
      const leftRuns = [
        new TextRun({ text: act.organization || '', bold: true, size: 19, font, color: '0F172A' })
      ];
      if (act.role) {
        leftRuns.push(new TextRun({ text: `  |  ${act.role}`, bold: true, size: 18, font, color: accentHex }));
      }
      children.push(makeRightAlignedHeaderRow(leftRuns, act.period, font));
      (act.bullets || []).filter(Boolean).forEach((b) => children.push(makeBullet(b, font, 18)));
    });
  }

  // 7. Languages
  if (chineseLanguages.length > 0) {
    children.push(makeSectionHeading(fmtHeading(chineseLabels.skillsZh, chineseLabels.skillsEn), accentHex));
    chineseLanguages.forEach((lang) => {
      children.push(
        new Paragraph({
          spacing: { before: 20, after: 35 },
          children: [
            ...(lang.label
              ? [new TextRun({ text: `${lang.label}: `, bold: true, size: 18, font, color: accentHex })]
              : []),
            new TextRun({ text: lang.proficiency || '', size: 18, font, color: '1E293B' })
          ]
        })
      );
    });
  }

  // 8. References
  if (showReferences && chineseReferences.length > 0) {
    children.push(makeSectionHeading(fmtHeading(chineseLabels.referencesZh, chineseLabels.referencesEn), accentHex));
    chineseReferences.forEach((ref) => {
      const line1 = [ref.name, ref.title, ref.organization].filter(Boolean).join(' — ');
      const line2 = [ref.contact, ref.email].filter(Boolean).join(' | ');
      children.push(
        new Paragraph({
          spacing: { before: 30, after: 15 },
          children: [new TextRun({ text: line1, bold: true, size: 18, font, color: '0F172A' })]
        })
      );
      if (line2) {
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [new TextRun({ text: line2, size: 17, font, color: '475569' })]
          })
        );
      }
    });
  }

  return children;
}

async function buildStandardDocxChildren(cvData) {
  const clean = preProcessCvData(cvData);
  const { design = {}, personal = {}, sections = [] } = clean || {};
  const isBangladeshi = clean.styleMode === 'bangladeshi';
  const accentHex = cleanHex(design.accentColor, isBangladeshi ? '4B5563' : '2563EB');
  const font = design.fontFamily || 'Calibri';
  const children = [];

  const photoImg =
    design.photo?.show && design.photo?.url ? await loadImageForDocx(design.photo.url) : null;

  const headerParagraphs = [];

  if (isBangladeshi && design.showHeaderTitle !== false && design.headerTitle?.trim()) {
    headerParagraphs.push(
      new Paragraph({
        spacing: { after: 30 },
        children: [
          new TextRun({
            text: design.headerTitle.toUpperCase(),
            bold: true,
            size: 26,
            font,
            color: '000000'
          })
        ]
      })
    );
  }
  if (isBangladeshi && design.showHeaderSubtitle !== false && design.headerSubtitle?.trim()) {
    headerParagraphs.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({ text: design.headerSubtitle, italics: true, size: 22, font, color: '334155' })
        ]
      })
    );
  }

  headerParagraphs.push(
    new Paragraph({
      heading: HeadingLevel.TITLE,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: personal.fullName || 'FULL NAME',
          bold: true,
          size: 36,
          font,
          color: '0F172A'
        })
      ]
    })
  );

  if (personal.jobTitle) {
    headerParagraphs.push(
      new Paragraph({
        spacing: { after: 50 },
        children: [new TextRun({ text: personal.jobTitle, bold: true, size: 22, font, color: accentHex })]
      })
    );
  }

  const contacts = [
    personal.mobile ? `Mobile: ${personal.mobile}` : '',
    personal.whatsapp ? `WhatsApp: ${personal.whatsapp}` : '',
    personal.email ? `Email: ${personal.email}` : '',
    personal.address ? `Address: ${personal.address}` : '',
    personal.linkedin ? `LinkedIn: ${personal.linkedin}` : '',
    personal.github ? `GitHub: ${personal.github}` : '',
    personal.website ? `Web: ${personal.website}` : ''
  ].filter(Boolean);

  if (contacts.length > 0) {
    headerParagraphs.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: contacts.join('  |  '), size: 18, font, color: '334155' })]
      })
    );
  }

  if (photoImg) {
    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          ...NO_BORDERS,
          bottom: { style: BorderStyle.SINGLE, size: 8, color: accentHex }
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 80, type: WidthType.PERCENTAGE },
                borders: NO_BORDERS,
                children: headerParagraphs
              }),
              new TableCell({
                width: { size: 20, type: WidthType.PERCENTAGE },
                borders: NO_BORDERS,
                children: [
                  new Paragraph({
                    alignment: AlignmentType.RIGHT,
                    children: [
                      new ImageRun({
                        data: photoImg.data,
                        type: photoImg.type,
                        transformation: { width: 88, height: 110 }
                      })
                    ]
                  })
                ]
              })
            ]
          })
        ]
      })
    );
  } else {
    children.push(...headerParagraphs);
  }

  const activeSections = (sections || []).filter((s) => s.enabled !== false);
  const useShadedHeadings = isBangladeshi && (!design.headingStyle || design.headingStyle === 'shaded-bar');

  for (const sec of activeSections) {
    children.push(makeSectionHeading((sec.title || '').toUpperCase(), accentHex, useShadedHeadings));

    if (sec.type === 'text' && sec.content) {
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [new TextRun({ text: sec.content, size: 19, font, color: '1E293B' })]
        })
      );
    }

    if (sec.type === 'bullet_list' && Array.isArray(sec.items)) {
      sec.items.filter(Boolean).forEach((item) => children.push(makeBullet(item, font, 19)));
    }

    if (sec.type === 'experience_cards' && Array.isArray(sec.items)) {
      sec.items.forEach((exp) => {
        const leftRuns = [
          new TextRun({ text: exp.role || '', bold: true, size: 20, font, color: '0F172A' }),
          ...(exp.company
            ? [new TextRun({ text: ` — ${exp.company}`, bold: true, size: 19, font, color: accentHex })]
            : []),
          ...(exp.location
            ? [new TextRun({ text: ` (${exp.location})`, size: 18, font, color: '64748B' })]
            : [])
        ];
        children.push(makeRightAlignedHeaderRow(leftRuns, exp.period, font));
        (exp.bullets || []).filter(Boolean).forEach((b) => children.push(makeBullet(b, font, 19)));
      });
    }

    if (sec.type === 'skill_badges' && Array.isArray(sec.categories)) {
      sec.categories.forEach((cat) => {
        children.push(
          new Paragraph({
            spacing: { before: 20, after: 40 },
            children: [
              ...(cat.name
                ? [new TextRun({ text: `${cat.name}: `, bold: true, size: 19, font, color: accentHex })]
                : []),
              new TextRun({ text: (cat.skills || []).join(', '), size: 19, font, color: '1E293B' })
            ]
          })
        );
      });
    }

    if (sec.type === 'education_cards' && Array.isArray(sec.items)) {
      sec.items.forEach((edu) => {
        const leftRuns = [
          new TextRun({ text: edu.degree || '', bold: true, size: 20, font, color: '0F172A' }),
          ...(edu.institution
            ? [new TextRun({ text: ` — ${edu.institution}`, size: 19, font, color: '334155' })]
            : [])
        ];
        children.push(makeRightAlignedHeaderRow(leftRuns, edu.period, font));
        if (edu.gpa) {
          children.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [new TextRun({ text: edu.gpa, size: 18, font, color: '475569' })]
            })
          );
        }
      });
    }

    if (sec.type === 'education_list' && Array.isArray(sec.items)) {
      sec.items.forEach((edu) => {
        const rows = [
          edu.examName && ['Name of Examination', edu.examName, true],
          edu.department && ['Department / Group', edu.department, false],
          edu.institution && ['Name of Institution', edu.institution, false],
          edu.board && ['Board Name', edu.board, false],
          edu.session && ['Session', edu.session, false],
          edu.yearOfPassing && ['Year of Passing', edu.yearOfPassing, false],
          edu.gpa && ['GPA / CGPA', edu.gpa, false]
        ].filter(Boolean);

        rows.forEach(([label, val, isBold]) => {
          children.push(
            new Paragraph({
              spacing: { before: 15, after: 15 },
              children: [
                new TextRun({ text: `${label}: `, bold: isBold, size: 19, font, color: '0F172A' }),
                new TextRun({ text: val, bold: isBold, size: 19, font, color: '1E293B' })
              ]
            })
          );
        });
        children.push(new Paragraph({ spacing: { after: 60 }, children: [] }));
      });
    }

    if (sec.type === 'personal_info_grid' && Array.isArray(sec.fields)) {
      sec.fields.forEach((f) => {
        if (!f.label && !f.value) return;
        children.push(
          new Paragraph({
            spacing: { before: 15, after: 15 },
            children: [
              new TextRun({ text: `${f.label}: `, bold: true, size: 19, font, color: '0F172A' }),
              new TextRun({ text: f.value || '', size: 19, font, color: '1E293B' })
            ]
          })
        );
      });
    }

    if (sec.type === 'table' && Array.isArray(sec.headers)) {
      const tableRows = [
        new TableRow({
          children: sec.headers.map(
            (h) =>
              new TableCell({
                shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [new TextRun({ text: String(h || ''), bold: true, size: 18, font })]
                  })
                ]
              })
          )
        }),
        ...(sec.rows || []).map(
          (row) =>
            new TableRow({
              children: row.map(
                (cell, cIdx) =>
                  new TableCell({
                    children: [
                      new Paragraph({
                        alignment: cIdx === 0 ? AlignmentType.LEFT : AlignmentType.CENTER,
                        children: [new TextRun({ text: String(cell || ''), size: 18, font })]
                      })
                    ]
                  })
              )
            })
        )
      ];
      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: tableRows
        })
      );
    }

    if (sec.type === 'reference_boxes' && Array.isArray(sec.items)) {
      sec.items.forEach((ref, idx) => {
        const header = `${ref.number || `${idx + 1}.`} ${ref.name || ''}`.trim();
        children.push(
          new Paragraph({
            spacing: { before: 40, after: 15 },
            children: [new TextRun({ text: header, bold: true, size: 19, font, color: '0F172A' })]
          })
        );
        const details = [ref.designation, ref.institution, ref.contact, ref.email ? `Email: ${ref.email}` : '']
          .filter(Boolean)
          .join(' • ');
        if (details) {
          children.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [new TextRun({ text: details, size: 18, font, color: '334155' })]
            })
          );
        }
      });
    }

    if (sec.type === 'declaration') {
      const text = sec.text || design.declarationText;
      if (text) {
        children.push(
          new Paragraph({
            spacing: { after: 120 },
            children: [new TextRun({ text, size: 19, font, color: '1E293B' })]
          })
        );
      }
      const sigImg = sec.signatureImage ? await loadImageForDocx(sec.signatureImage) : null;
      if (sigImg) {
        children.push(
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { after: 20 },
            children: [
              new ImageRun({
                data: sigImg.data,
                type: sigImg.type,
                transformation: { width: 120, height: 42 }
              })
            ]
          })
        );
      }
      children.push(
        makeRightAlignedHeaderRow(
          [
            new TextRun({
              text: sec.dateLabel || design.dateText || 'Date: ....................',
              size: 19,
              font,
              color: '0F172A'
            })
          ],
          sec.signName || design.signatureText || personal.fullName || '',
          font
        )
      );
    }
  }

  return children;
}

/**
 * Generates and downloads a real Microsoft Word (.docx) file of the active CV
 * (supports Bangladeshi, International, and Chinese CV templates).
 */
export async function exportCvAsWord(cvData) {
  const isChinese = cvData?.styleMode === 'chinese';
  const children = isChinese
    ? await buildChineseDocxChildren(cvData)
    : await buildStandardDocxChildren(cvData);

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906, // A4 width (210mm in twips)
              height: 16838 // A4 height (297mm in twips)
            },
            margin: {
              top: isChinese ? 540 : 720,
              right: isChinese ? 680 : 820,
              bottom: isChinese ? 540 : 720,
              left: isChinese ? 680 : 820
            }
          }
        },
        children
      }
    ]
  });

  const blob = await Packer.toBlob(doc);
  const safeName = (cvData?.personal?.fullName || 'Curriculum_Vitae')
    .trim()
    .replace(/[^a-zA-Z0-9_\-\s\u4e00-\u9fff]/g, '')
    .replace(/\s+/g, '_');

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeName || 'My'}_CV.docx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
