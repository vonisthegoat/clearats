/* ClearATS — client-side ATS resume analyzer. No data leaves the browser. */
(function () {
  "use strict";

  var STOP = new Set(("a about above across after again against all almost along already also although always am among an and another any anybody anyone anything are area areas around as at be became because become been before being below beside besides between both but by can cannot could did do does doing done down due during each either else enough etc even ever every everyone everything few for from further get gets give given go had has have having he her here hers herself him himself his how however i if in including into is it its itself just keep kept know least less let like made make many may me might more most much must my myself near need needs new no nobody none nor not nothing now of off often on once one only onto or other others otherwise ought our ours ourselves out over own per plus rather really same say says see seen several shall she should since so some somebody someone something still such take taken than that the their theirs them themselves then there therefore these they this those though through thus to together too toward towards under until up upon us use used uses using very via was we well were what whatever when whenever where whereas whether which while who whoever whom whose why will with within without would yet you your yours yourself yourselves ability able strong excellent preferred plus required requirements requirement responsibilities responsibility qualifications qualification experience experienced years year work working role team teams candidate candidates job position company including include includes e.g eg ie etc day days opportunity opportunities looking join seeking help helping support supporting ensure ensuring knowledge understanding familiar familiarity proficiency proficient skills skill ideal benefits salary location apply candidates environment fast-paced bonus nice must-have you'll we're our us who what will can may across based well good great best senior junior staff lead principal engineer engineers engineering manager managers director specialist associate analyst coordinator consultant executive officer vice president level mid entry equivalent degree bachelor bachelor's master master's related field proven track record ability passion passionate thrive environment fast paced highly self motivated motivated detail oriented plus preferred requirements minimum qualifications nice have bonus familiarity familiarity familiar understanding demonstrated experience hands hands-on hands on design design build building build scale scaling power operate operating improve improving partner partnering own owning looking seeking join platforms platform solutions solution products product services service tools tool systems system technologies technology practices practice processes process features feature code written write writes").split(/\s+/));

  // Multi-word phrases and known skills that should be treated as single keywords.
  var PHRASES = ["machine learning","deep learning","data analysis","data analytics","data science","data engineering","data visualization","project management","product management","program management","product strategy","go to market","go-to-market","account management","account executive","customer success","customer service","customer experience","stakeholder management","cross functional","cross-functional","supply chain","financial modeling","financial analysis","financial reporting","variance analysis","business intelligence","business development","software engineering","software development","version control","unit testing","test automation","continuous integration","continuous delivery","ci/cd","a/b testing","ab testing","search engine optimization","content marketing","email marketing","digital marketing","growth marketing","performance marketing","social media","paid media","demand generation","lead generation","marketing automation","conversion rate optimization","public speaking","problem solving","time management","attention to detail","change management","risk management","vendor management","process improvement","lean six sigma","six sigma","quality assurance","user experience","user research","user stories","agile","scrum","kanban","power bi","google analytics","google ads","node.js","next.js","react native","rest api","rest apis","restful apis","large language models","natural language processing","computer vision","cloud computing","distributed systems","microservices","system design","incident response","on call","on-call","technical documentation","communication skills","salesforce","hubspot","market research","competitive analysis","pricing strategy","roadmap","roadmapping","key performance indicators","kpis","okr","okrs","p&l","profit and loss","accounts payable","accounts receivable","month-end close","budgeting","forecasting","gaap","sql","excel","tableau","looker","snowflake","databricks","spark","airflow","dbt","python","java","javascript","typescript","golang","rust","kotlin","swift","c++","c#",".net","react","angular","vue","aws","azure","gcp","docker","kubernetes","terraform","linux","git","kafka","postgresql","mysql","mongodb","redis","graphql","api","apis","etl","saas","b2b","b2c","crm","erp","seo","sem","roi","roas","cac","ltv","arr","mrr","nps","figma","jira","notion","llm","llms","pytorch","tensorflow","pandas","numpy","hipaa","sox","cpa","cfa","mba","phd","pmp","sales","negotiation","prospecting","pipeline","quota","cold calling","outbound","inbound","renewals","upsell","upselling","onboarding","retention","churn","leadership","mentoring","coaching","hiring","recruiting","presentation","presentations","collaboration","strategic planning","operations","logistics","procurement","compliance","audit","auditing","payroll","reconciliation"];

  var WEAK = [
    { re: /\bresponsib(le|ilities)\s+(for|included|include)\b/gi, label: "responsible for" },
    { re: /\bhelped\s+(with|to)\b/gi, label: "helped with" },
    { re: /\bworked\s+(on|with)\b/gi, label: "worked on" },
    { re: /\bduties\s+(included|include)\b/gi, label: "duties included" },
    { re: /\bassisted\s+(with|in)\b/gi, label: "assisted with" },
    { re: /\binvolved\s+in\b/gi, label: "involved in" },
    { re: /\bparticipated\s+in\b/gi, label: "participated in" },
    { re: /\btasked\s+with\b/gi, label: "tasked with" },
    { re: /\bwas\s+responsible\b/gi, label: "was responsible" }
  ];

  var SECTIONS = [
    { key: "Experience", re: /^\s*(work\s+|professional\s+|relevant\s+|employment\s+)?(experience|employment|work history|career history)\s*:?\s*$/i },
    { key: "Skills", re: /^\s*(technical\s+|core\s+|key\s+)?(skills|competencies|technologies|technical skills|skills & tools|skills and tools)\s*:?\s*$/i },
    { key: "Education", re: /^\s*(education|education & certifications|education and certifications|academic background)\s*( & | and )?.*$/i },
    { key: "Summary", re: /^\s*(summary|professional summary|profile|professional profile|about me|objective|career objective)\s*:?\s*$/i }
  ];

  var SAMPLE_RESUME = [
    "JORDAN SAMPLE",
    "Software Engineer | Backend & Cloud",
    "Austin, TX | (512) 555-0148 | jordan.sample@example.com | linkedin.com/in/jordan-sample",
    "",
    "SUMMARY",
    "Software engineer with 5 years of experience building backend services and APIs in Python and Java. Focused on reliability, performance, and cloud cost efficiency.",
    "",
    "SKILLS",
    "Languages: Python, Java, SQL, JavaScript",
    "Cloud & Tools: AWS, Docker, Kubernetes, PostgreSQL, Redis, Git, CI/CD",
    "Practices: Microservices, REST APIs, Agile, Unit Testing",
    "",
    "EXPERIENCE",
    "Software Engineer | Brightlane Systems | Austin, TX | Jun 2023 - Present",
    "• Built Python microservices on AWS that process 6M requests per day with 99.95% uptime.",
    "• Reduced API latency by 38% by adding Redis caching and optimizing PostgreSQL queries.",
    "• Responsible for maintaining CI/CD pipelines for the backend team.",
    "• Worked on migrating services to Kubernetes with Docker containers.",
    "• Mentored 3 junior engineers on code review and testing practices.",
    "",
    "Junior Software Engineer | Northgate Retail Tech | Dallas, TX | Jul 2021 - May 2023",
    "• Developed REST APIs in Java for order management used by 120 store locations.",
    "• Helped with database migrations and reporting.",
    "• Increased unit test coverage from 45% to 80% across 6 services.",
    "• Automated deployment scripts, saving the team 5 hours per week.",
    "",
    "EDUCATION",
    "B.S., Computer Science | University of Texas at Dallas | 2021"
  ].join("\n");

  var SAMPLE_JD = [
    "Senior Backend Engineer",
    "",
    "We are looking for a Senior Backend Engineer to design and scale distributed systems that power our platform.",
    "",
    "Responsibilities:",
    "- Design, build, and operate microservices and REST APIs in Python or Go",
    "- Build event-driven architectures using Kafka",
    "- Improve system reliability, observability, and performance",
    "- Partner with product managers and mentor engineers",
    "- Own CI/CD pipelines and infrastructure as code with Terraform",
    "",
    "Requirements:",
    "- 5+ years of software engineering experience",
    "- Strong experience with Python, Go, and SQL",
    "- Hands-on experience with AWS, Docker, and Kubernetes",
    "- Experience with PostgreSQL, Redis, and Kafka",
    "- Experience with distributed systems and microservices",
    "- Familiarity with observability tools such as Datadog or OpenTelemetry",
    "- Strong communication skills and experience working in Agile teams"
  ].join("\n");


  // ---------- role keyword presets (2027 benchmark job descriptions) ----------
  var PRESETS = {
    swe: { name: "Software Engineer", template: "Software Engineering", jd: [
      "Senior Software Engineer (2027 Benchmark)", "",
      "We are looking for a Senior Software Engineer to design, build, and scale reliable backend services and APIs.", "",
      "Responsibilities:",
      "- Design and build microservices and REST APIs in Python, Go, or Java",
      "- Build event-driven systems with Kafka and improve distributed systems reliability",
      "- Own CI/CD pipelines and infrastructure as code with Terraform on AWS",
      "- Improve observability with Datadog or OpenTelemetry and reduce cloud costs",
      "- Use AI tools and LLMs to accelerate development while maintaining code quality",
      "- Mentor engineers and partner with product managers in Agile teams", "",
      "Requirements:",
      "- 5+ years of software engineering experience",
      "- Strong Python, Go, SQL, and data structures",
      "- Hands-on AWS, Docker, Kubernetes, PostgreSQL, and Redis",
      "- Experience with Kafka, microservices, and distributed systems",
      "- Experience with CI/CD, Terraform, and observability",
      "- Strong communication and system design skills"
    ].join("\n") },
    pm: { name: "Product Manager", template: "Product & Strategy", jd: [
      "Senior Product Manager (2027 Benchmark)", "",
      "We are looking for a Senior Product Manager to own product strategy and roadmap for a B2B SaaS platform.", "",
      "Responsibilities:",
      "- Define product strategy, roadmap, and OKRs aligned with business goals",
      "- Run customer discovery, user research, and usability testing",
      "- Prioritize features using data analysis, A/B testing, and experimentation",
      "- Write PRDs and user stories and partner with engineering and design in Agile / Scrum teams",
      "- Track KPIs such as activation, retention, conversion, and revenue",
      "- Lead go-to-market launches with marketing, sales, and customer success stakeholders", "",
      "Requirements:",
      "- 4+ years of product management experience in SaaS",
      "- Strong stakeholder management and cross-functional leadership",
      "- Proficiency with SQL, product analytics (Amplitude, Mixpanel), and Jira",
      "- Experience with roadmap planning, prioritization frameworks, and A/B testing",
      "- Experience shipping AI-powered product features",
      "- Excellent written and verbal communication"
    ].join("\n") },
    fin: { name: "Finance & Ops", template: "Finance & Operations", jd: [
      "Senior Financial Analyst, FP&A & Operations (2027 Benchmark)", "",
      "We are seeking a Senior Financial Analyst to drive FP&A, budgeting, and operational efficiency.", "",
      "Responsibilities:",
      "- Own budgeting, forecasting, and variance analysis across business units",
      "- Build financial models and monthly reporting for leadership",
      "- Analyze unit economics, cash flow, and profitability to support strategic decisions",
      "- Improve operational processes, reduce costs, and automate reporting",
      "- Partner with accounting on month-end close and reconciliation",
      "- Prepare board and executive presentations with clear recommendations", "",
      "Requirements:",
      "- 3+ years in FP&A, corporate finance, or operations",
      "- Advanced Excel and financial modeling skills",
      "- Experience with SQL, Power BI or Tableau, and ERP systems such as NetSuite or SAP",
      "- Strong understanding of P&L, balance sheet, and cash flow statements",
      "- Experience with process improvement and KPI dashboards",
      "- CPA or CFA preferred; detail-oriented with strong communication"
    ].join("\n") },
    mkt: { name: "Marketing & Growth", template: "Marketing & Growth", jd: [
      "Growth Marketing Manager (2027 Benchmark)", "",
      "We are looking for a Growth Marketing Manager to scale acquisition, activation, and revenue.", "",
      "Responsibilities:",
      "- Plan and execute growth experiments across paid, organic, and lifecycle channels",
      "- Manage paid media campaigns on Google Ads, LinkedIn Ads, and Meta Ads",
      "- Drive SEO and content marketing strategy to grow organic traffic",
      "- Build email marketing and marketing automation journeys (HubSpot, Marketo)",
      "- Run A/B testing and conversion rate optimization on landing pages",
      "- Report CAC, ROAS, pipeline, and funnel metrics to leadership", "",
      "Requirements:",
      "- 3+ years of growth or performance marketing experience",
      "- Hands-on Google Analytics (GA4), SEO, and marketing automation",
      "- Strong copywriting, campaign management, and data analysis skills",
      "- Experience with lead generation, demand generation, and attribution",
      "- Experience using AI tools for content and campaign optimization",
      "- Excellent communication and project management"
    ].join("\n") },
    sales: { name: "Sales / AE", template: "Sales & Account Executive", jd: [
      "Account Executive, Mid-Market SaaS (2027 Benchmark)", "",
      "We are looking for an Account Executive to own the full sales cycle for mid-market accounts.", "",
      "Responsibilities:",
      "- Prospect, qualify, and close new business through outbound and inbound pipeline",
      "- Run discovery calls, product demos, and value-based selling conversations",
      "- Manage pipeline in Salesforce and forecast accurately",
      "- Negotiate contracts and consistently meet or exceed quota",
      "- Partner with sales development, solutions engineering, and customer success",
      "- Use AI sales tools to research accounts and personalize outreach", "",
      "Requirements:",
      "- 2+ years of B2B SaaS sales or account executive experience",
      "- Track record of quota attainment and pipeline generation",
      "- Experience with Salesforce, HubSpot, Outreach, or Gong",
      "- Strong negotiation, presentation, and relationship building skills",
      "- Experience with MEDDICC or Challenger sales methodologies",
      "- Excellent communication and objection handling"
    ].join("\n") },
    exec: { name: "Executive", template: "Executive & Leadership", jd: [
      "VP / Director of Operations (2027 Benchmark)", "",
      "We are seeking an executive leader to drive strategy, operational excellence, and organizational growth.", "",
      "Responsibilities:",
      "- Set strategy, annual operating plans, and OKRs for the organization",
      "- Lead cross-functional teams and develop senior leaders",
      "- Own P&L, budget management, and resource allocation",
      "- Drive digital transformation, AI adoption, and change management",
      "- Build scalable processes, governance, and performance metrics",
      "- Partner with the board, investors, and executive stakeholders", "",
      "Requirements:",
      "- 10+ years of leadership experience with 5+ years managing managers",
      "- Proven P&L ownership and strategic planning track record",
      "- Experience leading organizational change and transformation",
      "- Strong executive communication, stakeholder management, and board reporting",
      "- Experience with mergers, acquisitions, or scaling operations",
      "- MBA preferred"
    ].join("\n") }
  };

  // ---------- helpers ----------
  function $(id) { return document.getElementById(id); }
  function words(text) { return (text.match(/[A-Za-z0-9][A-Za-z0-9+#.\-\/']*/g) || []); }
  function wordCount(text) { return (text.trim().match(/\S+/g) || []).length; }
  function norm(w) {
    w = w.toLowerCase().replace(/^[^a-z0-9+#.]+|[^a-z0-9+#]+$/g, "").replace(/\.+$/, "");
    if (/^(node|next|vue|react)\.js$/.test(w)) w = w;
    if (w.length > 4 && /ies$/.test(w)) w = w.slice(0, -3) + "y";
    else if (w.length > 3 && /(ses|xes|zes|ches|shes)$/.test(w)) w = w.slice(0, -2);
    else if (w.length > 3 && /s$/.test(w) && !/(ss|us|is)$/.test(w)) w = w.slice(0, -1);
    return w;
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function escRe(s) { return s.replace(/[.*+?^\${}()|[\]\\]/g, "\\$&"); }

  function tokenStream(text) {
    var lower = text.toLowerCase();
    var hits = [];
    PHRASES.forEach(function (p) {
      var re = new RegExp("(^|[^a-z0-9+#.])" + escRe(p) + "(?=$|[^a-z0-9+#])", "g");
      var m;
      while ((m = re.exec(lower)) !== null) {
        var start = m.index + m[1].length;
        hits.push({ start: start, end: start + p.length, phrase: p });
        re.lastIndex = start + p.length;
      }
    });
    hits.sort(function (a, b) { return a.start - b.start || (b.end - b.start) - (a.end - a.start); });
    var taken = [], last = -1;
    hits.forEach(function (h) { if (h.start >= last) { taken.push(h); last = h.end; } });
    var tokens = [], pos = 0;
    function plain(chunk) {
      words(chunk).forEach(function (w) { tokens.push({ t: norm(w), raw: w, phrase: false }); });
    }
    taken.forEach(function (h) {
      plain(lower.slice(pos, h.start));
      tokens.push({ t: h.phrase.replace(/-/g, " "), raw: h.phrase, phrase: true });
      pos = h.end;
    });
    plain(lower.slice(pos));
    return tokens;
  }

  function isStop(tok) {
    if (tok.phrase) return false;
    if (!tok.t) return true;
    if (STOP.has(tok.t)) return true;
    if (/^\d+([.,]\d+)?\+?$/.test(tok.t)) return true;
    if (tok.t.length < 2) return true;
    if (tok.t.length === 2 && !/^(ai|ml|qa|ui|ux|hr|bi|go|r|c|js|ts|pm|it)$/.test(tok.t)) return true;
    return false;
  }

  function extractKeywords(jd) {
    var toks = tokenStream(jd);
    var map = {};
    function add(key, display, weight, phrase) {
      if (!map[key]) map[key] = { key: key, display: display, count: 0, weight: 0, phrase: phrase };
      map[key].count += 1;
      map[key].weight += weight;
    }
    for (var i = 0; i < toks.length; i++) {
      var tk = toks[i];
      if (isStop(tk)) continue;
      add(tk.t, tk.phrase ? tk.raw : tk.raw.toLowerCase().replace(/^[^a-z0-9+#.]+|[^a-z0-9+#.]+$/g, ""), tk.phrase ? 2.2 : 1, tk.phrase);
    }
    for (var j = 0; j < toks.length - 1; j++) {
      var a = toks[j], b = toks[j + 1];
      if (a.phrase || b.phrase || isStop(a) || isStop(b)) continue;
      add(a.t + " " + b.t, (a.raw + " " + b.raw).toLowerCase(), 1.3, true);
    }
    var list = Object.keys(map).map(function (k) { return map[k]; });
    // Drop one-off ad-hoc bigrams; keep known phrases and repeated bigrams.
    list = list.filter(function (k) {
      var isBigram = k.key.indexOf(" ") >= 0;
      if (!isBigram) return true;
      if (PHRASES.map(function (p) { return p.replace(/-/g, " "); }).indexOf(k.key) >= 0) return true;
      return k.count >= 2;
    });
    list.forEach(function (k) { k.score = k.weight + Math.log(1 + k.count); });
    list.sort(function (a, b) { return b.score - a.score; });
    var top = list.slice(0, 30);
    // remove single words that only appear as part of a kept phrase? keep simple.
    return top;
  }

  function resumeIndex(resume) {
    var toks = tokenStream(resume);
    var set = new Set();
    for (var i = 0; i < toks.length; i++) {
      if (toks[i].t) set.add(toks[i].t);
      if (i < toks.length - 1) set.add(toks[i].t + " " + toks[i + 1].t);
    }
    var text = " " + resume.toLowerCase().replace(/[\u2010-\u2015]/g, "-").replace(/\s+/g, " ") + " ";
    return { set: set, text: text };
  }

  var VARIANTS = { "javascript": ["js"], "typescript": ["ts"], "kubernetes": ["k8s"], "postgresql": ["postgres"], "golang": ["go"], "aws": ["amazon web services"], "gcp": ["google cloud"], "ci/cd": ["ci cd", "cicd"], "machine learning": ["ml"] };

  function hasKeyword(idx, kw) {
    var k = kw.key;
    if (idx.set.has(k)) return true;
    if (k.indexOf("/") >= 0 && idx.set.has(k.replace(/\//g, " "))) return true;
    if (k.indexOf(" ") >= 0) {
      var re = new RegExp("(^|[^a-z0-9])" + escRe(k).replace(/ /g, "[\\s\\-\\/]+") + "(?=$|[^a-z0-9])");
      if (re.test(idx.text)) return true;
    }
    var v = VARIANTS[k] || [];
    for (var i = 0; i < v.length; i++) if (idx.set.has(v[i]) || idx.text.indexOf(" " + v[i] + " ") >= 0) return true;
    for (var key in VARIANTS) if (VARIANTS[key].indexOf(k) >= 0 && idx.set.has(key)) return true;
    return false;
  }

  // ---------- impact audit ----------
  var BULLET_RE = /^\s*([\u2022\u2023\u25E6\u2043\u2219\u00B7\*\-\u2013\u2014\u25AA\u25CF\u25CB\u27A2\uF0B7o]|\d+[.)])\s+/;
  function getBullets(resume) {
    var lines = resume.split(/\r?\n/);
    var bullets = [], current = null;
    lines.forEach(function (line) {
      if (BULLET_RE.test(line)) {
        if (current) bullets.push(current);
        current = line.replace(BULLET_RE, "").trim();
      } else if (current !== null && /^\s+\S/.test(line)) {
        current += " " + line.trim();
      } else {
        if (current) bullets.push(current);
        current = null;
      }
    });
    if (current) bullets.push(current);
    bullets = bullets.filter(function (b) { return wordCount(b) >= 3; });
    var fallback = false;
    if (bullets.length === 0) {
      fallback = true;
      bullets = lines.map(function (l) { return l.trim(); }).filter(function (l) { return wordCount(l) >= 8 && wordCount(l) <= 60; });
    }
    bullets.fallback = fallback;
    return bullets;
  }
  var METRIC_RE = /(\d+(\.\d+)?\s?%|[$€£]\s?\d|\d+(\.\d+)?\s?(k|m|mm|bn|b)\b|\b\d+(\.\d+)?\s?(x|percent|hours?|hrs?|days?|weeks?|months?|minutes?|seconds?|ms|users?|customers?|clients?|accounts?|engineers?|people|employees?|members?|teams?|stores?|locations?|sites?|requests?|events?|transactions?|records?|releases?|projects?|markets?|countries|points?|pts?)\b|\b\d{1,3}(,\d{3})+\b|\b\d+(\.\d+)?\b|\b(doubled|tripled|halved|twice)\b)/i;

  function impactAudit(resume) {
    var bullets = getBullets(resume);
    var quant = bullets.filter(function (b) { return METRIC_RE.test(b); });
    var weak = [];
    WEAK.forEach(function (w) {
      var m = resume.match(w.re);
      if (m && m.length) weak.push({ label: w.label, count: m.length });
    });
    var weakTotal = weak.reduce(function (s, w) { return s + w.count; }, 0);
    var ratio = bullets.length ? quant.length / bullets.length : 0;
    var score = bullets.length ? Math.round(Math.min(1, ratio / 0.7) * 100) : 0;
    score = Math.max(0, score - Math.min(30, weakTotal * 6));
    return { bullets: bullets, fallback: !!bullets.fallback, quant: quant.length, unquant: bullets.length - quant.length, ratio: ratio, weak: weak, weakTotal: weakTotal, score: score };
  }

  // ---------- structure ----------
  function structureAudit(resume) {
    var lines = resume.split(/\r?\n/);
    var checks = [];
    var found = {};
    SECTIONS.forEach(function (s) {
      found[s.key] = lines.some(function (l) { return l.trim().length < 45 && s.re.test(l); });
    });
    ["Experience", "Skills", "Education"].forEach(function (k) {
      checks.push({ status: found[k] ? "pass" : "fail", label: k + " section heading", detail: found[k] ? "Found a standard \"" + k + "\" heading." : "Add a clear \"" + k + "\" heading so parsers can label this section." });
    });
    checks.push({ status: found.Summary ? "pass" : "warn", label: "Summary section", detail: found.Summary ? "Found a summary/profile heading." : "Optional, but a short summary with your target title helps recruiters and keyword matching." });

    var email = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(resume);
    var phone = /(\+?\d[\d\s().\-]{8,}\d)/.test(resume);
    var linkedin = /linkedin\.com\/(in\/)?[A-Za-z0-9\-_%]+/i.test(resume);
    checks.push({ status: email ? "pass" : "fail", label: "Email address", detail: email ? "Email detected." : "No email address found in the resume text." });
    checks.push({ status: phone ? "pass" : "warn", label: "Phone number", detail: phone ? "Phone number detected." : "No phone number detected." });
    checks.push({ status: linkedin ? "pass" : "warn", label: "LinkedIn URL", detail: linkedin ? "LinkedIn profile detected." : "Consider adding your LinkedIn URL." });

    var wc = wordCount(resume);
    var wcStatus = wc >= 250 && wc <= 1000 ? "pass" : (wc >= 180 && wc <= 1200 ? "warn" : "fail");
    checks.push({ status: wcStatus, label: "Length: " + wc + " words", detail: wcStatus === "pass" ? "Within the typical 250–1,000 word range for a 1–2 page resume." : (wc < 250 ? "On the short side; add quantified accomplishments if you have relevant experience." : "Long; consider trimming to the most relevant, recent accomplishments.") });

    var dates = resume.match(/\b(19|20)\d{2}\b/g) || [];
    checks.push({ status: dates.length >= 2 ? "pass" : "warn", label: "Employment dates", detail: dates.length >= 2 ? "Dates detected; keep one consistent format such as \"Mar 2022 – Present\"." : "Few or no dates found. Include start and end dates for each role." });

    var flags = [];
    var tableLines = lines.filter(function (l) { return /^\s*\|/.test(l) || /\|\s*$/.test(l) || /\t.*\t/.test(l); });
    if (tableLines.length >= 3) flags.push("Possible table or multi-column layout (" + tableLines.length + " lines with several separators). Parsers can read these out of order.");
    var odd = resume.match(/[\u2605\u2606\u25D0\u25D1\u25D2\u25D3\u25A0\u25A1\u2588\u2589\u258A\u258B\u258C\u2591\u2592\u2593\u2B50\u2713\u2714\u27A4]/g) || [];
    if (odd.length >= 3) flags.push("Decorative symbols or skill-rating icons detected (" + odd.length + "). Use plain text and standard bullets instead.");
    if (/[\uE000-\uF8FF]|[\uD800-\uDBFF][\uDC00-\uDFFF]/.test(resume)) flags.push("Icons or symbol-font characters found. Replace them with standard characters.");
    var firstPerson = (resume.match(/\b(I|me|my|myself)\b/g) || []).length;
    if (firstPerson >= 4) flags.push("First-person pronouns used " + firstPerson + " times. Resume bullets usually omit \"I\" and start with an action verb.");
    checks.push({ status: flags.length === 0 ? "pass" : "warn", label: "Formatting red flags", detail: flags.length === 0 ? "No table, column, icon, or symbol issues detected in the text." : flags.join(" ") });

    var pts = { pass: 1, warn: 0.5, fail: 0 };
    var score = Math.round(100 * checks.reduce(function (s, c) { return s + pts[c.status]; }, 0) / checks.length);
    return { checks: checks, score: score, words: wc };
  }

  // ---------- overall ----------
  function analyze(resume, jd) {
    var kws = extractKeywords(jd);
    var idx = resumeIndex(resume);
    var matched = [], missing = [], totalW = 0, matchW = 0;
    var maxScore = kws.length ? kws[0].score : 1;
    kws.forEach(function (k) {
      var w = k.score;
      totalW += w;
      k.priority = k.score >= maxScore * 0.55 ? "high" : "med";
      if (hasKeyword(idx, k)) { matched.push(k); matchW += w; }
      else missing.push(k);
    });
    var kwScore = totalW ? Math.round(100 * matchW / totalW) : 0;
    var impact = impactAudit(resume);
    var structure = structureAudit(resume);
    var overall = Math.round(0.5 * kwScore + 0.25 * impact.score + 0.25 * structure.score);
    return { overall: overall, kwScore: kwScore, keywords: kws, matched: matched, missing: missing, impact: impact, structure: structure };
  }

  // ---------- UI ----------
  var resumeEl, jdEl;
  function setCount() {
    $("resume-count").textContent = wordCount(resumeEl.value) + " words";
    $("jd-count").textContent = wordCount(jdEl.value) + " words";
  }
  function color(score) { return score >= 75 ? "#15803d" : score >= 50 ? "#d97706" : "#dc2626"; }
  function verdict(score) {
    if (score >= 85) return "Excellent match. Your resume aligns closely with this job description.";
    if (score >= 75) return "Strong match. A few targeted tweaks could make it even sharper.";
    if (score >= 50) return "Partial match. Add relevant missing keywords and quantify more bullets.";
    return "Low match. Tailor your resume to this role using the suggestions below.";
  }
  function pills(el, list, cls, emptyText) {
    el.innerHTML = "";
    if (!list.length) { var s = document.createElement("span"); s.className = "muted small"; s.textContent = emptyText; el.appendChild(s); return; }
    list.forEach(function (k) {
      var p = document.createElement("span");
      var c = typeof cls === "function" ? cls(k) : cls;
      p.className = "pill " + c;
      p.appendChild(document.createTextNode(k.display));
      if (c !== "match" && k.count > 1) { var t = document.createElement("span"); t.className = "tag"; t.textContent = "×" + k.count; p.appendChild(t); }
      el.appendChild(p);
    });
  }
  function render(r) {
    $("results").hidden = false;
    $("score-num").textContent = r.overall;
    var C = 2 * Math.PI * 52;
    var fg = $("ring-fg");
    fg.style.strokeDasharray = C;
    fg.style.strokeDashoffset = C * (1 - r.overall / 100);
    fg.style.stroke = color(r.overall);
    $("score-verdict").textContent = verdict(r.overall);
    [["kw", r.kwScore], ["impact", r.impact.score], ["struct", r.structure.score]].forEach(function (p) {
      $(p[0] + "-score").textContent = p[1] + "/100";
      var b = $(p[0] + "-bar"); b.style.width = p[1] + "%"; b.style.background = color(p[1]);
    });
    $("matched-count").textContent = r.matched.length;
    $("missing-count").textContent = r.missing.length;
    pills($("matched-pills"), r.matched, "match", "No job description keywords were found in your resume.");
    pills($("missing-pills"), r.missing, function (k) { return k.priority === "high" ? "miss-high" : "miss-med"; }, "Great — no important keywords are missing.");

    var im = r.impact;
    $("bullet-total").textContent = im.bullets.length;
    $("bullet-quant").textContent = im.quant;
    $("bullet-unquant").textContent = im.unquant;
    $("quant-bar").style.width = Math.round(im.ratio * 100) + "%";
    $("quant-bar").style.background = color(Math.round(im.ratio * 100));
    var notes = $("impact-notes"); notes.innerHTML = "";
    var msgs = [];
    if (!im.bullets.length) msgs.push("No bullet points detected. Use bullet points starting with an action verb so recruiters and parsers can scan achievements.");
    else {
      if (im.fallback) msgs.push("No bullet markers detected, so sentence-like lines were analyzed instead.");
      msgs.push(Math.round(im.ratio * 100) + "% of your bullets include a number, percentage, dollar amount, or measurable scope. Aim for most bullets.");
    }
    if (im.unquant > 0) msgs.push(im.unquant + " bullet" + (im.unquant === 1 ? "" : "s") + " could be strengthened with a measurable result (time saved, revenue, %, volume, team size).");
    msgs.forEach(function (m) { var li = document.createElement("li"); li.textContent = m; notes.appendChild(li); });
    var wl = $("weak-list"); wl.innerHTML = "";
    $("weak-wrap").hidden = im.weak.length === 0;
    im.weak.forEach(function (w) {
      var li = document.createElement("li");
      var st = document.createElement("strong"); st.textContent = "\"" + w.label + "\"";
      li.appendChild(st);
      li.appendChild(document.createTextNode(" ×" + w.count + " — replace with a direct action verb such as Led, Built, Delivered, or Reduced."));
      wl.appendChild(li);
    });

    var sl = $("struct-list"); sl.innerHTML = "";
    r.structure.checks.forEach(function (c) {
      var li = document.createElement("li"); li.className = c.status;
      var ic = document.createElement("span"); ic.className = "ic"; ic.textContent = c.status === "pass" ? "✓" : c.status === "warn" ? "!" : "✕";
      var tx = document.createElement("span");
      var st = document.createElement("strong"); st.textContent = c.label;
      var d = document.createElement("span"); d.className = "detail"; d.textContent = c.detail;
      tx.appendChild(st); tx.appendChild(d);
      li.appendChild(ic); li.appendChild(tx); sl.appendChild(li);
    });
    $("print-date").textContent = "Generated " + new Date().toLocaleString() + " · Processed locally in your browser";
  }

  function run(scroll) {
    var resume = resumeEl.value.trim(), jd = jdEl.value.trim();
    var msg = $("form-msg");
    if (wordCount(resume) < 20 || wordCount(jd) < 15) {
      msg.textContent = "Please paste both your resume and the job description (or click \"Load Sample Resume & JD\").";
      return;
    }
    msg.textContent = "";
    try {
      render(analyze(resume, jd));
      if (scroll !== false) $("results").scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) {
      msg.textContent = "Something went wrong while analyzing. Please check your text and try again.";
      if (window.console) console.error(e);
    }
  }

  function loadFile(file) {
    if (!file) return;
    var ok = /\.(txt|md|markdown)$/i.test(file.name) || /^text\//.test(file.type);
    if (!ok) { $("form-msg").textContent = "Please upload a .txt or .md file, or paste text copied from your Word/PDF resume."; return; }
    var reader = new FileReader();
    reader.onload = function () { resumeEl.value = String(reader.result || "").replace(/^---[\s\S]*?---\n/, ""); setCount(); $("form-msg").textContent = "Loaded " + file.name + "."; };
    reader.onerror = function () { $("form-msg").textContent = "Could not read that file."; };
    reader.readAsText(file);
  }


  function applyPreset(key, chip) {
    var p = PRESETS[key];
    if (!p) return;
    jdEl.value = p.jd;
    Array.prototype.forEach.call(document.querySelectorAll(".preset-chip"), function (c) { c.classList.toggle("active", c === chip); });
    var usedSample = false;
    if (!resumeEl.value.trim()) { resumeEl.value = SAMPLE_RESUME; usedSample = true; }
    setCount();
    var note = $("preset-note");
    if (note) {
      note.innerHTML = "";
      note.appendChild(document.createTextNode("Loaded the 2027 " + p.name + " benchmark job description" + (usedSample ? " and a sample resume (paste your own to score it)" : "") + ". Matching toolkit template: " + p.template + ". "));
      var a = document.createElement("a");
      a.href = "#toolkit"; a.setAttribute("data-checkout", "");
      a.textContent = "Get the " + p.template + " template in the $29 toolkit →";
      note.appendChild(a);
      note.hidden = false;
    }
    $("form-msg").textContent = "";
    run(true);
  }

  function init() {
    resumeEl = $("resume"); jdEl = $("jd");
    resumeEl.addEventListener("input", setCount);
    jdEl.addEventListener("input", setCount);
    $("analyze-btn").addEventListener("click", function () { run(true); });
    $("sample-btn").addEventListener("click", function () { resumeEl.value = SAMPLE_RESUME; jdEl.value = SAMPLE_JD; setCount(); run(true); });
    $("clear-btn").addEventListener("click", function () { resumeEl.value = ""; jdEl.value = ""; setCount(); $("results").hidden = true; $("form-msg").textContent = ""; var pn = $("preset-note"); if (pn) pn.hidden = true; Array.prototype.forEach.call(document.querySelectorAll(".preset-chip"), function (c) { c.classList.remove("active"); }); });
    Array.prototype.forEach.call(document.querySelectorAll(".preset-chip"), function (chip) {
      chip.addEventListener("click", function () { applyPreset(chip.getAttribute("data-preset"), chip); });
    });
    $("print-btn").addEventListener("click", function () { window.print(); });
    $("resume-file").addEventListener("change", function (e) { loadFile(e.target.files && e.target.files[0]); e.target.value = ""; });
    var dz = $("dropzone");
    ["dragenter", "dragover"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("drag"); }); });
    ["dragleave", "drop"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("drag"); }); });
    dz.addEventListener("drop", function (e) { var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; loadFile(f); });
    window.addEventListener("dragover", function (e) { e.preventDefault(); });
    window.addEventListener("drop", function (e) { e.preventDefault(); });
    setCount();
  }

  if (typeof window !== "undefined" && typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
    window.ClearATS = { analyze: analyze, extractKeywords: extractKeywords, PRESETS: PRESETS, SAMPLE_RESUME: SAMPLE_RESUME, SAMPLE_JD: SAMPLE_JD };
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { analyze: analyze };
})();

/* ===== ClearATS checkout modal (crypto instant + card waitlist) ===== */
(function () {
  "use strict";
  var WALLET = "AqvY47ossjGr3XugMT29oPb2sPSZ3ocHJYTiZhX4JbEB";
  var USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
  var MIN_USDC = 28.5;
  var MIN_SOL = 0.45;
  // api.mainnet-beta.solana.com rejects browser (Origin) requests with 403, so the CORS-friendly public mainnet RPC is tried first.
  var RPCS = ["https://solana-rpc.publicnode.com", "https://api.mainnet-beta.solana.com"];
  var SUPPORT = "h3vvhbmr+clearats@mail.grokbot.com";
  var DL_KEY = "clearats_unlocked_v1";
  // Download location is assembled only after on-chain verification succeeds.
  function dlUrl() { return "./" + ["downloads", ["clearats", "2027", "toolkit", "9f4c2e"].join("-") + ".zip"].join("/"); }

  function $(id) { return document.getElementById(id); }
  var lastFocus = null;

  function copyText(text, btn) {
    function done(ok) {
      var orig = btn.getAttribute("data-label") || btn.textContent;
      btn.setAttribute("data-label", orig);
      btn.textContent = ok ? "Copied!" : "Copy failed";
      setTimeout(function () { btn.textContent = orig; }, 1800);
    }
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", "");
        ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta); done(ok);
      } catch (e) { done(false); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    } else fallback();
  }

  var TABS = ["crypto", "btc", "card"];
  function setTab(which) {
    TABS.forEach(function (k) {
      var tab = $("co-tab-" + k), panel = $("co-panel-" + k), on = k === which;
      tab.classList.toggle("active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
      panel.hidden = !on;
    });
  }

  function openModal(e) {
    if (e) e.preventDefault();
    var m = $("checkout-modal");
    lastFocus = document.activeElement;
    m.hidden = false;
    document.body.classList.add("co-open");
    setTab("crypto");
    restoreUnlock();
    fetchSolPrice();
    fetchBtcPrice();
    setTimeout(function () { $("co-close").focus(); }, 30);
  }
  function closeModal() {
    $("checkout-modal").hidden = true;
    document.body.classList.remove("co-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  var priceFetched = false;
  function fetchSolPrice() {
    if (priceFetched) return;
    priceFetched = true;
    try {
      var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var t = ctrl ? setTimeout(function () { ctrl.abort(); }, 6000) : null;
      fetch("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd", ctrl ? { signal: ctrl.signal } : {})
        .then(function (r) { if (!r.ok) throw new Error("price " + r.status); return r.json(); })
        .then(function (j) {
          if (t) clearTimeout(t);
          var p = j && j.solana && Number(j.solana.usd);
          if (p > 0) $("co-sol-equiv").textContent = "or ≈ " + (29 / p).toFixed(3) + " SOL ($29 worth of SOL)";
        })
        .catch(function () { priceFetched = false; });
    } catch (e) { priceFetched = false; }
  }

  function status(kind, msg) {
    var s = $("co-status");
    s.hidden = !msg;
    s.className = "co-status " + kind;
    s.textContent = msg || "";
  }

  function showDownload() {
    var w = $("co-download-wrap");
    w.innerHTML = "";
    var a = document.createElement("a");
    a.className = "btn co-download";
    a.id = "co-download";
    a.href = dlUrl();
    a.setAttribute("download", "ClearATS-2027-Career-Toolkit.zip");
    a.textContent = "Download ClearATS 2027 Career Toolkit (.zip)";
    w.appendChild(a);
    w.hidden = false;
    $("co-fallback").hidden = true;
  }

  function restoreUnlock() {
    try { if (localStorage.getItem(DL_KEY) === "1") { status("success", "Payment verified. Your download is ready."); showDownload(); } } catch (e) {}
  }

  function showFallback(sig) {
    var f = $("co-fallback");
    f.innerHTML = "";
    var p = document.createElement("p");
    p.textContent = "We couldn't reach the Solana network right now. Email us your transaction signature and we'll send your download right away.";
    var a = document.createElement("a");
    a.className = "btn btn-secondary btn-block";
    a.id = "co-fallback-mail";
    a.href = "mailto:" + SUPPORT + "?subject=" + encodeURIComponent("ClearATS payment verification") +
      "&body=" + encodeURIComponent("Hi ClearATS, here is my Solana transaction signature for the 2027 Career Toolkit:\n\n" + (sig || ""));
    a.textContent = "Email transaction signature for manual delivery";
    f.appendChild(p); f.appendChild(a);
    f.hidden = false;
  }

  function rpc(url, sig) {
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var t = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getTransaction", params: [sig, { encoding: "jsonParsed", commitment: "confirmed", maxSupportedTransactionVersion: 0 }] }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (t) clearTimeout(t);
      if (!r.ok) { var err = new Error("rpc http " + r.status); err.network = true; throw err; }
      return r.json();
    }, function (e) { if (t) clearTimeout(t); e.network = true; throw e; }).then(function (j) {
      if (j && j.error) {
        var code = j.error.code;
        if (code === -32602) return { result: null, invalid: true };
        var er = new Error(j.error.message || "rpc error"); er.network = true; throw er;
      }
      return j;
    });
  }

  function checkPayment(tx) {
    var meta = tx.meta;
    if (!meta) return { ok: false, reason: "Transaction details are unavailable yet. Wait a few seconds and try again." };
    if (meta.err !== null && meta.err !== undefined) return { ok: false, reason: "That transaction failed on-chain, so no payment was received." };

    function sum(list) {
      var total = 0;
      (list || []).forEach(function (b) {
        if (b && b.mint === USDC_MINT && b.owner === WALLET) {
          var ui = b.uiTokenAmount || {};
          total += ui.uiAmountString !== undefined ? Number(ui.uiAmountString) : Number(ui.uiAmount || 0);
        }
      });
      return total;
    }
    var usdc = sum(meta.postTokenBalances) - sum(meta.preTokenBalances);
    if (usdc >= MIN_USDC) return { ok: true, via: usdc.toFixed(2) + " USDC" };

    var keys = (tx.transaction && tx.transaction.message && tx.transaction.message.accountKeys) || [];
    var idx = -1;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if ((typeof k === "string" ? k : k && k.pubkey) === WALLET) { idx = i; break; }
    }
    if (idx >= 0 && meta.preBalances && meta.postBalances) {
      var sol = (meta.postBalances[idx] - meta.preBalances[idx]) / 1e9;
      if (sol >= MIN_SOL) return { ok: true, via: sol.toFixed(4) + " SOL" };
      if (sol > 0) return { ok: false, reason: "This transaction sent " + sol.toFixed(4) + " SOL to the wallet, which is below the required amount ($29)." };
    }
    if (usdc > 0) return { ok: false, reason: "This transaction sent " + usdc.toFixed(2) + " USDC to the wallet, which is below the required 29 USDC." };
    return { ok: false, reason: "No payment of 29 USDC (or equivalent SOL) to the ClearATS wallet was found in this transaction." };
  }

  function verify() {
    var input = $("co-tx");
    var raw = (input.value || "").trim();
    var m = raw.match(/(?:tx\/|signature=)([1-9A-HJ-NP-Za-km-z]{64,90})/);
    if (m) raw = m[1];
    input.classList.remove("invalid");
    $("co-fallback").hidden = true;
    if (!raw) { input.classList.add("invalid"); status("error", "Please paste your Solana transaction signature."); return; }
    if (!/^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(raw)) {
      input.classList.add("invalid");
      status("error", "That doesn't look like a valid Solana transaction signature. It should be about 87–88 letters and numbers (no spaces). Copy it from your wallet's transaction details.");
      return;
    }
    var btn = $("co-verify");
    btn.disabled = true; btn.textContent = "Verifying on Solana…";
    status("info", "Checking the transaction on Solana mainnet…");

    function finish() { btn.disabled = false; btn.textContent = "Verify & Unlock Instant Download"; }

    function attempt(i) {
      if (i >= RPCS.length) {
        finish();
        status("error", "We couldn't reach the Solana network to verify your payment. Your payment is safe — use the email option below.");
        showFallback(raw);
        return;
      }
      rpc(RPCS[i], raw).then(function (j) {
        if (j.invalid) { finish(); input.classList.add("invalid"); status("error", "That transaction signature is not valid."); return; }
        var tx = j.result;
        if (!tx) {
          finish();
          status("error", "Transaction not found on Solana mainnet yet. If you just paid, wait ~30 seconds and try again, and make sure you copied the transaction signature (not a wallet address).");
          return;
        }
        var res = checkPayment(tx);
        finish();
        if (res.ok) {
          status("success", "Payment verified (" + res.via + "). Thank you! Your download is ready.");
          try { localStorage.setItem(DL_KEY, "1"); } catch (e) {}
          showDownload();
        } else {
          status("error", res.reason);
        }
      }, function () { attempt(i + 1); });
    }
    attempt(0);
  }


  // ---------- Bitcoin checkout ----------
  var BTC_ADDR = "bc1qyrudv78x73yfxxdjya2clvll0th2jzxvnr60kj";
  var BTC_PRICE_USD = 0;          // live BTC/USD from mempool.space; 0 = unknown
  var BTC_FALLBACK_AMOUNT = 0.00030;
  var BTC_FALLBACK_MIN_SATS = 25000;
  var btcPricePromise = null;
  function fetchBtcPrice(force) {
    if (btcPricePromise && !force) return btcPricePromise;
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var t = ctrl ? setTimeout(function () { ctrl.abort(); }, 7000) : null;
    btcPricePromise = fetch("https://mempool.space/api/v1/prices", ctrl ? { signal: ctrl.signal, cache: "no-store" } : { cache: "no-store" })
      .then(function (r) { if (t) clearTimeout(t); if (!r.ok) throw new Error("price " + r.status); return r.json(); })
      .then(function (j) {
        var p = j && Number(j.USD);
        if (p > 0) {
          BTC_PRICE_USD = p;
          var amt = 29 / p;
          $("co-btc-amount").textContent = "≈ " + amt.toFixed(8).replace(/0+$/, "").replace(/\.$/, "") + " BTC";
          $("co-btc-usd").textContent = "($29 worth of BTC at $" + Math.round(p).toLocaleString("en-US") + "/BTC)";
          $("co-btc-pay").href = "bitcoin:" + BTC_ADDR + "?amount=" + amt.toFixed(8) + "&label=ClearATS&message=ClearATS%202027%20Career%20Toolkit";
        }
        return BTC_PRICE_USD;
      })
      .catch(function () {
        if (t) clearTimeout(t);
        btcPricePromise = null;
        $("co-btc-amount").textContent = "≈ " + BTC_FALLBACK_AMOUNT.toFixed(5) + " BTC";
        return 0;
      });
    return btcPricePromise;
  }

  function btcStatus(kind, msg) {
    var s = $("co-btc-status");
    s.hidden = !msg;
    s.className = "co-status " + kind;
    s.textContent = msg || "";
  }

  function showBtcFallback(txid) {
    var f = $("co-btc-fallback");
    f.innerHTML = "";
    var p = document.createElement("p");
    p.textContent = "We couldn't reach the Bitcoin network right now. Email us your transaction ID and we'll send your download right away.";
    var a = document.createElement("a");
    a.className = "btn btn-secondary btn-block";
    a.id = "co-btc-fallback-mail";
    a.href = "mailto:" + SUPPORT + "?subject=" + encodeURIComponent("ClearATS Bitcoin payment verification") +
      "&body=" + encodeURIComponent("Hi ClearATS, here is my Bitcoin transaction ID for the 2027 Career Toolkit:\n\n" + (txid || ""));
    a.textContent = "Email transaction ID for manual delivery";
    f.appendChild(p); f.appendChild(a);
    f.hidden = false;
  }

  function checkBtcPayment(tx, price) {
    var sats = 0;
    (tx.vout || []).forEach(function (o) {
      if (o && typeof o.scriptpubkey_address === "string" && o.scriptpubkey_address.toLowerCase() === BTC_ADDR) sats += Number(o.value) || 0;
    });
    var confirmed = !!(tx.status && tx.status.confirmed);
    var state = confirmed ? "confirmed" : "seen in mempool";
    if (sats <= 0) return { ok: false, reason: "No payment to the ClearATS Bitcoin address was found in this transaction. Make sure you paid bc1qyrudv78x73yfxxdjya2clvll0th2jzxvnr60kj on the Bitcoin network." };
    var btc = (sats / 1e8).toFixed(8).replace(/0+$/, "");
    if (price > 0) {
      var usd = sats / 1e8 * price;
      if (usd >= 27) return { ok: true, via: btc + " BTC ≈ $" + usd.toFixed(2) + ", " + state };
      return { ok: false, reason: "This transaction sent " + btc + " BTC (≈ $" + usd.toFixed(2) + ") to the ClearATS address, which is below the required $29. Email us if you believe this is an error." };
    }
    if (sats >= BTC_FALLBACK_MIN_SATS) return { ok: true, via: btc + " BTC, " + state };
    return { ok: false, reason: "This transaction sent " + btc + " BTC to the ClearATS address, which is below the required amount ($29)." };
  }

  function verifyBtc() {
    var input = $("co-btc-tx");
    var raw = (input.value || "").trim();
    var m = raw.match(/(?:tx\/|txid=)([0-9a-fA-F]{64})/);
    if (m) raw = m[1];
    raw = raw.toLowerCase();
    input.classList.remove("invalid");
    $("co-btc-fallback").hidden = true;
    if (!raw) { input.classList.add("invalid"); btcStatus("error", "Please paste your Bitcoin transaction ID."); return; }
    if (/^(bc1|[13])[a-z0-9]{20,}$/i.test(raw) && !/^[0-9a-f]{64}$/.test(raw)) { input.classList.add("invalid"); btcStatus("error", "That looks like a Bitcoin address, not a transaction ID. Paste the 64-character transaction ID from your wallet's transaction details."); return; }
    if (!/^[0-9a-f]{64}$/.test(raw)) { input.classList.add("invalid"); btcStatus("error", "That doesn't look like a valid Bitcoin transaction ID. It should be exactly 64 letters (a–f) and numbers."); return; }
    var btn = $("co-btc-verify");
    btn.disabled = true; btn.textContent = "Verifying on Bitcoin…";
    btcStatus("info", "Checking the transaction on the Bitcoin blockchain…");
    function finish() { btn.disabled = false; btn.textContent = "Verify & Unlock Instant Download"; }

    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var t = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
    Promise.all([
      fetch("https://mempool.space/api/tx/" + raw, ctrl ? { signal: ctrl.signal, cache: "no-store" } : { cache: "no-store" }).then(function (r) {
        if (t) clearTimeout(t);
        if (r.status === 404) return null;
        if (r.status === 400) return { invalid: true };
        if (!r.ok) { var e = new Error("http " + r.status); e.network = true; throw e; }
        return r.json();
      }, function (e) { if (t) clearTimeout(t); e.network = true; throw e; }),
      BTC_PRICE_USD > 0 ? Promise.resolve(BTC_PRICE_USD) : fetchBtcPrice(true)
    ]).then(function (out) {
      finish();
      var tx = out[0], price = out[1] || 0;
      if (!tx) { btcStatus("error", "Transaction not found on the Bitcoin network yet. If you just paid, wait ~30 seconds and try again, and make sure you copied the transaction ID (not a wallet address)."); return; }
      if (tx.invalid || !tx.vout) { input.classList.add("invalid"); btcStatus("error", "That transaction ID is not valid."); return; }
      var res = checkBtcPayment(tx, price);
      if (res.ok) {
        btcStatus("success", "Payment verified (" + res.via + "). Thank you! Your download is ready.");
        try { localStorage.setItem(DL_KEY, "1"); } catch (e) {}
        showDownload();
      } else {
        btcStatus("error", res.reason);
      }
    }, function () {
      finish();
      btcStatus("error", "We couldn't reach the Bitcoin network to verify your payment. Your payment is safe — use the email option below.");
      showBtcFallback(raw);
    });
  }

  function initCheckout() {
    if (!$("checkout-modal")) return;
    // Delegated so dynamically added checkout links (e.g. role preset note) work too.
    document.addEventListener("click", function (e) {
      var el = e.target && e.target.closest ? e.target.closest("#checkout-btn, [data-checkout], a[href='#checkout'], a[href='#checkout-setup']") : null;
      if (el) openModal(e);
    });
    $("co-close").addEventListener("click", closeModal);
    $("checkout-modal").addEventListener("click", function (e) { if (e.target === $("checkout-modal")) closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("checkout-modal").hidden) closeModal(); });
    TABS.forEach(function (k) { $("co-tab-" + k).addEventListener("click", function () { setTab(k); }); });
    document.querySelector(".co-tabs").addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var cur = 0;
      TABS.forEach(function (k, i) { if ($("co-tab-" + k).classList.contains("active")) cur = i; });
      var next = TABS[(cur + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length];
      setTab(next); $("co-tab-" + next).focus();
    });
    $("co-copy-btc").addEventListener("click", function () { copyText(BTC_ADDR, this); });
    $("co-btc-verify").addEventListener("click", verifyBtc);
    $("co-btc-tx").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); verifyBtc(); } });
    $("co-copy-addr").addEventListener("click", function () { copyText(WALLET, this); });
    $("co-copy-email").addEventListener("click", function () { copyText(SUPPORT, this); });
    $("co-verify").addEventListener("click", verify);
    $("co-tx").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); verify(); } });
    if (location.hash === "#checkout") openModal();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initCheckout); else initCheckout();
  window.ClearATSCheckout = { checkPayment: checkPayment, checkBtcPayment: checkBtcPayment };
})();
