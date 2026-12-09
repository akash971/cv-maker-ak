import React, { useRef, useState } from 'react';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  MessageCircle,
  Globe,
  Image,
  Upload,
  Trash2,
  Plus,
  ChevronRight,
  Layers,
  GraduationCap,
  FolderGit2,
  Sparkles,
  Users,
  Award
} from 'lucide-react';
import { resolveChineseCvData } from '../../data/chineseTemplateDefaults';
import { LinkedinIcon, GithubIcon } from '../Common/Icons';

let cnIdCounter = 1;
const nextCnId = (prefix) => `${prefix}_${cnIdCounter++}`;

export default function ChineseCvEditor({
  cvData,
  setCvData,
  mode = 'header', // 'header' | 'sections'
  openSectionId,
  setOpenSectionId
}) {
  const fileInputRef = useRef(null);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [localOpenSection, setLocalOpenSection] = useState('cn_summary');

  const activeOpenId = openSectionId !== undefined && openSectionId !== null ? openSectionId : localOpenSection;
  const setActiveOpenId = setOpenSectionId || setLocalOpenSection;

  const resolved = resolveChineseCvData(cvData);
  const personal = cvData.personal || {};
  const design = cvData.design || {};
  const photo = design.photo || {};
  const isBase64Photo = typeof photo.url === 'string' && photo.url.startsWith('data:image/');

  const updatePersonal = (field, value) => {
    setCvData((prev) => ({
      ...prev,
      personal: {
        ...prev.personal,
        [field]: value
      }
    }));
  };

  const updatePhoto = (field, value) => {
    setCvData((prev) => ({
      ...prev,
      design: {
        ...prev.design,
        photo: {
          ...prev.design?.photo,
          [field]: value
        }
      }
    }));
  };

  const updateChineseRoot = (field, value) => {
    setCvData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const labels = resolved.chineseLabels;
  const updateLabel = (key, value) => {
    setCvData((prev) => ({
      ...prev,
      chineseLabels: {
        ...labels,
        ...(prev.chineseLabels || {}),
        [key]: value
      }
    }));
  };

  // Photo processing wired to existing design.photo state
  const processImageFile = (file) => {
    if (!file) return;
    setPhotoError('');

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setPhotoError('Image file is too large (max 15MB). Please choose a smaller photo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (!dataUrl) return;

      const img = new window.Image();
      img.onload = () => {
        try {
          const maxDim = 500;
          let width = img.width;
          let height = img.height;

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          const optimizedBase64 = canvas.toDataURL('image/jpeg', 0.88);
          setCvData((prev) => ({
            ...prev,
            design: {
              ...prev.design,
              photo: {
                ...prev.design?.photo,
                url: optimizedBase64,
                show: true,
                shape: 'passport',
                position: 'top-right'
              }
            }
          }));
        } catch {
          setCvData((prev) => ({
            ...prev,
            design: {
              ...prev.design,
              photo: {
                ...prev.design?.photo,
                url: dataUrl,
                show: true,
                shape: 'passport',
                position: 'top-right'
              }
            }
          }));
        }
      };
      img.onerror = () => setPhotoError('Could not load the selected image file.');
      img.src = dataUrl;
    };
    reader.onerror = () => setPhotoError('Failed to read image file.');
    reader.readAsDataURL(file);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) processImageFile(file);
    e.target.value = '';
  };

  const handlePhotoDrop = (e) => {
    e.preventDefault();
    setIsDraggingPhoto(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) processImageFile(file);
  };

  // ============================================================
  // MODE 1: HEADER & CHINA-SPECIFIC PERSONAL DETAILS
  // ============================================================
  if (mode === 'header') {
    return (
      <div className="space-y-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-red-900">
          <span className="text-base">🇨🇳</span>
          <div>
            <span className="font-bold">Chinese CV (China Standard / 简历)</span>
            <p className="text-red-700 mt-0.5">
              High-density 1-page A4 layout tailored for Chinese HR &amp; ATS standards. Fill in your China-specific header details and 35×45mm passport photo below.
            </p>
          </div>
        </div>

        {/* Name & Target Role */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-blue-600" />
                <span>Full Name (English / Pinyin)</span>
              </label>
              <input
                id="field-fullName"
                data-field-key="fullName"
                type="text"
                value={personal.fullName || ''}
                onChange={(e) => updatePersonal('fullName', e.target.value)}
                placeholder="e.g. LIN WEI"
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold focus:outline-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                <span>Chinese Name / 中文姓名 (Optional)</span>
              </label>
              <input
                id="field-chineseName"
                data-field-key="chineseName"
                type="text"
                value={personal.chineseName || ''}
                onChange={(e) => updatePersonal('chineseName', e.target.value)}
                placeholder="e.g. 林伟"
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-blue-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                <Briefcase className="w-3.5 h-3.5 text-red-600 shrink-0" />
                <input
                  type="text"
                  value={labels.targetRoleLabel}
                  onChange={(e) => updateLabel('targetRoleLabel', e.target.value)}
                  placeholder="Field label (leave blank to hide)"
                  title="Click to edit this label as shown on your CV"
                  className="flex-1 text-xs font-bold text-slate-700 bg-white/80 hover:bg-white focus:bg-white px-2 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
              </div>
              <span className="text-[10px] text-slate-400 shrink-0">Editable label</span>
            </div>
            <input
              id="field-targetRole"
              data-field-key="targetRole"
              type="text"
              value={personal.targetRole !== undefined ? personal.targetRole : personal.jobTitle || ''}
              onChange={(e) => updatePersonal('targetRole', e.target.value)}
              placeholder="e.g. Senior Full-Stack Engineer / 技术负责人"
              className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-blue-500"
            />
          </div>
        </div>

        {/* Contact & China HR Metadata */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
          <div className="text-xs font-bold text-slate-800">📞 Contact &amp; HR Details</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <Phone className="w-3 h-3 text-emerald-600" />
                <span>Phone (with Country Code)</span>
              </label>
              <input
                id="field-mobile"
                data-field-key="mobile"
                type="text"
                value={personal.mobile || ''}
                onChange={(e) => updatePersonal('mobile', e.target.value)}
                placeholder="e.g. +86 138-0013-8000"
                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <Mail className="w-3 h-3 text-rose-500" />
                <span>Email Address</span>
              </label>
              <input
                id="field-email"
                data-field-key="email"
                type="email"
                value={personal.email || ''}
                onChange={(e) => updatePersonal('email', e.target.value)}
                placeholder="e.g. linwei.dev@email.com"
                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-blue-500"
              />
            </div>

            <div>
              <div className="flex items-center gap-1 mb-1">
                <MessageCircle className="w-3 h-3 text-emerald-600 shrink-0" />
                <input
                  type="text"
                  value={labels.wechatLabel}
                  onChange={(e) => updateLabel('wechatLabel', e.target.value)}
                  placeholder="WeChat label"
                  title="Edit WeChat label shown on CV"
                  className="flex-1 text-[11px] font-bold text-slate-700 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
              </div>
              <input
                id="field-wechatId"
                data-field-key="wechatId"
                type="text"
                value={personal.wechatId || ''}
                onChange={(e) => updatePersonal('wechatId', e.target.value)}
                placeholder="e.g. linwei_tech88"
                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-blue-500"
              />
            </div>

            <div>
              <div className="flex items-center gap-1 mb-1">
                <Globe className="w-3 h-3 text-indigo-600 shrink-0" />
                <input
                  type="text"
                  value={labels.nationalityLabel}
                  onChange={(e) => updateLabel('nationalityLabel', e.target.value)}
                  placeholder="Nationality label"
                  title="Edit Nationality label shown on CV"
                  className="flex-1 text-[11px] font-bold text-slate-700 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
              </div>
              <input
                id="field-nationality"
                data-field-key="nationality"
                type="text"
                value={personal.nationality || ''}
                onChange={(e) => updatePersonal('nationality', e.target.value)}
                placeholder="e.g. Chinese / Bangladeshi"
                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-blue-500"
              />
            </div>

            <div>
              <div className="flex items-center gap-1 mb-1">
                <LinkedinIcon className="w-3 h-3 text-blue-600 shrink-0" />
                <input
                  type="text"
                  value={labels.linkedinLabel}
                  onChange={(e) => updateLabel('linkedinLabel', e.target.value)}
                  placeholder="LinkedIn (optional label)"
                  title="Edit LinkedIn label shown on CV (leave blank for icon + link only)"
                  className="flex-1 text-[11px] font-bold text-slate-700 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
              </div>
              <input
                id="field-linkedin"
                data-field-key="linkedin"
                type="text"
                value={personal.linkedin || ''}
                onChange={(e) => updatePersonal('linkedin', e.target.value)}
                placeholder="e.g. linkedin.com/in/yourprofile"
                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-blue-500"
              />
            </div>

            <div>
              <div className="flex items-center gap-1 mb-1">
                <GithubIcon className="w-3 h-3 text-slate-800 shrink-0" />
                <input
                  type="text"
                  value={labels.githubLabel}
                  onChange={(e) => updateLabel('githubLabel', e.target.value)}
                  placeholder="GitHub (optional label)"
                  title="Edit GitHub label shown on CV (leave blank for icon + link only)"
                  className="flex-1 text-[11px] font-bold text-slate-700 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
              </div>
              <input
                id="field-github"
                data-field-key="github"
                type="text"
                value={personal.github || ''}
                onChange={(e) => updatePersonal('github', e.target.value)}
                placeholder="e.g. github.com/yourusername"
                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-amber-500" />
                <span>Current Location (现居地)</span>
              </label>
              <input
                id="field-address"
                data-field-key="address"
                type="text"
                value={personal.address || ''}
                onChange={(e) => updatePersonal('address', e.target.value)}
                placeholder="e.g. Shanghai, China"
                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <input
                  type="text"
                  value={labels.dobLabel}
                  onChange={(e) => updateLabel('dobLabel', e.target.value)}
                  placeholder="DOB label"
                  title="Edit DOB label shown on CV"
                  className="w-full text-[11px] font-bold text-slate-700 mb-1 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
                <input
                  id="field-dateOfBirth"
                  data-field-key="dateOfBirth"
                  type="text"
                  value={personal.dateOfBirth || ''}
                  onChange={(e) => updatePersonal('dateOfBirth', e.target.value)}
                  placeholder="1998.04"
                  className="w-full text-xs px-2 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Gender (Optional)</label>
                <input
                  id="field-gender"
                  data-field-key="gender"
                  type="text"
                  value={personal.gender || ''}
                  onChange={(e) => updatePersonal('gender', e.target.value)}
                  placeholder="Male / Female"
                  className="w-full text-xs px-2 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Standard 35mm x 45mm Headshot Photo Upload (Wired to existing design.photo state) */}
        <div
          id="field-photo"
          data-field-key="photo"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingPhoto(true);
          }}
          onDragLeave={() => setIsDraggingPhoto(false)}
          onDrop={handlePhotoDrop}
          className={`bg-slate-50 p-3.5 rounded-xl border transition-all space-y-3 ${
            isDraggingPhoto ? 'border-purple-500 bg-purple-50/50 ring-2 ring-purple-200' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Image className="w-4 h-4 text-purple-600" />
              <span>Headshot Photo (35×45mm Top-Right)</span>
            </span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={!!photo.show}
                onChange={(e) => updatePhoto('show', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
              <span className="ml-2 text-xs font-medium text-slate-600">
                {photo.show ? 'Shown' : 'Hidden'}
              </span>
            </label>
          </div>

          <div className="flex items-center gap-3 pt-1 border-t border-slate-200">
            <div
              onClick={() => fileInputRef.current?.click()}
              title="Click to upload 35x45mm headshot"
              className="w-14 h-[72px] rounded border border-slate-300 hover:border-purple-400 overflow-hidden bg-slate-200 shrink-0 flex items-center justify-center cursor-pointer"
            >
              {photo.url ? (
                <img
                  src={photo.url}
                  alt="Headshot Preview"
                  className={`w-full h-full object-cover ${!photo.show ? 'opacity-50 grayscale' : ''}`}
                />
              ) : (
                <span className="text-[10px] text-slate-500 text-center px-1">35×45mm</span>
              )}
            </div>

            <div className="flex-1 space-y-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handlePhotoUpload}
                accept="image/jpeg,image/png,image/webp,image/*"
                className="hidden"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 text-xs bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition shadow-2xs"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{photo.url ? 'Change Photo' : 'Upload Headshot'}</span>
                </button>
                {photo.url && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoError('');
                      setCvData((prev) => ({
                        ...prev,
                        design: {
                          ...prev.design,
                          photo: { ...prev.design?.photo, url: '', show: false }
                        }
                      }));
                    }}
                    className="flex items-center gap-1 text-xs text-rose-600 hover:bg-rose-50 px-2 py-1.5 rounded-lg border border-rose-200 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              {isBase64Photo ? (
                <div className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
                  ✅ Device photo uploaded &amp; optimized
                </div>
              ) : (
                <input
                  type="url"
                  value={photo.url || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPhotoError('');
                    setCvData((prev) => ({
                      ...prev,
                      design: {
                        ...prev.design,
                        photo: {
                          ...prev.design?.photo,
                          url: val,
                          show: val.trim() ? true : prev.design?.photo?.show
                        }
                      }
                    }));
                  }}
                  placeholder="Or paste a direct image URL (https://...)"
                  className="w-full text-[11px] px-2.5 py-1.5 rounded-md border border-slate-300 bg-white focus:outline-purple-500"
                />
              )}

              {photoError && <p className="text-[11px] text-rose-600 font-medium">{photoError}</p>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // MODE 2: CHINESE CV SECTIONS & OPTIONAL VISIBILITY TOGGLES
  // ============================================================
  const {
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
    chineseReferences
  } = resolved;

  const toggleAccordion = (id) => {
    setActiveOpenId(activeOpenId === id ? '' : id);
  };

  // Core Competencies handlers
  const updateCompetency = (idx, field, val) => {
    const next = coreCompetencies.map((c, i) => (i === idx ? { ...c, [field]: val } : c));
    updateChineseRoot('coreCompetencies', next);
  };
  const addCompetency = () => {
    updateChineseRoot('coreCompetencies', [
      ...coreCompetencies,
      { id: nextCnId('cc'), category: 'New Category', skills: '' }
    ]);
  };
  const removeCompetency = (idx) => {
    updateChineseRoot(
      'coreCompetencies',
      coreCompetencies.filter((_, i) => i !== idx)
    );
  };

  // Work Experience handlers
  const updateWork = (idx, field, val) => {
    const next = chineseWorkExperience.map((w, i) => (i === idx ? { ...w, [field]: val } : w));
    updateChineseRoot('chineseWorkExperience', next);
  };
  const updateWorkBullet = (wIdx, bIdx, val) => {
    const next = chineseWorkExperience.map((w, i) => {
      if (i !== wIdx) return w;
      const bullets = [...(w.bullets || [])];
      bullets[bIdx] = val;
      return { ...w, bullets };
    });
    updateChineseRoot('chineseWorkExperience', next);
  };
  const addWorkBullet = (wIdx) => {
    const next = chineseWorkExperience.map((w, i) =>
      i === wIdx ? { ...w, bullets: [...(w.bullets || []), ''] } : w
    );
    updateChineseRoot('chineseWorkExperience', next);
  };
  const removeWorkBullet = (wIdx, bIdx) => {
    const next = chineseWorkExperience.map((w, i) =>
      i === wIdx ? { ...w, bullets: (w.bullets || []).filter((_, bi) => bi !== bIdx) } : w
    );
    updateChineseRoot('chineseWorkExperience', next);
  };
  const addWork = () => {
    updateChineseRoot('chineseWorkExperience', [
      ...chineseWorkExperience,
      {
        id: nextCnId('cn_work'),
        company: '',
        role: '',
        location: '',
        period: '2023.01 – Present',
        bullets: ['']
      }
    ]);
  };
  const removeWork = (idx) => {
    updateChineseRoot(
      'chineseWorkExperience',
      chineseWorkExperience.filter((_, i) => i !== idx)
    );
  };

  // Project Experience handlers
  const updateProject = (idx, field, val) => {
    const next = projects.map((p, i) => (i === idx ? { ...p, [field]: val } : p));
    updateChineseRoot('projects', next);
  };
  const updateProjectOutcome = (pIdx, oIdx, val) => {
    const next = projects.map((p, i) => {
      if (i !== pIdx) return p;
      const outcomes = [...(p.outcomes || [])];
      outcomes[oIdx] = val;
      return { ...p, outcomes };
    });
    updateChineseRoot('projects', next);
  };
  const addProjectOutcome = (pIdx) => {
    const next = projects.map((p, i) =>
      i === pIdx ? { ...p, outcomes: [...(p.outcomes || []), ''] } : p
    );
    updateChineseRoot('projects', next);
  };
  const removeProjectOutcome = (pIdx, oIdx) => {
    const next = projects.map((p, i) =>
      i === pIdx ? { ...p, outcomes: (p.outcomes || []).filter((_, oi) => oi !== oIdx) } : p
    );
    updateChineseRoot('projects', next);
  };
  const addProject = () => {
    updateChineseRoot('projects', [
      ...projects,
      {
        id: nextCnId('cn_proj'),
        name: '',
        role: '',
        timeline: '2024.01 – 2024.06',
        outcomes: ['']
      }
    ]);
  };
  const removeProject = (idx) => {
    updateChineseRoot(
      'projects',
      projects.filter((_, i) => i !== idx)
    );
  };

  // Education handlers
  const updateEducation = (idx, field, val) => {
    const next = chineseEducation.map((e, i) => (i === idx ? { ...e, [field]: val } : e));
    updateChineseRoot('chineseEducation', next);
  };
  const addEducation = () => {
    updateChineseRoot('chineseEducation', [
      ...chineseEducation,
      {
        id: nextCnId('cn_edu'),
        university: '',
        degreeMajor: '',
        timeline: '2018.09 – 2022.06',
        gpaHonors: ''
      }
    ]);
  };
  const removeEducation = (idx) => {
    updateChineseRoot(
      'chineseEducation',
      chineseEducation.filter((_, i) => i !== idx)
    );
  };

  // Extracurricular & Leadership Activities handlers
  const updateActivity = (idx, field, val) => {
    const next = chineseExtracurricular.map((a, i) => (i === idx ? { ...a, [field]: val } : a));
    updateChineseRoot('chineseExtracurricular', next);
  };
  const updateActivityBullet = (aIdx, bIdx, val) => {
    const next = chineseExtracurricular.map((a, i) => {
      if (i !== aIdx) return a;
      const bullets = [...(a.bullets || [])];
      bullets[bIdx] = val;
      return { ...a, bullets };
    });
    updateChineseRoot('chineseExtracurricular', next);
  };
  const addActivityBullet = (aIdx) => {
    const next = chineseExtracurricular.map((a, i) =>
      i === aIdx ? { ...a, bullets: [...(a.bullets || []), ''] } : a
    );
    updateChineseRoot('chineseExtracurricular', next);
  };
  const removeActivityBullet = (aIdx, bIdx) => {
    const next = chineseExtracurricular.map((a, i) =>
      i === aIdx ? { ...a, bullets: (a.bullets || []).filter((_, bi) => bi !== bIdx) } : a
    );
    updateChineseRoot('chineseExtracurricular', next);
  };
  const addActivity = () => {
    setCvData((prev) => ({
      ...prev,
      showExtracurricular: true,
      chineseExtracurricular: [
        ...chineseExtracurricular,
        {
          id: nextCnId('cn_act'),
          organization: '',
          role: '',
          period: '2020.09 – 2022.06',
          bullets: ['']
        }
      ]
    }));
  };
  const removeActivity = (idx) => {
    updateChineseRoot(
      'chineseExtracurricular',
      chineseExtracurricular.filter((_, i) => i !== idx)
    );
  };

  // Languages handlers
  const updateLanguage = (idx, field, val) => {
    const next = chineseLanguages.map((l, i) => (i === idx ? { ...l, [field]: val } : l));
    updateChineseRoot('chineseLanguages', next);
  };
  const addLanguage = () => {
    updateChineseRoot('chineseLanguages', [
      ...chineseLanguages,
      { id: nextCnId('cn_lang'), label: '', proficiency: '' }
    ]);
  };
  const removeLanguage = (idx) => {
    updateChineseRoot(
      'chineseLanguages',
      chineseLanguages.filter((_, i) => i !== idx)
    );
  };

  // References handlers
  const updateReference = (idx, field, val) => {
    const next = chineseReferences.map((r, i) => (i === idx ? { ...r, [field]: val } : r));
    updateChineseRoot('chineseReferences', next);
  };
  const addReference = () => {
    setCvData((prev) => ({
      ...prev,
      showReferences: true,
      chineseReferences: [
        ...chineseReferences,
        {
          id: nextCnId('cn_ref'),
          name: '',
          title: '',
          organization: '',
          contact: '',
          email: ''
        }
      ]
    }));
  };
  const removeReference = (idx) => {
    updateChineseRoot(
      'chineseReferences',
      chineseReferences.filter((_, i) => i !== idx)
    );
  };

  return (
    <div className="space-y-3">
      {/* Optional Section Toggles Banner */}
      <div className="bg-red-50/70 border border-red-200 rounded-xl p-3 space-y-2">
        <div className="text-xs font-bold text-red-900 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-red-600" />
          <span>Optional Chinese CV Sections</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {/* Toggle 1: Professional Summary */}
          <label className="flex items-center justify-between bg-white px-2.5 py-2 rounded-lg border border-red-200/80 cursor-pointer">
            <span className="text-xs font-semibold text-slate-700">
              个人优势 / Summary
            </span>
            <span className="relative inline-flex items-center">
              <input
                type="checkbox"
                checked={showSummary}
                onChange={(e) => updateChineseRoot('showSummary', e.target.checked)}
                className="sr-only peer"
              />
              <span className="w-8 h-4.5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-red-600"></span>
            </span>
          </label>

          {/* Toggle 2: Core Competencies */}
          <label className="flex items-center justify-between bg-white px-2.5 py-2 rounded-lg border border-red-200/80 cursor-pointer">
            <span className="text-xs font-semibold text-slate-700">
              核心竞争力 / Competencies
            </span>
            <span className="relative inline-flex items-center">
              <input
                type="checkbox"
                checked={showCompetencies}
                onChange={(e) => updateChineseRoot('showCompetencies', e.target.checked)}
                className="sr-only peer"
              />
              <span className="w-8 h-4.5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-red-600"></span>
            </span>
          </label>

          {/* Toggle 3: Extracurricular & Leadership Activities */}
          <label className="flex items-center justify-between bg-white px-2.5 py-2 rounded-lg border border-red-200/80 cursor-pointer">
            <span className="text-xs font-semibold text-slate-700">
              校园与社会实践 / Activities
            </span>
            <span className="relative inline-flex items-center">
              <input
                type="checkbox"
                checked={showExtracurricular}
                onChange={(e) => updateChineseRoot('showExtracurricular', e.target.checked)}
                className="sr-only peer"
              />
              <span className="w-8 h-4.5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-red-600"></span>
            </span>
          </label>

          {/* Toggle 4: References */}
          <label className="flex items-center justify-between bg-white px-2.5 py-2 rounded-lg border border-red-200/80 cursor-pointer">
            <span className="text-xs font-semibold text-slate-700">
              推荐人 / References
            </span>
            <span className="relative inline-flex items-center">
              <input
                type="checkbox"
                checked={showReferences}
                onChange={(e) => updateChineseRoot('showReferences', e.target.checked)}
                className="sr-only peer"
              />
              <span className="w-8 h-4.5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-red-600"></span>
            </span>
          </label>
        </div>
      </div>

      {/* 1. Professional Summary (个人优势) */}
      <div
        id="editor-section-cn_summary"
        data-editor-section-id="cn_summary"
        className={`rounded-xl border transition-all ${
          activeOpenId === 'cn_summary' ? 'border-blue-400 bg-white ring-2 ring-blue-100' : 'border-slate-200 bg-slate-50/80'
        } ${!showSummary ? 'opacity-55' : ''}`}
      >
        <div
          onClick={() => toggleAccordion('cn_summary')}
          className="w-full p-3 flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <span className="text-xs font-bold text-slate-800">1.</span>
                <input
                  type="text"
                  value={labels.summaryZh}
                  onChange={(e) => updateLabel('summaryZh', e.target.value)}
                  placeholder="个人优势"
                  title="Click to edit primary heading"
                  className="w-24 sm:w-28 text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
                <span className="text-xs text-slate-400">/</span>
                <input
                  type="text"
                  value={labels.summaryEn}
                  onChange={(e) => updateLabel('summaryEn', e.target.value)}
                  placeholder="Professional Summary"
                  title="Click to edit secondary heading"
                  className="flex-1 min-w-[90px] text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {showSummary ? 'Visible on CV' : 'Hidden via toggle'} • Click title above to rename
              </div>
            </div>
          </div>
          <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${activeOpenId === 'cn_summary' ? 'rotate-90' : ''}`} />
        </div>

        {activeOpenId === 'cn_summary' && (
          <div className="p-3 border-t border-slate-100 space-y-2">
            <p className="text-[11px] text-slate-500">
              Write a concise 3–4 line summary, or start each line with <code>-</code> for bulleted highlights.
            </p>
            <textarea
              rows={4}
              value={chineseSummary}
              onChange={(e) => updateChineseRoot('chineseSummary', e.target.value)}
              placeholder="Concise value proposition..."
              className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-blue-500 leading-relaxed"
            />
          </div>
        )}
      </div>

      {/* 2. Core Competencies (核心竞争力) */}
      <div
        id="editor-section-cn_competencies"
        data-editor-section-id="cn_competencies"
        className={`rounded-xl border transition-all ${
          activeOpenId === 'cn_competencies' ? 'border-blue-400 bg-white ring-2 ring-blue-100' : 'border-slate-200 bg-slate-50/80'
        } ${!showCompetencies ? 'opacity-55' : ''}`}
      >
        <div
          onClick={() => toggleAccordion('cn_competencies')}
          className="w-full p-3 flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Layers className="w-4 h-4 text-indigo-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <span className="text-xs font-bold text-slate-800">2.</span>
                <input
                  type="text"
                  value={labels.competenciesZh}
                  onChange={(e) => updateLabel('competenciesZh', e.target.value)}
                  placeholder="核心竞争力"
                  title="Click to edit primary heading"
                  className="w-24 sm:w-28 text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
                <span className="text-xs text-slate-400">/</span>
                <input
                  type="text"
                  value={labels.competenciesEn}
                  onChange={(e) => updateLabel('competenciesEn', e.target.value)}
                  placeholder="Core Competencies"
                  title="Click to edit secondary heading"
                  className="flex-1 min-w-[90px] text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {showCompetencies ? `${coreCompetencies.length} groups • Visible` : 'Hidden via toggle'} • Click title above to rename
              </div>
            </div>
          </div>
          <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${activeOpenId === 'cn_competencies' ? 'rotate-90' : ''}`} />
        </div>

        {activeOpenId === 'cn_competencies' && (
          <div className="p-3 border-t border-slate-100 space-y-2.5">
            {coreCompetencies.map((comp, idx) => (
              <div key={comp.id || idx} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={comp.category || ''}
                    onChange={(e) => updateCompetency(idx, 'category', e.target.value)}
                    placeholder="Category (e.g. Frontend & Architecture)"
                    className="flex-1 text-xs font-bold px-2.5 py-1 rounded border border-slate-300 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => removeCompetency(idx)}
                    className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                    title="Remove category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={comp.skills || ''}
                  onChange={(e) => updateCompetency(idx, 'skills', e.target.value)}
                  placeholder="Comma-separated skills (e.g. React, TypeScript, Next.js)"
                  className="w-full text-xs px-2.5 py-1 rounded border border-slate-300 bg-white"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={addCompetency}
              className="w-full py-1.5 border border-dashed border-slate-300 hover:border-indigo-500 text-slate-600 hover:text-indigo-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Competency Group</span>
            </button>
          </div>
        )}
      </div>

      {/* 3. Work Experience (工作经历) */}
      <div
        id="editor-section-cn_work"
        data-editor-section-id="cn_work"
        className={`rounded-xl border transition-all ${
          activeOpenId === 'cn_work' ? 'border-blue-400 bg-white ring-2 ring-blue-100' : 'border-slate-200 bg-slate-50/80'
        }`}
      >
        <div
          onClick={() => toggleAccordion('cn_work')}
          className="w-full p-3 flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Briefcase className="w-4 h-4 text-emerald-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <span className="text-xs font-bold text-slate-800">3.</span>
                <input
                  type="text"
                  value={labels.workZh}
                  onChange={(e) => updateLabel('workZh', e.target.value)}
                  placeholder="工作经历"
                  title="Click to edit primary heading"
                  className="w-24 sm:w-28 text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
                <span className="text-xs text-slate-400">/</span>
                <input
                  type="text"
                  value={labels.workEn}
                  onChange={(e) => updateLabel('workEn', e.target.value)}
                  placeholder="Work Experience"
                  title="Click to edit secondary heading"
                  className="flex-1 min-w-[90px] text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">{chineseWorkExperience.length} entries • Click title above to rename</div>
            </div>
          </div>
          <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${activeOpenId === 'cn_work' ? 'rotate-90' : ''}`} />
        </div>

        {activeOpenId === 'cn_work' && (
          <div className="p-3 border-t border-slate-100 space-y-3">
            {chineseWorkExperience.map((work, idx) => (
              <div key={work.id || idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Role #{idx + 1}: {work.company || 'Company Name'}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeWork(idx)}
                    className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <input
                    type="text"
                    value={work.company || ''}
                    onChange={(e) => updateWork(idx, 'company', e.target.value)}
                    placeholder="Company Name"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white font-semibold"
                  />
                  <input
                    type="text"
                    value={work.role || ''}
                    onChange={(e) => updateWork(idx, 'role', e.target.value)}
                    placeholder="Role Title"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={work.location || ''}
                    onChange={(e) => updateWork(idx, 'location', e.target.value)}
                    placeholder="Location (e.g. Shanghai, China)"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={work.period || ''}
                    onChange={(e) => updateWork(idx, 'period', e.target.value)}
                    placeholder="YYYY.MM – YYYY.MM"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                  />
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                    <span>Achievement Bullets</span>
                    <button
                      type="button"
                      onClick={() => addWorkBullet(idx)}
                      className="text-blue-600 hover:text-blue-800 font-bold cursor-pointer"
                    >
                      + Add Bullet
                    </button>
                  </div>
                  {(work.bullets || []).map((b, bIdx) => (
                    <div key={bIdx} className="flex items-center gap-1.5">
                      <span className="text-slate-400">•</span>
                      <input
                        type="text"
                        value={b}
                        onChange={(e) => updateWorkBullet(idx, bIdx, e.target.value)}
                        placeholder="Quantified achievement..."
                        className="flex-1 text-xs px-2 py-1 rounded border border-slate-300 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => removeWorkBullet(idx, bIdx)}
                        className="text-slate-400 hover:text-rose-500 p-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addWork}
              className="w-full py-2 border border-dashed border-slate-300 hover:border-emerald-500 text-slate-600 hover:text-emerald-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Work Experience</span>
            </button>
          </div>
        )}
      </div>

      {/* 4. Project Experience (项目经历) */}
      <div
        id="editor-section-cn_projects"
        data-editor-section-id="cn_projects"
        className={`rounded-xl border transition-all ${
          activeOpenId === 'cn_projects' ? 'border-blue-400 bg-white ring-2 ring-blue-100' : 'border-slate-200 bg-slate-50/80'
        }`}
      >
        <div
          onClick={() => toggleAccordion('cn_projects')}
          className="w-full p-3 flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <FolderGit2 className="w-4 h-4 text-purple-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <span className="text-xs font-bold text-slate-800">4.</span>
                <input
                  type="text"
                  value={labels.projectsZh}
                  onChange={(e) => updateLabel('projectsZh', e.target.value)}
                  placeholder="项目经历"
                  title="Click to edit primary heading"
                  className="w-24 sm:w-28 text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
                <span className="text-xs text-slate-400">/</span>
                <input
                  type="text"
                  value={labels.projectsEn}
                  onChange={(e) => updateLabel('projectsEn', e.target.value)}
                  placeholder="Project Experience"
                  title="Click to edit secondary heading"
                  className="flex-1 min-w-[90px] text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">{projects.length} projects • Click title above to rename</div>
            </div>
          </div>
          <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${activeOpenId === 'cn_projects' ? 'rotate-90' : ''}`} />
        </div>

        {activeOpenId === 'cn_projects' && (
          <div className="p-3 border-t border-slate-100 space-y-3">
            {projects.map((proj, idx) => (
              <div key={proj.id || idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Project #{idx + 1}: {proj.name || 'Project Name'}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeProject(idx)}
                    className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <input
                    type="text"
                    value={proj.name || ''}
                    onChange={(e) => updateProject(idx, 'name', e.target.value)}
                    placeholder="Project Name"
                    className="sm:col-span-3 w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white font-semibold"
                  />
                  <input
                    type="text"
                    value={proj.role || ''}
                    onChange={(e) => updateProject(idx, 'role', e.target.value)}
                    placeholder="Role (e.g. Tech Lead)"
                    className="sm:col-span-2 w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={proj.timeline || ''}
                    onChange={(e) => updateProject(idx, 'timeline', e.target.value)}
                    placeholder="YYYY.MM – YYYY.MM"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                  />
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                    <span>Measurable Outcomes</span>
                    <button
                      type="button"
                      onClick={() => addProjectOutcome(idx)}
                      className="text-purple-600 hover:text-purple-800 font-bold cursor-pointer"
                    >
                      + Add Outcome
                    </button>
                  </div>
                  {(proj.outcomes || []).map((o, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-1.5">
                      <span className="text-slate-400">•</span>
                      <input
                        type="text"
                        value={o}
                        onChange={(e) => updateProjectOutcome(idx, oIdx, e.target.value)}
                        placeholder="Measurable impact or outcome..."
                        className="flex-1 text-xs px-2 py-1 rounded border border-slate-300 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => removeProjectOutcome(idx, oIdx)}
                        className="text-slate-400 hover:text-rose-500 p-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addProject}
              className="w-full py-2 border border-dashed border-slate-300 hover:border-purple-500 text-slate-600 hover:text-purple-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Project Experience</span>
            </button>
          </div>
        )}
      </div>

      {/* 5. Education (教育经历) */}
      <div
        id="editor-section-cn_education"
        data-editor-section-id="cn_education"
        className={`rounded-xl border transition-all ${
          activeOpenId === 'cn_education' ? 'border-blue-400 bg-white ring-2 ring-blue-100' : 'border-slate-200 bg-slate-50/80'
        }`}
      >
        <div
          onClick={() => toggleAccordion('cn_education')}
          className="w-full p-3 flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <GraduationCap className="w-4 h-4 text-amber-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <span className="text-xs font-bold text-slate-800">5.</span>
                <input
                  type="text"
                  value={labels.educationZh}
                  onChange={(e) => updateLabel('educationZh', e.target.value)}
                  placeholder="教育经历"
                  title="Click to edit primary heading"
                  className="w-24 sm:w-28 text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
                <span className="text-xs text-slate-400">/</span>
                <input
                  type="text"
                  value={labels.educationEn}
                  onChange={(e) => updateLabel('educationEn', e.target.value)}
                  placeholder="Education"
                  title="Click to edit secondary heading"
                  className="flex-1 min-w-[90px] text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">{chineseEducation.length} entries • Click title above to rename</div>
            </div>
          </div>
          <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${activeOpenId === 'cn_education' ? 'rotate-90' : ''}`} />
        </div>

        {activeOpenId === 'cn_education' && (
          <div className="p-3 border-t border-slate-100 space-y-2.5">
            {chineseEducation.map((edu, idx) => (
              <div key={edu.id || idx} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">Education #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeEducation(idx)}
                    className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={edu.university || ''}
                  onChange={(e) => updateEducation(idx, 'university', e.target.value)}
                  placeholder="University Name (e.g. Zhejiang University)"
                  className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white font-semibold"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={edu.degreeMajor || ''}
                    onChange={(e) => updateEducation(idx, 'degreeMajor', e.target.value)}
                    placeholder="Degree & Major"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={edu.timeline || ''}
                    onChange={(e) => updateEducation(idx, 'timeline', e.target.value)}
                    placeholder="YYYY.MM – YYYY.MM"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                  />
                </div>
                <input
                  type="text"
                  value={edu.gpaHonors || ''}
                  onChange={(e) => updateEducation(idx, 'gpaHonors', e.target.value)}
                  placeholder="Optional GPA / Honors (e.g. GPA: 3.82/4.0 • Scholarship)"
                  className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                />
              </div>
            ))}

            <button
              type="button"
              onClick={addEducation}
              className="w-full py-1.5 border border-dashed border-slate-300 hover:border-amber-500 text-slate-600 hover:text-amber-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Education</span>
            </button>
          </div>
        )}
      </div>

      {/* 6. Extracurricular & Leadership Activities (校园与社会实践) — Optional Section */}
      <div
        id="editor-section-cn_extracurricular"
        data-editor-section-id="cn_extracurricular"
        className={`rounded-xl border transition-all ${
          activeOpenId === 'cn_extracurricular' ? 'border-blue-400 bg-white ring-2 ring-blue-100' : 'border-slate-200 bg-slate-50/80'
        } ${!showExtracurricular ? 'opacity-65' : ''}`}
      >
        <div
          onClick={() => toggleAccordion('cn_extracurricular')}
          className="w-full p-3 flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Award className="w-4 h-4 text-orange-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <span className="text-xs font-bold text-slate-800">6.</span>
                <input
                  type="text"
                  value={labels.extracurricularZh}
                  onChange={(e) => updateLabel('extracurricularZh', e.target.value)}
                  placeholder="校园与社会实践"
                  title="Click to edit primary heading"
                  className="w-24 sm:w-28 text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
                <span className="text-xs text-slate-400">/</span>
                <input
                  type="text"
                  value={labels.extracurricularEn}
                  onChange={(e) => updateLabel('extracurricularEn', e.target.value)}
                  placeholder="Extracurricular & Leadership Activities"
                  title="Click to edit secondary heading"
                  className="flex-1 min-w-[90px] text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {showExtracurricular ? `${chineseExtracurricular.length} activity(ies) • Visible` : 'Hidden (toggle ON above)'} • Click title above to rename
              </div>
            </div>
          </div>
          <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${activeOpenId === 'cn_extracurricular' ? 'rotate-90' : ''}`} />
        </div>

        {activeOpenId === 'cn_extracurricular' && (
          <div className="p-3 border-t border-slate-100 space-y-3 text-xs">

            {chineseExtracurricular.map((act, idx) => (
              <div key={act.id || idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">
                    Activity #{idx + 1}: {act.organization || 'Organization / Club'}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeActivity(idx)}
                    className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                    title="Remove activity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={act.organization || ''}
                    onChange={(e) => updateActivity(idx, 'organization', e.target.value)}
                    placeholder="Club / Organization / Event"
                    className="sm:col-span-3 w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white font-semibold"
                  />
                  <input
                    type="text"
                    value={act.role || ''}
                    onChange={(e) => updateActivity(idx, 'role', e.target.value)}
                    placeholder="Leadership Role (e.g. Vice President)"
                    className="sm:col-span-2 w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={act.period || ''}
                    onChange={(e) => updateActivity(idx, 'period', e.target.value)}
                    placeholder="YYYY.MM – YYYY.MM"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                  />
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                    <span>Key Contributions &amp; Impact</span>
                    <button
                      type="button"
                      onClick={() => addActivityBullet(idx)}
                      className="text-orange-600 hover:text-orange-800 font-bold cursor-pointer"
                    >
                      + Add Bullet
                    </button>
                  </div>
                  {(act.bullets || []).map((b, bIdx) => (
                    <div key={bIdx} className="flex items-center gap-1.5">
                      <span className="text-slate-400">•</span>
                      <input
                        type="text"
                        value={b}
                        onChange={(e) => updateActivityBullet(idx, bIdx, e.target.value)}
                        placeholder="Describe your leadership impact..."
                        className="flex-1 text-xs px-2 py-1 rounded border border-slate-300 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => removeActivityBullet(idx, bIdx)}
                        className="text-slate-400 hover:text-rose-500 p-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addActivity}
              className="w-full py-2 border border-dashed border-slate-300 hover:border-orange-500 text-slate-600 hover:text-orange-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Activity / Leadership Role</span>
            </button>
          </div>
        )}
      </div>

      {/* 7. Languages (语言能力) */}
      <div
        id="editor-section-cn_skills"
        data-editor-section-id="cn_skills"
        className={`rounded-xl border transition-all ${
          activeOpenId === 'cn_skills' ? 'border-blue-400 bg-white ring-2 ring-blue-100' : 'border-slate-200 bg-slate-50/80'
        }`}
      >
        <div
          onClick={() => toggleAccordion('cn_skills')}
          className="w-full p-3 flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Globe className="w-4 h-4 text-sky-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <div
                className="flex flex-wrap items-center gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="text-xs font-bold text-slate-800">7.</span>
                <input
                  type="text"
                  value={labels.skillsZh}
                  onChange={(e) => updateLabel('skillsZh', e.target.value)}
                  placeholder="语言能力"
                  title="Click to edit primary heading"
                  className="w-24 sm:w-28 text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
                <span className="text-xs text-slate-400">/</span>
                <input
                  type="text"
                  value={labels.skillsEn}
                  onChange={(e) => updateLabel('skillsEn', e.target.value)}
                  placeholder="Languages"
                  title="Click to edit secondary heading"
                  className="flex-1 min-w-[90px] text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">{chineseLanguages.length} language(s) • Click title above to rename</div>
            </div>
          </div>
          <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${activeOpenId === 'cn_skills' ? 'rotate-90' : ''}`} />
        </div>

        {activeOpenId === 'cn_skills' && (
          <div className="p-3 border-t border-slate-100 space-y-2.5 text-xs">
            {chineseLanguages.map((lang, idx) => (
              <div key={lang.id || idx} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={lang.label || ''}
                    onChange={(e) => updateLanguage(idx, 'label', e.target.value)}
                    placeholder="Language (e.g. 英语 / English)"
                    className="flex-1 text-xs font-bold px-2.5 py-1 rounded border border-slate-300 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => removeLanguage(idx)}
                    className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                    title="Remove language"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={lang.proficiency || ''}
                  onChange={(e) => updateLanguage(idx, 'proficiency', e.target.value)}
                  placeholder="Proficiency & details (e.g. Full Professional Proficiency C1/C2...)"
                  className="w-full text-xs px-2.5 py-1.5 rounded border border-slate-300 bg-white leading-snug"
                />
              </div>
            ))}

            <button
              type="button"
              onClick={addLanguage}
              className="w-full py-1.5 border border-dashed border-slate-300 hover:border-sky-500 text-slate-600 hover:text-sky-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Language</span>
            </button>
          </div>
        )}
      </div>

      {/* 8. References (推荐人) — Optional Section */}
      <div
        id="editor-section-cn_references"
        data-editor-section-id="cn_references"
        className={`rounded-xl border transition-all ${
          activeOpenId === 'cn_references' ? 'border-blue-400 bg-white ring-2 ring-blue-100' : 'border-slate-200 bg-slate-50/80'
        } ${!showReferences ? 'opacity-65' : ''}`}
      >
        <div
          onClick={() => toggleAccordion('cn_references')}
          className="w-full p-3 flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Users className="w-4 h-4 text-teal-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <span className="text-xs font-bold text-slate-800">8.</span>
                <input
                  type="text"
                  value={labels.referencesZh}
                  onChange={(e) => updateLabel('referencesZh', e.target.value)}
                  placeholder="推荐人"
                  title="Click to edit primary heading"
                  className="w-24 sm:w-28 text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
                <span className="text-xs text-slate-400">/</span>
                <input
                  type="text"
                  value={labels.referencesEn}
                  onChange={(e) => updateLabel('referencesEn', e.target.value)}
                  placeholder="References"
                  title="Click to edit secondary heading"
                  className="flex-1 min-w-[90px] text-xs font-bold text-slate-800 bg-white/80 hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-dashed border-slate-300 focus:border-blue-500 focus:outline-hidden"
                />
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {showReferences ? `${chineseReferences.length} referee(s) • Visible` : 'Hidden (toggle ON above)'} • Click title above to rename
              </div>
            </div>
          </div>
          <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${activeOpenId === 'cn_references' ? 'rotate-90' : ''}`} />
        </div>

        {activeOpenId === 'cn_references' && (
          <div className="p-3 border-t border-slate-100 space-y-2.5 text-xs">

            {chineseReferences.map((ref, idx) => (
              <div key={ref.id || idx} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">
                    Referee #{idx + 1}: {ref.name || 'Unnamed Referee'}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeReference(idx)}
                    className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                    title="Remove referee"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={ref.name || ''}
                    onChange={(e) => updateReference(idx, 'name', e.target.value)}
                    placeholder="Referee Name (e.g. Zhang Ming / 张明)"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white font-semibold"
                  />
                  <input
                    type="text"
                    value={ref.title || ''}
                    onChange={(e) => updateReference(idx, 'title', e.target.value)}
                    placeholder="Role / Designation (e.g. Engineering Director)"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={ref.organization || ''}
                    onChange={(e) => updateReference(idx, 'organization', e.target.value)}
                    placeholder="Company / University"
                    className="sm:col-span-2 w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={ref.contact || ''}
                    onChange={(e) => updateReference(idx, 'contact', e.target.value)}
                    placeholder="Phone / WeChat"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                  />
                  <input
                    type="email"
                    value={ref.email || ''}
                    onChange={(e) => updateReference(idx, 'email', e.target.value)}
                    placeholder="Email (Optional)"
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addReference}
              className="w-full py-1.5 border border-dashed border-slate-300 hover:border-teal-500 text-slate-600 hover:text-teal-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Reference</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
