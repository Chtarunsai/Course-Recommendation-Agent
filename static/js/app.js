/**
 * CoursePulse AI - Single Page Application Engine
 * Integrates REST API, E2EE Web Crypto, & Interactive UI Views
 */

// Global Application State
let appState = {
  activeTab: 'advisor',
  onboardingStep: 'name', // 'name' -> 'qualification' -> 'passoutYear' -> 'interest' -> 'complete'
  studentProfile: {
    name: '',
    qualification: '',
    passoutYear: '',
    interestedField: ''
  },
  userProfile: {
    name: 'Learner',
    targetRole: null,
    currentSkills: {
      'Python': 3,
      'JavaScript / TypeScript': 4,
      'HTML & Modern CSS': 5,
      'Machine Learning Algorithms': 1,
      'React / Next.js': 2,
      'SQL & Data Querying': 3
    },
    weeklyTimeHours: 10,
    budgetPreference: 'Any',
    learningStyle: 'Any',
    savedCourseIds: ['ai-01', 'web-01'],
    completedCourses: [
      {
        id: 'comp-1',
        title: 'Google UX Design Professional Certificate',
        provider: 'Coursera / Google',
        pricingType: 'Paid Subscription ($49/mo)',
        isFree: false,
        cost: 49.00,
        completionDate: 'May 2026',
        certificateId: 'COURSERA-UX-8921A',
        certificateUrl: 'https://coursera.org/verify/UX-8921A',
        skills: ['Figma', 'Prototyping', 'User Research', 'Wireframing']
      },
      {
        id: 'comp-2',
        title: 'Machine Learning Specialization',
        provider: 'DeepLearning.AI / Stanford',
        pricingType: 'Paid Subscription ($49/mo)',
        isFree: false,
        cost: 49.00,
        completionDate: 'April 2026',
        certificateId: 'STANFORD-ML-4412B',
        certificateUrl: 'https://coursera.org/verify/ML-4412B',
        skills: ['Python', 'Supervised Learning', 'Scikit-Learn', 'Neural Networks']
      },
      {
        id: 'comp-3',
        title: 'HTML & CSS Responsive Web Design',
        provider: 'freeCodeCamp',
        pricingType: 'Free Course',
        isFree: true,
        cost: 0.00,
        completionDate: 'January 2026',
        certificateId: 'FCC-HTML-0091X',
        certificateUrl: 'https://freecodecamp.org/certification/HTML-0091X',
        skills: ['HTML5', 'CSS Flexbox', 'Grid', 'Responsive Layouts']
      }
    ],
    roadmapProgress: {}
  },
  courses: [],
  careerRoles: [],
  samplePrompts: [],
  recommendations: [],
  roadmapPhases: [],
  chatMessages: [
    {
      id: 'msg-init-1',
      sender: 'agent',
      text: "Hello! Welcome to **CoursePulse AI**. I am your personal AI Course & Career Advisor.\n\nBefore we curate your personalized course recommendations, could you please tell me your **Name**?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ],
  comparedCourseIds: [],
  activeDetailsCourse: null,
  wizardStep: 1,
  wizardSelectedRole: null,
  wizardSkills: {},
  wizardBudget: 'Any',
  promptQuery: ''
};

// Initialize Application
document.addEventListener('DOMContentLoaded', async () => {
  // 1. Initialize E2EE Crypto Engine
  if (window.cryptoEngine) {
    await window.cryptoEngine.initialize('CoursePulsePassphrase2026!');
    console.log('🔐 Client-Side Web Crypto AES-256-GCM Initialized');
  }

  // 2. Fetch Initial Catalog & Data from Flask Backend
  await fetchInitialData();

  // 3. Perform First AI Recommendation Match
  await runRecommendations();

  // 4. Render Initial Views
  renderAllViews();
});

/**
 * Fetch Initial Course Data from Flask API
 */
async function fetchInitialData() {
  try {
    const res = await fetch('/api/courses');
    const data = await res.json();

    if (data.status === 'success') {
      appState.courses = data.courses;
      appState.careerRoles = data.careerRoles;
      appState.samplePrompts = data.samplePrompts;

      if (!appState.userProfile.targetRole && data.careerRoles.length > 0) {
        appState.userProfile.targetRole = data.careerRoles[0]; // Default: AI & ML Engineer
      }
    }
  } catch (e) {
    console.error('Failed to fetch initial course data', e);
  }
}

/**
 * Run Recommendation Scoring Engine via Flask Backend
 */
async function runRecommendations() {
  try {
    const payload = {
      targetRole: appState.userProfile.targetRole,
      userSkills: appState.userProfile.currentSkills,
      weeklyHours: appState.userProfile.weeklyTimeHours,
      budgetPreference: appState.userProfile.budgetPreference,
      learningStyle: appState.userProfile.learningStyle,
      promptQuery: appState.promptQuery
    };

    // Client-side E2EE encryption verification test
    if (window.cryptoEngine) {
      const encrypted = await window.cryptoEngine.encryptData(payload);
      fetch('/api/vault/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ encryptedPayload: encrypted })
      }).catch(() => {});
    }

    const res = await fetch('/api/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (data.status === 'success') {
      appState.recommendations = data.recommendations;
      appState.roadmapPhases = data.roadmap;
    }
  } catch (e) {
    console.error('Failed to calculate recommendations', e);
  }
}

function toggleAIChatDrawer() {
  const drawer = document.getElementById('ai-chat-drawer');
  if (drawer) {
    drawer.classList.toggle('hidden');
    lucide.createIcons();
    if (!drawer.classList.contains('hidden')) {
      const container = document.getElementById('chat-messages-container');
      if (container) container.scrollTop = container.scrollHeight;
    }
  }
}

function openAIChatDrawer() {
  const drawer = document.getElementById('ai-chat-drawer');
  if (drawer) {
    drawer.classList.remove('hidden');
    lucide.createIcons();
    const container = document.getElementById('chat-messages-container');
    if (container) container.scrollTop = container.scrollHeight;
  }
}

/**
 * Switch Active Tab Navigation
 */
function setActiveTab(tab) {
  appState.activeTab = tab;

  const tabs = ['advisor', 'catalog', 'gap-analysis', 'roadmap', 'dashboard'];
  tabs.forEach(t => {
    const view = document.getElementById(`view-${t}`);
    const btn = document.getElementById(`tab-btn-${t}`);

    if (view) {
      if (t === tab) {
        view.classList.remove('hidden');
        if (btn) {
          btn.className = 'flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-500/30';
        }
      } else {
        view.classList.add('hidden');
        if (btn) {
          btn.className = 'flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all text-slate-400 hover:text-slate-200 hover:bg-slate-800/50';
        }
      }
    }
  });

  lucide.createIcons();
}

/**
 * Render All Main Views
 */
function renderAllViews() {
  renderPlatformPills();
  renderQuickPrompts();
  renderCatalog();
  renderGapAnalysis();
  renderRoadmap();
  renderAdvisorChat();
  renderDashboard();
  updateBadgeCounter();
  lucide.createIcons();
}

/**
 * Render Platform Filter Pills
 */
function renderPlatformPills() {
  const container = document.getElementById('platform-pills');
  if (!container) return;

  const platforms = ['All', 'YouTube', 'Coursera', 'Google', 'DeepLearning.AI', 'Udemy', 'freeCodeCamp', 'AWS'];
  if (!appState.selectedPlatform) appState.selectedPlatform = 'All';

  container.innerHTML = platforms.map(p => {
    const isSelected = appState.selectedPlatform === p;
    return `
      <button
        onclick="selectPlatformFilter('${p}')"
        class="px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${isSelected ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50' : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'}"
      >
        ${p === 'YouTube' ? '▶ YouTube' : p}
      </button>
    `;
  }).join('');
}

function selectPlatformFilter(platform) {
  appState.selectedPlatform = platform;
  renderPlatformPills();
  renderCatalog();
}

/**
 * Render Text-Only Quick Prompts (No Icons)
 */
function renderQuickPrompts() {
  const container = document.getElementById('quick-prompts-container');
  if (!container) return;

  container.innerHTML = appState.samplePrompts.map(sample => `
    <button
      onclick="handleSelectSamplePrompt('${sample.query}', '${sample.roleId}')"
      class="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-cyan-950/60 text-slate-300 hover:text-cyan-300 border border-slate-800 hover:border-cyan-500/40 transition-all"
    >
      ${sample.title}
    </button>
  `).join('');
}

function handleSelectSamplePrompt(query, roleId) {
  appState.promptQuery = query;
  const heroInput = document.getElementById('hero-prompt-input');
  if (heroInput) heroInput.value = query;

  if (roleId) {
    const role = appState.careerRoles.find(r => r.id === roleId);
    if (role) appState.userProfile.targetRole = role;
  }

  runRecommendations().then(() => {
    openAIChatDrawer();
    sendChatPrompt(query);
    renderAllViews();
  });
}

function handlePromptSubmit(e) {
  e.preventDefault();
  const input = document.getElementById('hero-prompt-input');
  if (input && input.value.trim()) {
    const query = input.value.trim();
    appState.promptQuery = query;
    runRecommendations().then(() => {
      openAIChatDrawer();
      sendChatPrompt(query);
      renderAllViews();
    });
  }
}

/**
 * Render Explore Course Catalog View
 */
function renderCatalog() {
  const container = document.getElementById('courses-grid');
  if (!container) return;

  const searchQuery = (document.getElementById('catalog-search-input')?.value || '').toLowerCase();
  const pricingFilter = document.getElementById('pricing-filter')?.value || 'All';
  const sortFilter = document.getElementById('sort-filter')?.value || 'match';

  // Build match map
  const matchMap = {};
  appState.recommendations.forEach(r => {
    matchMap[r.course.id] = { score: r.matchScore, reasons: r.matchReasons };
  });

  // Filter courses
  let filtered = appState.courses.filter(course => {
    if (appState.selectedPlatform && appState.selectedPlatform !== 'All') {
      if (!course.provider.toLowerCase().includes(appState.selectedPlatform.toLowerCase())) return false;
    }

    if (searchQuery) {
      const inTitle = course.title.toLowerCase().includes(searchQuery);
      const inInstructor = course.instructor.toLowerCase().includes(searchQuery);
      const inProvider = course.provider.toLowerCase().includes(searchQuery);
      const inSkills = course.skillsCovered.some(s => s.toLowerCase().includes(searchQuery));
      if (!inTitle && !inInstructor && !inProvider && !inSkills) return false;
    }

    if (pricingFilter !== 'All') {
      if (pricingFilter === 'YouTube' && !['Free Video', 'YouTube'].includes(course.pricing) && !course.provider.includes('YouTube')) return false;
      if (pricingFilter === 'Free' && !['Free', 'Free Audit', 'Free Video'].includes(course.pricing)) return false;
      if (pricingFilter === 'Paid' && course.pricing !== 'Paid') return false;
      if (pricingFilter === 'Subscription' && course.pricing !== 'Subscription') return false;
    }

    return true;
  });

  // Sort courses
  filtered.sort((a, b) => {
    if (sortFilter === 'match') {
      return (matchMap[b.id]?.score || 50) - (matchMap[a.id]?.score || 50);
    } else if (sortFilter === 'rating') {
      return b.rating - a.rating;
    } else {
      return b.reviewsCount - a.reviewsCount;
    }
  });

  document.getElementById('catalog-count-label').innerText = `Showing ${filtered.length} curated courses matched with your career diagnostics.`;

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-span-full p-12 rounded-3xl glass-panel text-center border border-slate-800 my-8">
        <i data-lucide="search" class="w-10 h-10 text-slate-500 mx-auto mb-3"></i>
        <h3 class="text-lg font-bold text-white mb-1">No Courses Match Your Filters</h3>
        <p class="text-xs text-slate-400 mb-4">Try clearing search keywords or choosing "All Pricing".</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(course => {
    const matchInfo = matchMap[course.id];
    const isSaved = appState.userProfile.savedCourseIds.includes(course.id);
    const isCompared = appState.comparedCourseIds.includes(course.id);

    return `
      <div class="group relative rounded-2xl glass-panel glass-panel-hover overflow-hidden flex flex-col justify-between border border-slate-800 hover:border-cyan-500/40">
        <div class="relative h-44 w-full overflow-hidden bg-slate-900">
          <img src="${course.imageUrl}" alt="${course.title}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-90 group-hover:opacity-100">
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>

          ${matchInfo ? `
            <div class="absolute top-3 left-3 z-10">
              <div class="px-3 py-1 rounded-full text-xs font-extrabold bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 shadow-lg flex items-center space-x-1">
                <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                <span>${matchInfo.score}% AI Match</span>
              </div>
            </div>
          ` : ''}

          <div class="absolute top-3 right-3 z-10 flex items-center space-x-1.5">
            <button onclick="toggleCompare('${course.id}')" title="Add to Comparison" class="p-2 rounded-xl backdrop-blur-md transition-all ${isCompared ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-900/80 text-slate-300 hover:text-cyan-300'}">
              <i data-lucide="layers" class="w-4 h-4"></i>
            </button>
            <button onclick="toggleSave('${course.id}')" title="${isSaved ? 'Remove Bookmark' : 'Save Course'}" class="p-2 rounded-xl backdrop-blur-md transition-all ${isSaved ? 'bg-purple-600 text-white' : 'bg-slate-900/80 text-slate-300 hover:text-purple-300'}">
              <i data-lucide="bookmark" class="w-4 h-4"></i>
            </button>
          </div>

          <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10">
            <span class="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold border backdrop-blur-md bg-cyan-500/10 text-cyan-400 border-cyan-500/30">
              ${course.provider}
            </span>
            <span class="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-slate-900/90 text-emerald-400 border border-emerald-500/30">
              ${course.priceAmount || course.pricing}
            </span>
          </div>
        </div>

        <div class="p-5 flex-1 flex flex-col justify-between">
          <div>
            <h3 onclick="openDetailsModal('${course.id}')" class="text-base font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-2 cursor-pointer mb-2">
              ${course.title}
            </h3>

            <p class="text-xs text-slate-400 mb-3 truncate">
              Instructor: <span class="text-slate-300 font-medium">${course.instructor}</span>
            </p>

            <div class="flex items-center space-x-3 text-xs text-slate-400 mb-4">
              <div class="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-200 font-semibold text-xs flex items-center space-x-1">
                <span>Rating: ${course.rating} / 5.0</span>
                <span class="text-[11px] font-normal text-slate-500">(${(course.reviewsCount / 1000).toFixed(1)}k)</span>
              </div>
              <span class="text-slate-600">•</span>
              <div class="flex items-center space-x-1">
                <i data-lucide="clock" class="w-3.5 h-3.5 text-slate-400"></i>
                <span>${course.duration}</span>
              </div>
            </div>

            <div class="flex flex-wrap gap-1.5 mb-4">
              ${course.skillsCovered.slice(0, 3).map(skill => `
                <span class="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-900 text-slate-300 border border-slate-800">${skill}</span>
              `).join('')}
            </div>

            ${matchInfo && matchInfo.reasons.length > 0 ? `
              <div class="p-2.5 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-[11px] text-cyan-300 mb-4 flex items-start space-x-2">
                <i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-cyan-400 flex-shrink-0 mt-0.5"></i>
                <span class="line-clamp-2">${matchInfo.reasons[0]}</span>
              </div>
            ` : ''}
          </div>

          <div class="pt-3 border-t border-slate-800/80 flex items-center justify-between">
            <button onclick="openDetailsModal('${course.id}')" class="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold">
              <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
              <span>Syllabus</span>
            </button>

            <a href="${course.url}" target="_blank" class="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-bold text-xs shadow-md">
              <span>Enroll</span>
              <i data-lucide="external-link" class="w-3 h-3 text-slate-950"></i>
            </a>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Render Interactive Skill Gap Matrix & Readiness Score Circle
 */
function renderGapAnalysis() {
  const role = appState.userProfile.targetRole || appState.careerRoles[0];
  if (!role) return;

  appState.userProfile.targetRole = role;

  // Populate Target Role Dropdown
  const roleSelectEl = document.getElementById('gap-role-select');
  if (roleSelectEl && appState.careerRoles.length > 0) {
    roleSelectEl.innerHTML = appState.careerRoles.map(r => `
      <option value="${r.id}" ${r.id === role.id ? 'selected' : ''}>${r.title}</option>
    `).join('');
  }

  const roleTitleEl = document.getElementById('gap-role-title');
  if (roleTitleEl) roleTitleEl.innerText = role.title;

  let totalTarget = 0;
  let totalCurrent = 0;

  const gapBarsContainer = document.getElementById('gap-bars-container');
  gapBarsContainer.innerHTML = role.requiredSkills.map(req => {
    const current = appState.userProfile.currentSkills[req.name] || 0;
    const target = req.targetLevel;
    const gap = Math.max(0, target - current);

    totalTarget += target;
    totalCurrent += Math.min(current, target);

    return `
      <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
        <div class="flex items-center justify-between text-xs sm:text-sm">
          <div class="flex items-center space-x-2">
            <span class="font-bold text-white text-sm sm:text-base">${req.name}</span>
            ${gap === 0 ? `
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Met Target</span>
            ` : `
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">Gap: -${gap} pts</span>
            `}
          </div>
          <div class="text-xs text-slate-400">
            Current: <span class="text-cyan-300 font-bold text-sm">${current}</span> / Target: <span class="text-slate-300 font-semibold text-sm">${target}</span> (Scale 0-10)
          </div>
        </div>

        <div class="relative w-full bg-slate-950 h-3.5 rounded-full overflow-hidden border border-slate-800">
          <div class="absolute top-0 bottom-0 w-1 bg-indigo-400 z-10 shadow-glow" style="left: ${(target / 10) * 100}%"></div>
          <div class="h-full rounded-full transition-all duration-500 ${gap === 0 ? 'bg-gradient-to-r from-emerald-500 to-cyan-400' : 'bg-gradient-to-r from-cyan-500 to-indigo-500'}" style="width: ${(current / 10) * 100}%"></div>
        </div>

        <div class="pt-2 flex items-center space-x-3 text-xs">
          <span class="text-slate-400 font-semibold whitespace-nowrap">Adjust Rating:</span>
          <input
            type="range"
            min="0"
            max="10"
            value="${current}"
            oninput="updateSkillLevel('${req.name}', this.value)"
            class="w-full h-1.5 bg-slate-800 rounded-lg accent-cyan-400 cursor-pointer"
          />
          <span class="font-mono font-bold text-cyan-300 w-8 text-right">${current}/10</span>
        </div>
      </div>
    `;
  }).join('');

  const overallReadiness = totalTarget > 0 ? Math.round((totalCurrent / totalTarget) * 100) : 0;
  document.getElementById('readiness-percentage').innerText = `${overallReadiness}%`;
  document.getElementById('readiness-circle-path').setAttribute('stroke-dasharray', `${overallReadiness}, 100`);

  let label = 'Foundational Stage';
  if (overallReadiness >= 75) label = 'Ready to Apply!';
  else if (overallReadiness >= 50) label = 'Intermediate Progress';
  document.getElementById('readiness-label').innerText = label;
}

function updateSkillLevel(skillName, value) {
  appState.userProfile.currentSkills[skillName] = parseInt(value, 10);
  renderGapAnalysis();
  runRecommendations().then(() => {
    renderDashboard();
  });
}

function changeTargetRole(roleId) {
  const role = appState.careerRoles.find(r => r.id === roleId);
  if (role) {
    appState.userProfile.targetRole = role;
    renderGapAnalysis();
    runRecommendations().then(() => {
      renderDashboard();
    });
  }
}

/**
 * Render 4-Phase AI Roadmap
 */
function renderRoadmap() {
  const container = document.getElementById('roadmap-phases-container');
  if (!container) return;

  let totalItems = 0;
  let completedItems = 0;

  appState.roadmapPhases.forEach(p => {
    p.items.forEach(item => {
      totalItems++;
      if (appState.userProfile.roadmapProgress[item.id]) completedItems++;
    });
  });

  const percent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
  document.getElementById('roadmap-counter').innerText = `${completedItems} / ${totalItems} Milestones`;
  document.getElementById('roadmap-progress-bar').style.width = `${percent}%`;
  document.getElementById('roadmap-percent-text').innerText = `${percent}% Completed`;

  container.innerHTML = appState.roadmapPhases.map(phase => `
    <div class="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 relative overflow-hidden group hover:border-cyan-500/30 transition-all">
      <div class="flex items-start justify-between pb-4 border-b border-slate-800/80 mb-6">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 font-extrabold text-slate-950 flex items-center justify-center text-lg shadow-lg">
            ${phase.phaseNumber}
          </div>
          <div>
            <h3 class="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">${phase.title}</h3>
            <p class="text-xs text-slate-400">${phase.description}</p>
          </div>
        </div>
        <div class="flex items-center space-x-1 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-400">
          <i data-lucide="clock" class="w-3.5 h-3.5 text-cyan-400"></i>
          <span>~${phase.estimatedWeeks} Weeks</span>
        </div>
      </div>

      <div class="space-y-4">
        ${phase.items.map(item => {
          const isChecked = !!appState.userProfile.roadmapProgress[item.id];
          const course = item.courseId ? appState.courses.find(c => c.id === item.courseId) : null;

          return `
            <div class="p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${isChecked ? 'bg-emerald-950/20 border-emerald-500/30 text-slate-300' : 'bg-slate-900/60 border-slate-800/80'}">
              <div class="flex items-start space-x-3">
                <button onclick="toggleRoadmapItem('${item.id}')" class="mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-all ${isChecked ? 'bg-emerald-500 border-emerald-400 text-slate-950' : 'border-slate-600 bg-slate-950'}">
                  ${isChecked ? '✓' : ''}
                </button>
                <div>
                  <h4 class="text-sm font-bold ${isChecked ? 'line-through text-slate-400' : 'text-white'}">${item.title}</h4>
                  <div class="flex items-center space-x-2 text-xs text-slate-400 mt-1">
                    <span class="px-2 py-0.5 rounded bg-slate-950 text-cyan-300 text-[10px] border border-slate-800">Skill: ${item.skill}</span>
                    ${course ? `<span class="text-slate-500">• Platform: <strong class="text-slate-300">${course.provider}</strong></span>` : ''}
                  </div>
                </div>
              </div>

              ${course ? `
                <button onclick="openDetailsModal('${course.id}')" class="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold">
                  <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
                  <span>View Syllabus</span>
                </button>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `).join('');
}

function toggleRoadmapItem(itemId) {
  appState.userProfile.roadmapProgress[itemId] = !appState.userProfile.roadmapProgress[itemId];
  renderRoadmap();
  renderDashboard();
}

/**
 * Parse Markdown into Clean, Professional HTML
 */
function renderMarkdownHTML(text) {
  if (!text) return '';

  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Headings
  html = html.replace(/^### (.*$)/gim, '<h4 class="text-sm font-bold text-cyan-300 mt-3 mb-1.5">$1</h4>');
  html = html.replace(/^## (.*$)/gim, '<h3 class="text-base font-extrabold text-white mt-4 mb-2">$1</h3>');

  // Horizontal Rules
  html = html.replace(/^---$/gim, '<hr class="my-3 border-slate-800/60">');

  // Inline code: `code`
  html = html.replace(/`(.*?)`/g, '<code class="chat-code-inline">$1</code>');

  // Bold text: **text**
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-white">$1</strong>');

  // Italic text: *text*
  html = html.replace(/\*(.*?)\*/g, '<em class="italic text-slate-300">$1</em>');

  // Bullet points: * item or - item
  html = html.replace(/^\s*[\*\-]\s+(.*$)/gim, '<div class="flex items-start space-x-2.5 my-1 ml-1"><span class="mt-[3px] w-1.5 h-1.5 rounded-full bg-cyan-500/70 flex-shrink-0"></span><div class="text-slate-300">$1</div></div>');

  // Numbered lists: 1. item
  html = html.replace(/^\s*(\d+)\.\s+(.*$)/gim, '<div class="flex items-start space-x-2.5 my-1.5 ml-1"><span class="w-5 h-5 rounded-md text-[10px] font-bold bg-slate-800/80 text-cyan-400 border border-slate-700/50 flex items-center justify-center flex-shrink-0 mt-0.5">$1</span><div class="text-slate-200">$2</div></div>');

  // Paragraph breaks
  html = html.replace(/\n\n/g, '<div class="h-2.5"></div>');
  html = html.replace(/\n/g, '<br>');

  return html;
}

/**
 * Render Live AI Advisor Chat Stream & Suggested Courses Grid
 */
function renderAdvisorChat() {
  const containers = [
    document.getElementById('chat-messages-container'),
    document.getElementById('main-chat-messages-container')
  ].filter(Boolean);

  if (containers.length === 0) return;

  containers.forEach(container => {
    if (appState.chatMessages.length === 0) {
      container.innerHTML = `
        <div class="flex flex-col items-center justify-center h-full space-y-5 py-12">
          <div class="w-16 h-16 rounded-3xl bg-gradient-to-br from-cyan-500 via-blue-500 to-indigo-600 p-[2px] shadow-lg shadow-cyan-500/20">
            <div class="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center">
              <i data-lucide="sparkles" class="w-7 h-7 text-cyan-400"></i>
            </div>
          </div>
          <div class="text-center space-y-2">
            <h4 class="text-lg font-bold text-white tracking-tight">How can I help you today?</h4>
            <p class="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
              I can help you evaluate course syllabi, compare learning platforms, check prerequisites, or build custom career roadmaps.
            </p>
          </div>

          <div class="pt-3 flex flex-wrap justify-center gap-2 max-w-lg mx-auto">
            <button onclick="sendChatPrompt('Recommend courses for UI/UX')" class="text-[11px] font-medium px-3.5 py-2 rounded-xl bg-slate-900/80 text-slate-300 hover:text-cyan-300 border border-slate-800 hover:border-cyan-500/30 transition-all">Recommend courses for UI/UX</button>
            <button onclick="sendChatPrompt('Compare Machine Learning vs Deep Learning Specialization')" class="text-[11px] font-medium px-3.5 py-2 rounded-xl bg-slate-900/80 text-slate-300 hover:text-cyan-300 border border-slate-800 hover:border-cyan-500/30 transition-all">Compare ML vs Deep Learning</button>
            <button onclick="sendChatPrompt('What are the best free courses available?')" class="text-[11px] font-medium px-3.5 py-2 rounded-xl bg-slate-900/80 text-slate-300 hover:text-cyan-300 border border-slate-800 hover:border-cyan-500/30 transition-all">Best free courses</button>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = appState.chatMessages.map((msg, idx) => {
      const isUser = msg.sender === 'user';
      const isLast = idx === appState.chatMessages.length - 1;

      return `
        <div class="flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''} msg-animate">
          <!-- Avatar -->
          <div class="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${isUser ? 'bg-gradient-to-br from-purple-500 to-violet-600 user-avatar' : 'bg-gradient-to-br from-cyan-500 to-indigo-600 agent-avatar'}">
            <i data-lucide="${isUser ? 'user' : 'bot'}" class="w-3.5 h-3.5 text-white"></i>
          </div>

          <!-- Bubble -->
          <div class="max-w-[80%] ${isUser ? 'msg-bubble-user' : 'msg-bubble-agent'} px-4 py-3">
            ${!isUser ? `<div class="text-[10px] font-semibold text-cyan-500/80 mb-1.5 uppercase tracking-wider">CoursePulse AI</div>` : ''}
            ${msg.text === '__TYPING__' ?
              `<div class="flex items-center space-x-1 py-1"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></div>` :
              `<div class="text-[13px] leading-[1.7] text-slate-200">${renderMarkdownHTML(msg.text)}</div>
               <div class="text-[10px] text-slate-600 text-right mt-2 select-none">${msg.timestamp}</div>`
            }
          </div>
        </div>
      `;
    }).join('');

    container.scrollTop = container.scrollHeight;
  });

  // Render Suggested Courses Grid Below Chat Window
  const chatSection = document.getElementById('chat-recommended-courses-section');
  const chatGrid = document.getElementById('chat-recommended-grid');
  const chatBadge = document.getElementById('chat-recommended-count-badge');

  if (chatSection && chatGrid) {
    const agentMsgs = appState.chatMessages.filter(m => m.sender === 'agent' && m.recommendedCourseIds && m.recommendedCourseIds.length > 0);
    const lastMsg = agentMsgs[agentMsgs.length - 1];

    if (lastMsg && lastMsg.recommendedCourseIds.length > 0) {
      const recCourses = appState.courses.filter(c => lastMsg.recommendedCourseIds.includes(c.id));
      
      chatSection.classList.remove('hidden');
      if (chatBadge) chatBadge.innerText = `${recCourses.length} Recommended Picks`;

      chatGrid.innerHTML = recCourses.map(course => {
        const isSaved = appState.userProfile.savedCourseIds.includes(course.id);
        const isCompared = appState.comparedCourseIds.includes(course.id);

        return `
          <div class="group relative rounded-2xl glass-panel glass-panel-hover overflow-hidden flex flex-col justify-between border border-slate-800 hover:border-cyan-500/40">
            <div class="relative h-44 w-full overflow-hidden bg-slate-900">
              <img src="${course.imageUrl}" alt="${course.title}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-90 group-hover:opacity-100">
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>

              <div class="absolute top-3 right-3 z-10 flex items-center space-x-1.5">
                <button onclick="toggleCompare('${course.id}')" title="Add to Comparison" class="p-2 rounded-xl backdrop-blur-md transition-all ${isCompared ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-900/80 text-slate-300 hover:text-cyan-300'}">
                  <i data-lucide="layers" class="w-4 h-4"></i>
                </button>
                <button onclick="toggleSave('${course.id}')" title="${isSaved ? 'Remove Bookmark' : 'Save Course'}" class="p-2 rounded-xl backdrop-blur-md transition-all ${isSaved ? 'bg-purple-600 text-white' : 'bg-slate-900/80 text-slate-300 hover:text-purple-300'}">
                  <i data-lucide="bookmark" class="w-4 h-4"></i>
                </button>
              </div>

              <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10">
                <span class="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold border backdrop-blur-md bg-cyan-500/10 text-cyan-400 border-cyan-500/30">
                  ${course.provider}
                </span>
                <span class="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-slate-900/90 text-emerald-400 border border-emerald-500/30">
                  ${course.priceAmount || course.pricing}
                </span>
              </div>
            </div>

            <div class="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h3 onclick="openDetailsModal('${course.id}')" class="text-base font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-2 cursor-pointer mb-2">
                  ${course.title}
                </h3>

                <p class="text-xs text-slate-400 mb-3 truncate">
                  Instructor: <span class="text-slate-300 font-medium">${course.instructor}</span>
                </p>

                <div class="flex items-center space-x-3 text-xs text-slate-400 mb-4">
                  <div class="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-200 font-semibold text-xs flex items-center space-x-1">
                    <span>Rating: ${course.rating} / 5.0</span>
                    <span class="text-[11px] font-normal text-slate-500">(${(course.reviewsCount / 1000).toFixed(1)}k)</span>
                  </div>
                  <span class="text-slate-600">•</span>
                  <div class="flex items-center space-x-1">
                    <i data-lucide="clock" class="w-3.5 h-3.5 text-slate-400"></i>
                    <span>${course.duration}</span>
                  </div>
                </div>

                <div class="flex flex-wrap gap-1.5 mb-4">
                  ${course.skillsCovered.slice(0, 3).map(skill => `
                    <span class="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-900 text-slate-300 border border-slate-800">${skill}</span>
                  `).join('')}
                </div>
              </div>

              <div class="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <button onclick="openDetailsModal('${course.id}')" class="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold">
                  <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
                  <span>Inspect Syllabus</span>
                </button>

                <a href="${course.url}" target="_blank" class="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-bold text-xs shadow-md">
                  <span>Enroll</span>
                  <i data-lucide="external-link" class="w-3 h-3 text-slate-950"></i>
                </a>
              </div>
            </div>
          </div>
        `;
      }).join('');
    } else {
      chatSection.classList.add('hidden');
    }
  }
}

async function handleChatSubmit(e) {
  e.preventDefault();
  const input = document.getElementById('advisor-chat-input');
  if (input && input.value.trim()) {
    const text = input.value.trim();
    input.value = '';
    await sendChatPrompt(text);
  }
}

async function handleMainChatSubmit(e) {
  e.preventDefault();
  const input = document.getElementById('main-advisor-chat-input');
  if (input && input.value.trim()) {
    const text = input.value.trim();
    input.value = '';
    await sendChatPrompt(text);
  }
}

async function sendChatPrompt(text) {
  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Append User message
  appState.chatMessages.push({
    id: `user-${Date.now()}`,
    sender: 'user',
    text: text,
    timestamp: timeStr
  });

  renderAdvisorChat();

  // -------------------------------------------------------------------------
  // INTERACTIVE ONBOARDING STATE MACHINE
  // -------------------------------------------------------------------------

  // STEP 1: Name Question Answered -> Ask for Qualification
  if (appState.onboardingStep === 'name') {
    appState.studentProfile.name = text.trim();
    appState.userProfile.name = text.trim();
    appState.onboardingStep = 'qualification';

    // Update dashboard profile name
    const dashNameEl = document.getElementById('dash-user-name');
    if (dashNameEl) dashNameEl.innerText = appState.studentProfile.name;

    appState.chatMessages.push({
      id: `agent-${Date.now()}`,
      sender: 'agent',
      text: `Nice to meet you, **${appState.studentProfile.name}**! 👋\n\nWhat is your **educational qualification** (e.g., B.Tech Computer Science, High School, BCA, MCA, Diploma, B.Sc)?`,
      timestamp: timeStr
    });

    renderAdvisorChat();
    lucide.createIcons();
    return;
  }

  // STEP 2: Qualification Answered -> Ask for Passout Year / Status
  if (appState.onboardingStep === 'qualification') {
    appState.studentProfile.qualification = text.trim();
    appState.onboardingStep = 'passoutYear';

    appState.chatMessages.push({
      id: `agent-${Date.now()}`,
      sender: 'agent',
      text: `Got it! What year did you **pass out**, or are you currently pursuing your degree/course?`,
      timestamp: timeStr
    });

    renderAdvisorChat();
    lucide.createIcons();
    return;
  }

  // STEP 3: Passout Year Answered -> Ask for Interested Course / Domain
  if (appState.onboardingStep === 'passoutYear') {
    appState.studentProfile.passoutYear = text.trim();
    appState.onboardingStep = 'interest';

    appState.chatMessages.push({
      id: `agent-${Date.now()}`,
      sender: 'agent',
      text: `Understood! What **domain, field, or course topic are you interested in** (e.g., AI & Machine Learning, Full-Stack Web Development, Data Science, UI/UX Design, Cybersecurity, Cloud Architecture)?`,
      timestamp: timeStr
    });

    renderAdvisorChat();
    lucide.createIcons();
    return;
  }

  // STEP 4: Interest Answered -> Complete Onboarding & Fetch Recommendations!
  let queryText = text;
  if (appState.onboardingStep === 'interest') {
    appState.studentProfile.interestedField = text.trim();
    appState.onboardingStep = 'complete';
    queryText = appState.studentProfile.interestedField;

    // Update Dashboard Summary
    const dashSummaryEl = document.getElementById('dash-summary-text');
    if (dashSummaryEl) {
      dashSummaryEl.innerText = `${appState.studentProfile.qualification} | ${appState.studentProfile.passoutYear} | Target: ${appState.studentProfile.interestedField}`;
    }
  }

  // Call Flask API with full studentProfile payload
  // Show typing indicator
  const typingId = `typing-${Date.now()}`;
  appState.chatMessages.push({
    id: typingId,
    sender: 'agent',
    text: '__TYPING__',
    timestamp: ''
  });
  renderAdvisorChat();
  lucide.createIcons();

  try {
    const res = await fetch('/api/advisor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userQuery: queryText,
        targetRole: appState.userProfile.targetRole,
        studentProfile: appState.studentProfile
      })
    });

    // Remove typing indicator
    appState.chatMessages = appState.chatMessages.filter(m => m.id !== typingId);

    const data = await res.json();
    if (data.status === 'success') {
      appState.chatMessages.push(data.response);
    } else {
      appState.chatMessages.push({
        id: `err-${Date.now()}`,
        sender: 'agent',
        text: 'I encountered an issue processing your request. Could you try rephrasing your question?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    }
    renderAdvisorChat();
    lucide.createIcons();
  } catch (e) {
    // Remove typing indicator on error
    appState.chatMessages = appState.chatMessages.filter(m => m.id !== typingId);
    appState.chatMessages.push({
      id: `err-${Date.now()}`,
      sender: 'agent',
      text: 'Sorry, I couldn\'t connect to the server right now. Please make sure the server is running and try again.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    renderAdvisorChat();
    lucide.createIcons();
    console.error('Chat AI failed', e);
  }
}

function clearChatHistory() {
  appState.onboardingStep = 'name';
  appState.studentProfile = { name: '', qualification: '', passoutYear: '', interestedField: '' };
  appState.chatMessages = [
    {
      id: 'msg-init-1',
      sender: 'agent',
      text: "Hello! Welcome to **CoursePulse AI**. I am your personal AI Course & Career Advisor.\n\nBefore we curate your personalized course recommendations, could you please tell me your **Name**?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ];
  renderAdvisorChat();
  lucide.createIcons();
}

/**
 * Render Learner Dashboard View
 */
function renderDashboard() {
  renderStudentHistory();

  const savedCourses = appState.courses.filter(c => appState.userProfile.savedCourseIds.includes(c.id));
  document.getElementById('dash-saved-count').innerText = savedCourses.length;

  let totalRoadmap = 0;
  let doneRoadmap = 0;
  appState.roadmapPhases.forEach(p => p.items.forEach(i => {
    totalRoadmap++;
    if (appState.userProfile.roadmapProgress[i.id]) doneRoadmap++;
  }));

  document.getElementById('dash-milestones-count').innerText = `${doneRoadmap} / ${totalRoadmap}`;

  const readinessPercent = totalRoadmap > 0 ? Math.round((doneRoadmap / totalRoadmap) * 100) : 0;
  document.getElementById('dash-readiness-percent').innerText = `${readinessPercent}%`;

  const container = document.getElementById('dashboard-saved-grid');
  if (!container) return;

  if (savedCourses.length === 0) {
    container.innerHTML = `<p class="text-xs text-slate-400">You haven't bookmarked any courses yet.</p>`;
    return;
  }

  container.innerHTML = savedCourses.map(course => `
    <div class="group relative rounded-2xl glass-panel glass-panel-hover overflow-hidden flex flex-col justify-between border border-slate-800">
      <div class="relative h-40 w-full overflow-hidden bg-slate-900">
        <img src="${course.imageUrl}" class="w-full h-full object-cover">
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>
        <div class="absolute top-3 right-3">
          <button onclick="toggleSave('${course.id}')" class="p-2 rounded-xl bg-purple-600 text-white">
            <i data-lucide="bookmark" class="w-4 h-4"></i>
          </button>
        </div>
      </div>
      <div class="p-4 flex-1 flex flex-col justify-between">
        <h4 onclick="openDetailsModal('${course.id}')" class="font-bold text-white hover:text-cyan-300 cursor-pointer text-sm mb-2">${course.title}</h4>
        <div class="flex items-center justify-between pt-2 border-t border-slate-800 text-xs text-slate-400">
          <span>${course.provider}</span>
          <a href="${course.url}" target="_blank" class="text-cyan-400 font-bold">Enroll →</a>
        </div>
      </div>
    </div>
  `).join('');
}

function updateBadgeCounter() {
  const badge = document.getElementById('saved-counter-badge');
  const count = appState.userProfile.savedCourseIds.length;

  if (badge) {
    if (count > 0) {
      badge.classList.remove('hidden');
      badge.classList.add('flex');
      badge.innerText = count;
    } else {
      badge.classList.add('hidden');
      badge.classList.remove('flex');
    }
  }
}

function toggleSave(courseId) {
  const idx = appState.userProfile.savedCourseIds.indexOf(courseId);
  if (idx > -1) {
    appState.userProfile.savedCourseIds.splice(idx, 1);
  } else {
    appState.userProfile.savedCourseIds.push(courseId);
  }

  updateBadgeCounter();
  renderCatalog();
  renderDashboard();
  lucide.createIcons();
}

function toggleCompare(courseId) {
  const idx = appState.comparedCourseIds.indexOf(courseId);
  if (idx > -1) {
    appState.comparedCourseIds.splice(idx, 1);
  } else {
    if (appState.comparedCourseIds.length >= 3) {
      alert('You can compare up to 3 courses side-by-side.');
      return;
    }
    appState.comparedCourseIds.push(courseId);
  }

  renderCatalog();
  if (appState.comparedCourseIds.length > 0) {
    openComparisonModal();
  }
}

/**
 * Open & Close Modals
 */
function openWizardModal() {
  document.getElementById('modal-wizard').classList.remove('modal-hidden');
  appState.wizardStep = 1;
  appState.wizardSelectedRole = appState.userProfile.targetRole || appState.careerRoles[0];
  renderWizardStep();
}

function closeWizardModal() {
  document.getElementById('modal-wizard').classList.add('modal-hidden');
}

function renderWizardStep() {
  document.getElementById('wizard-step-label').innerText = `Step ${appState.wizardStep} of 3 — Setup Preferences`;

  const s1 = document.getElementById('wizard-step-1');
  const s2 = document.getElementById('wizard-step-2');
  const s3 = document.getElementById('wizard-step-3');

  s1.classList.add('hidden');
  s2.classList.add('hidden');
  s3.classList.add('hidden');

  if (appState.wizardStep === 1) {
    s1.classList.remove('hidden');
    document.getElementById('wizard-roles-grid').innerHTML = appState.careerRoles.map(role => `
      <div onclick="selectWizardRole('${role.id}')" class="p-4 rounded-2xl border cursor-pointer transition-all ${appState.wizardSelectedRole?.id === role.id ? 'bg-cyan-950/40 border-cyan-400' : 'bg-slate-900/60 border-slate-800'}">
        <h5 class="text-sm font-bold text-white">${role.title}</h5>
        <p class="text-xs text-slate-400 line-clamp-2 mt-1">${role.description}</p>
      </div>
    `).join('');
  } else if (appState.wizardStep === 2) {
    s2.classList.remove('hidden');
    const role = appState.wizardSelectedRole;
    document.getElementById('wizard-skills-container').innerHTML = role.requiredSkills.map(req => {
      const cur = appState.userProfile.currentSkills[req.name] || 3;
      return `
        <div class="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
          <div class="flex items-center justify-between mb-2 text-xs">
            <span class="font-semibold text-white">${req.name}</span>
            <span class="text-cyan-300 font-bold" id="wiz-skill-val-${req.name}">${cur}/10</span>
          </div>
          <input type="range" min="0" max="10" value="${cur}" oninput="appState.userProfile.currentSkills['${req.name}'] = parseInt(this.value); document.getElementById('wiz-skill-val-${req.name}').innerText = this.value + '/10'" class="w-full h-2 bg-slate-800 rounded-lg accent-cyan-400 cursor-pointer">
        </div>
      `;
    }).join('');
  } else if (appState.wizardStep === 3) {
    s3.classList.remove('hidden');
  }
}

function selectWizardRole(roleId) {
  appState.wizardSelectedRole = appState.careerRoles.find(r => r.id === roleId);
  renderWizardStep();
}

function wizardNextStep() {
  if (appState.wizardStep < 3) {
    appState.wizardStep++;
    renderWizardStep();
  } else {
    appState.userProfile.targetRole = appState.wizardSelectedRole;
    closeWizardModal();
    runRecommendations().then(() => {
      setActiveTab('gap-analysis');
      renderAllViews();
    });
  }
}

function wizardPrevStep() {
  if (appState.wizardStep > 1) {
    appState.wizardStep--;
    renderWizardStep();
  }
}

function setWizardBudget(budget) {
  appState.userProfile.budgetPreference = budget;
}

function openDetailsModal(courseId) {
  const course = appState.courses.find(c => c.id === courseId);
  if (!course) return;

  appState.activeDetailsCourse = course;

  const isYouTube = course.provider.includes('YouTube') || course.youtubeEmbedUrl;
  const heroImg = document.getElementById('detail-img');
  const videoContainer = document.getElementById('detail-video-container');
  const enrollLink = document.getElementById('detail-enroll-link');

  if (isYouTube && course.youtubeEmbedUrl) {
    if (heroImg) heroImg.classList.add('hidden');
    if (videoContainer) {
      videoContainer.classList.remove('hidden');
      videoContainer.innerHTML = `
        <iframe
          src="${course.youtubeEmbedUrl}"
          title="${course.title}"
          class="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen>
        </iframe>
      `;
    }
    if (enrollLink) {
      enrollLink.innerHTML = `<span>Watch Video on YouTube ▶</span><i data-lucide="external-link" class="w-4 h-4 text-slate-950"></i>`;
    }
  } else {
    if (heroImg) {
      heroImg.classList.remove('hidden');
      heroImg.src = course.imageUrl;
    }
    if (videoContainer) {
      videoContainer.classList.add('hidden');
      videoContainer.innerHTML = '';
    }
    if (enrollLink) {
      enrollLink.innerHTML = `<span>Enroll Official Page</span><i data-lucide="external-link" class="w-4 h-4 text-slate-950"></i>`;
    }
  }

  document.getElementById('detail-title').innerText = course.title;
  document.getElementById('detail-provider').innerText = course.provider;
  document.getElementById('detail-difficulty').innerText = course.difficulty;
  document.getElementById('detail-price').innerText = course.priceAmount || course.pricing;
  document.getElementById('detail-overview-box').innerText = course.description;
  document.getElementById('detail-enroll-link').href = course.url;

  document.getElementById('detail-prereqs-box').innerHTML = course.prerequisites.map(p => `
    <div class="flex items-center space-x-2 text-xs text-slate-300">
      <i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-400"></i>
      <span>${p}</span>
    </div>
  `).join('');

  document.getElementById('detail-skills-box').innerHTML = course.skillsCovered.map(s => `
    <span class="px-3 py-1 rounded-lg text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/30">✓ ${s}</span>
  `).join('');

  document.getElementById('detail-syllabi-box').innerHTML = course.syllabi.map((mod, idx) => `
    <div class="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-bold text-white">Module ${idx + 1}: ${mod.title}</span>
        <span class="text-xs font-semibold text-slate-400 bg-slate-800 px-2.5 py-0.5 rounded-md">${mod.duration}</span>
      </div>
      <div class="flex flex-wrap gap-1.5 mt-2">
        ${mod.topics.map(t => `<span class="text-[11px] px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800">• ${t}</span>`).join('')}
      </div>
    </div>
  `).join('');

  document.getElementById('modal-details').classList.remove('modal-hidden');
  lucide.createIcons();
}

function closeDetailsModal() {
  const videoContainer = document.getElementById('detail-video-container');
  if (videoContainer) videoContainer.innerHTML = '';
  document.getElementById('modal-details').classList.add('modal-hidden');
}

function openComparisonModal() {
  const container = document.getElementById('comparison-matrix-container');
  const courses = appState.courses.filter(c => appState.comparedCourseIds.includes(c.id));

  if (courses.length === 0) return;

  container.innerHTML = `
    <table class="w-full text-left border-collapse min-w-[700px]">
      <thead>
        <tr>
          <th class="p-4 w-1/4 bg-slate-900 text-xs font-bold text-slate-400 uppercase">Feature</th>
          ${courses.map(c => `
            <th class="p-4 w-1/3 bg-slate-900 border-l border-slate-800">
              <div class="text-xs font-bold text-cyan-400">${c.provider}</div>
              <h4 class="text-sm font-bold text-white">${c.title}</h4>
            </th>
          `).join('')}
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-800 text-xs">
        <tr>
          <td class="p-4 font-semibold text-slate-400 bg-slate-950/40">Rating</td>
          ${courses.map(c => `<td class="p-4 border-l border-slate-800 text-slate-200 font-semibold">${c.rating} / 5.0 (${c.reviewsCount.toLocaleString()} reviews)</td>`).join('')}
        </tr>
        <tr>
          <td class="p-4 font-semibold text-slate-400 bg-slate-950/40">Pricing</td>
          ${courses.map(c => `<td class="p-4 border-l border-slate-800 text-emerald-400 font-bold">${c.priceAmount || c.pricing}</td>`).join('')}
        </tr>
        <tr>
          <td class="p-4 font-semibold text-slate-400 bg-slate-950/40">Duration</td>
          ${courses.map(c => `<td class="p-4 border-l border-slate-800">${c.duration}</td>`).join('')}
        </tr>
        <tr>
          <td class="p-4 font-semibold text-slate-400 bg-slate-950/40">Difficulty</td>
          ${courses.map(c => `<td class="p-4 border-l border-slate-800">${c.difficulty}</td>`).join('')}
        </tr>
      </tbody>
    </table>
  `;

  document.getElementById('modal-comparison').classList.remove('modal-hidden');
}

function closeComparisonModal() {
  document.getElementById('modal-comparison').classList.add('modal-hidden');
}

function exportReport() {
  const data = {
    user: appState.userProfile.name,
    targetRole: appState.userProfile.targetRole ? appState.userProfile.targetRole.title : 'None Selected',
    savedCourses: appState.userProfile.savedCourseIds,
    exportedAt: new Date().toLocaleDateString()
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `course_recommendation_report_${Date.now()}.json`;
  a.click();
}

/**
 * Render Student History & Verified Credentials Ledger
 */
function renderStudentHistory() {
  const historyList = appState.userProfile.completedCourses || [];
  
  // Stats
  const completedCount = historyList.length;
  const certCount = historyList.filter(c => c.certificateId).length;
  const platforms = [...new Set(historyList.map(c => c.provider.split('/')[0].trim()))].join(', ');
  const totalCost = historyList.reduce((sum, c) => sum + (c.cost || 0), 0);

  // Update Modal Stats
  const statCompEl = document.getElementById('hist-stat-completed');
  if (statCompEl) statCompEl.innerText = `${completedCount} Finished`;

  const statCertEl = document.getElementById('hist-stat-certs');
  if (statCertEl) statCertEl.innerText = `${certCount} Verified`;

  const statPlatEl = document.getElementById('hist-stat-platforms');
  if (statPlatEl) statPlatEl.innerText = platforms || 'None';

  const statCostEl = document.getElementById('hist-stat-cost');
  if (statCostEl) statCostEl.innerText = `$${totalCost.toFixed(2)}`;

  // Update Dashboard Counter
  const dashCompEl = document.getElementById('dash-completed-count');
  if (dashCompEl) dashCompEl.innerText = completedCount;

  // HTML Template for Ledger Items
  const ledgerHTML = historyList.length === 0 ? `
    <div class="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-400">
      No completed courses logged yet. Click "+ Log Course" to add your first finished course!
    </div>
  ` : historyList.map(item => `
    <div class="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="space-y-1.5 flex-1">
        <div class="flex flex-wrap items-center gap-2">
          <span class="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">${item.provider}</span>
          <span class="px-2.5 py-0.5 rounded-lg text-[10px] font-semibold ${item.isFree ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'}">${item.pricingType}</span>
          <span class="text-xs text-slate-400">Completed: <strong class="text-slate-200">${item.completionDate}</strong></span>
        </div>

        <h4 class="text-base font-bold text-white">${item.title}</h4>

        ${item.skills && item.skills.length > 0 ? `
          <div class="flex flex-wrap gap-1.5 pt-1">
            ${item.skills.map(s => `<span class="px-2 py-0.5 rounded text-[10px] bg-slate-950 text-slate-300 border border-slate-800">• ${s}</span>`).join('')}
          </div>
        ` : ''}
      </div>

      <div class="flex items-center space-x-3 sm:border-l sm:border-slate-800 sm:pl-4">
        ${item.certificateId ? `
          <div class="text-right">
            <div class="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Credential ID</div>
            <div class="text-xs font-mono font-bold text-cyan-400">${item.certificateId}</div>
          </div>
          <a href="${item.certificateUrl || '#'}" target="_blank" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1 border border-slate-700">
            <i data-lucide="award" class="w-3.5 h-3.5 text-cyan-400"></i>
            <span>Verify</span>
          </a>
        ` : `
          <span class="text-xs font-semibold text-slate-500">Course Finished</span>
        `}
      </div>
    </div>
  `).join('');

  // Populate Modal & Dashboard containers
  const modalContainer = document.getElementById('history-cards-list');
  if (modalContainer) modalContainer.innerHTML = ledgerHTML;

  const dashContainer = document.getElementById('dash-history-container');
  if (dashContainer) dashContainer.innerHTML = ledgerHTML;
}

function openStudentHistoryModal() {
  renderStudentHistory();
  document.getElementById('modal-student-history').classList.remove('modal-hidden');
  lucide.createIcons();
}

function closeStudentHistoryModal() {
  document.getElementById('modal-student-history').classList.add('modal-hidden');
}

function openAddCourseModal() {
  document.getElementById('modal-add-course').classList.remove('modal-hidden');
  lucide.createIcons();
}

function closeAddCourseModal() {
  document.getElementById('modal-add-course').classList.add('modal-hidden');
}

function handleAddCourseSubmit(e) {
  e.preventDefault();

  const title = document.getElementById('add-course-title').value.trim();
  const provider = document.getElementById('add-course-provider').value;
  const pricingType = document.getElementById('add-course-pricing').value;
  const date = document.getElementById('add-course-date').value.trim() || '2026';
  const certId = document.getElementById('add-course-cert-id').value.trim() || `CERT-${Date.now().toString().slice(-6)}`;
  const skillsRaw = document.getElementById('add-course-skills').value.trim();

  const skills = skillsRaw ? skillsRaw.split(',').map(s => s.trim()) : ['Core Competencies'];
  const isFree = pricingType === 'Free';
  const cost = pricingType.includes('13.99') ? 13.99 : (pricingType.includes('49') ? 49.00 : 0.00);

  appState.userProfile.completedCourses.unshift({
    id: `comp-${Date.now()}`,
    title: title,
    provider: provider,
    pricingType: pricingType,
    isFree: isFree,
    cost: cost,
    completionDate: date,
    certificateId: certId,
    certificateUrl: '#',
    skills: skills
  });

  closeAddCourseModal();
  renderStudentHistory();
  renderDashboard();
  lucide.createIcons();
}

/**
 * Add Context Popover & Attachment Handlers
 */
function toggleAddContextPopover() {
  const popover = document.getElementById('add-context-popover');
  const submenu = document.getElementById('context-actions-submenu');

  if (popover) popover.classList.toggle('hidden');
  if (submenu) submenu.classList.add('hidden');
  lucide.createIcons();
}

function toggleContextActionsSubmenu() {
  const submenu = document.getElementById('context-actions-submenu');
  if (submenu) submenu.classList.toggle('hidden');
}

function handleContextFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  appState.attachedContextFile = file.name;
  
  const popover = document.getElementById('add-context-popover');
  if (popover) popover.classList.add('hidden');

  const badge = document.getElementById('attachment-preview-badge');
  const nameEl = document.getElementById('attachment-preview-name');

  if (badge && nameEl) {
    nameEl.innerText = file.name;
    badge.classList.remove('hidden');
    badge.classList.add('flex');
  }

  lucide.createIcons();
}

function removeAttachedContextFile() {
  appState.attachedContextFile = null;
  const badge = document.getElementById('attachment-preview-badge');
  if (badge) {
    badge.classList.add('hidden');
    badge.classList.remove('flex');
  }
}

function insertStudentProfileContext() {
  const input = document.getElementById('main-advisor-chat-input');
  const popover = document.getElementById('add-context-popover');
  if (popover) popover.classList.add('hidden');

  const profile = appState.studentProfile;
  const tag = `@Profile(${profile.name || 'Learner'} | ${profile.qualification || 'B.Tech'} | ${profile.passoutYear || '2025'}) `;

  if (input) {
    input.value = tag + input.value;
    input.focus();
  }
}

function triggerQuickAction(promptText) {
  const input = document.getElementById('main-advisor-chat-input');
  const popover = document.getElementById('add-context-popover');
  const submenu = document.getElementById('context-actions-submenu');

  if (popover) popover.classList.add('hidden');
  if (submenu) submenu.classList.add('hidden');

  if (input) input.value = promptText;
  sendChatPrompt(promptText);
}
