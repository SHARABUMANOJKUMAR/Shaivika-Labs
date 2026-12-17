import {
  GraduationCap,
  HeartPulse,
  BarChart3,
  Sprout,
  Cpu,
  Bot,
  Globe2,
  ShieldCheck,
  Palette,
} from 'lucide-react';

import educationAiImg from '../assets/domains/education-ai.jpg';
import healthcareAiImg from '../assets/domains/healthcare-ai.jpg';
import businessAiImg from '../assets/domains/business-ai.jpg';
import agricultureAiImg from '../assets/domains/agriculture-ai.jpg';
import roboticsAiImg from '../assets/domains/robotics-ai.jpg';
import climateAiImg from '../assets/domains/climate-ai.jpg';
import cybersecurityAiImg from '../assets/domains/cybersecurity-ai.jpg';
import creativeAiImg from '../assets/domains/creative-ai.jpg';
import ecosystemGlobeImg from '../assets/illustrations/ecosystem-globe.png';

export const EXTRA_ECOSYSTEM_DOMAINS = [
  {
    id: 'robotics',
    title: 'Robotics & Automation',
    shortTitle: 'Robotics',
    ideaDomain: 'Robotics',
    icon: Bot,
    image: roboticsAiImg,
    ctaLabel: 'Explore World of Robotics System in AI',
    worldTitle: 'World of Robotics System in AI',
    worldSubtitle:
      'Autonomous machines, embodied foundation models, warehouse fleets, and spatial perception bringing AI into the physical world.',
    fullDescription:
      'Advancing intelligent hardware with embodied AI models, simulation-trained manipulation, autonomous aerial navigation, and smart industrial robotics.',
    focusAreas: [
      'Embodied foundation models & dexterous manipulation',
      'Physics simulation & sim-to-real robot training',
      'Autonomous inspection drones & warehouse fleets',
    ],
    platforms: [
      {
        name: 'NVIDIA Isaac Sim',
        category: 'Robot Simulation',
        url: 'https://developer.nvidia.com/isaac/sim',
        summary:
          'Photorealistic, physically accurate virtual environment for training, testing, and validating AI-driven robots before physical deployment.',
        capabilities: ['Synthetic Data', 'Sim-to-Real', 'ROS 2 Ready'],
      },
      {
        name: 'Figure AI',
        category: 'Humanoid Robotics',
        url: 'https://www.figure.ai',
        summary:
          'General-purpose autonomous humanoid robots powered by end-to-end vision-language-action neural networks for real-world manipulation.',
        capabilities: ['Vision-Language-Action', 'Speech Reasoning', 'Dexterous Tasks'],
      },
      {
        name: 'Boston Dynamics Orbit',
        category: 'Fleet Intelligence',
        url: 'https://bostondynamics.com/products/orbit/',
        summary:
          'Centralized AI fleet management software for autonomous Spot and Stretch robots conducting industrial site inspections.',
        capabilities: ['Thermal Anomaly AI', 'Autonomous Patrols', 'Fleet Analytics'],
      },
      {
        name: 'Covariant',
        category: 'Warehouse AI',
        url: 'https://covariant.ai',
        summary:
          'Robotic Foundation Models (RFM-1) giving warehouse picking arms human-like adaptability across millions of unseen SKUs.',
        capabilities: ['RFM-1 Foundation Model', 'Bin Picking', 'Multimodal Control'],
      },
      {
        name: 'Skydio Autonomy',
        category: 'Autonomous Drones',
        url: 'https://www.skydio.com',
        summary:
          '360-degree onboard computer vision and obstacle avoidance enabling autonomous 3D scanning of bridges, energy grids, and facilities.',
        capabilities: ['3D Spatial Mapping', 'Obstacle Avoidance', 'Edge Vision'],
      },
      {
        name: 'Physical Intelligence (π)',
        category: 'Embodied AI',
        url: 'https://www.physicalintelligence.company',
        summary:
          'Developing generalist robot foundation models capable of controlling diverse robotic bodies across everyday physical tasks.',
        capabilities: ['Generalist Policies', 'Cross-Embodiment', 'Tactile Reasoning'],
      },
    ],
  },
  {
    id: 'climate',
    title: 'Climate & Clean Energy',
    shortTitle: 'Climate & Energy',
    ideaDomain: 'Climate Tech',
    icon: Globe2,
    image: climateAiImg,
    ctaLabel: 'Explore World of Climate & Energy System in AI',
    worldTitle: 'World of Climate & Energy System in AI',
    worldSubtitle:
      'High-resolution weather AI, emissions transparency, flood early-warning networks, and smart renewable energy grids.',
    fullDescription:
      'Accelerating sustainability with neural weather forecasting, satellite emissions tracking, renewable grid balancing, and climate risk modeling.',
    focusAreas: [
      'Global neural weather & extreme-flood prediction',
      'Satellite emissions monitoring & carbon verification',
      'Smart renewable grid forecasting & load balancing',
    ],
    platforms: [
      {
        name: 'Google Flood Hub',
        category: 'Early Warning AI',
        url: 'https://sites.research.google/floods/',
        summary:
          'Hydrological AI forecasting riverine floods up to 7 days in advance across 80+ countries to protect vulnerable communities.',
        capabilities: ['7-Day Forecasts', 'Hydrological Models', 'Inundation Maps'],
      },
      {
        name: 'Climate TRACE',
        category: 'Emissions Tracking',
        url: 'https://climatetrace.org',
        summary:
          'Independent global greenhouse gas inventory combining satellite imagery and machine learning across hundreds of thousands of sources.',
        capabilities: ['Satellite ML', 'Facility-Level Data', 'Open Inventory'],
      },
      {
        name: 'GraphCast / WeatherNext',
        category: 'Weather Forecasting',
        url: 'https://deepmind.google/discover/blog/graphcast-ai-model-for-faster-and-more-accurate-global-weather-forecasting/',
        summary:
          'Graph neural network weather forecasting delivering 10-day global predictions and extreme storm tracking in under a minute.',
        capabilities: ['Graph Neural Nets', 'Cyclone Tracking', '10-Day Forecast'],
      },
      {
        name: 'Pachama',
        category: 'Forest Carbon AI',
        url: 'https://pachama.com',
        summary:
          'Combines LiDAR, satellite imagery, and machine learning to verify forest carbon capture and monitor reforestation projects.',
        capabilities: ['LiDAR Biomass AI', 'Satellite Audit', 'Carbon Integrity'],
      },
      {
        name: 'AutoGrid (Uplight)',
        category: 'Smart Grid AI',
        url: 'https://www.auto-grid.com',
        summary:
          'AI-driven Virtual Power Plant orchestration balancing solar, battery storage, and EV chargers across utility energy grids.',
        capabilities: ['Grid Flexibility', 'Demand Forecasting', 'DER Optimization'],
      },
      {
        name: 'Kayrros',
        category: 'Environmental Risk',
        url: 'https://www.kayrros.com',
        summary:
          'Earth observation and AI platform tracking methane leaks, wildfire risk, and clean energy infrastructure deployment worldwide.',
        capabilities: ['Methane Detection', 'Wildfire Analytics', 'Earth Observation'],
      },
    ],
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity & Trust',
    shortTitle: 'Cybersecurity',
    ideaDomain: 'Cybersecurity AI',
    icon: ShieldCheck,
    image: cybersecurityAiImg,
    ctaLabel: 'Explore World of Cybersecurity System in AI',
    worldTitle: 'World of Cybersecurity System in AI',
    worldSubtitle:
      'Autonomous threat detection, AI security copilots, cloud posture intelligence, and real-time behavioral defense.',
    fullDescription:
      'Protecting digital infrastructure with self-learning anomaly detection, natural-language SOC copilots, and proactive cloud vulnerability intelligence.',
    focusAreas: [
      'Real-time behavioral anomaly & zero-day detection',
      'Generative AI SOC copilots for incident response',
      'Automated cloud & API security posture analysis',
    ],
    platforms: [
      {
        name: 'Darktrace ActiveAI',
        category: 'Autonomous Defense',
        url: 'https://www.darktrace.com',
        summary:
          'Self-learning Cyber AI that maps normal network behavior in real time to detect and neutralize novel attacks autonomously.',
        capabilities: ['Self-Learning AI', 'Autonomous Response', 'Zero-Day Detection'],
      },
      {
        name: 'CrowdStrike Charlotte AI',
        category: 'SOC Copilot',
        url: 'https://www.crowdstrike.com/platform/charlotte-ai/',
        summary:
          'Generative AI security analyst that accelerates threat hunting, triage, and incident summaries across endpoint telemetry.',
        capabilities: ['Natural-Language Hunt', 'Rapid Triage', 'Endpoint Telemetry'],
      },
      {
        name: 'SentinelOne Purple AI',
        category: 'Threat Intelligence',
        url: 'https://www.sentinelone.com/platform/purple-ai/',
        summary:
          'Unified AI security analyst helping defense teams investigate complex multi-stage attacks across cloud and identity layers.',
        capabilities: ['Attack Graph AI', 'Automated Notebooks', 'Cross-Platform Query'],
      },
      {
        name: 'Microsoft Security Copilot',
        category: 'Enterprise Security',
        url: 'https://www.microsoft.com/en-us/security/business/ai-machine-learning/microsoft-security-copilot',
        summary:
          'AI assistant synthesizing threat signals, reverse-engineering scripts, and guiding incident remediation at machine speed.',
        capabilities: ['Script Analysis', 'Incident Briefings', 'Signal Correlation'],
      },
      {
        name: 'Wiz Cloud AI',
        category: 'Cloud Security',
        url: 'https://www.wiz.io',
        summary:
          'Agentless cloud security graph enhanced with AI-SPM to uncover toxic attack paths and secure AI model pipelines.',
        capabilities: ['AI-SPM Scanning', 'Attack Path Graph', 'Multi-Cloud Risk'],
      },
      {
        name: 'Vectra AI',
        category: 'Network & Identity',
        url: 'https://www.vectra.ai',
        summary:
          'Attack Signal Intelligence prioritizing active attacker behaviors across hybrid networks, SaaS, and cloud identities.',
        capabilities: ['Attack Signal AI', 'Identity Defense', 'Hybrid Detection'],
      },
    ],
  },
  {
    id: 'creative',
    title: 'Creative & Media AI',
    shortTitle: 'Creative & Media',
    ideaDomain: 'Creative AI',
    icon: Palette,
    image: creativeAiImg,
    ctaLabel: 'Explore World of Creative & Media System in AI',
    worldTitle: 'World of Creative & Media System in AI',
    worldSubtitle:
      'Generative video studios, UI/UX design copilots, expressive voice synthesis, and interactive storytelling tools.',
    fullDescription:
      'Empowering designers, filmmakers, musicians, and creators with controllable generative models, multimodal editing, and AI design systems.',
    focusAreas: [
      'Controllable generative image, video & 3D creation',
      'AI-native UI/UX design & rapid prototyping tools',
      'Multilingual voice synthesis, dubbing & audio generation',
    ],
    platforms: [
      {
        name: 'Adobe Firefly',
        category: 'Creative Generation',
        url: 'https://www.adobe.com/products/firefly.html',
        summary:
          'Commercially safe generative AI integrated into Creative Cloud for photorealistic imagery, generative fill, and vector styling.',
        capabilities: ['Generative Fill', 'Vector Recolor', 'Brand-Safe Models'],
      },
      {
        name: 'Runway',
        category: 'AI Video Studio',
        url: 'https://runwayml.com',
        summary:
          'Multimodal creative suite for generative video synthesis, motion brushes, green-screen masking, and cinematic storytelling.',
        capabilities: ['Gen-3 Video', 'Motion Brush', 'Smart Rotoscoping'],
      },
      {
        name: 'Figma AI',
        category: 'Product Design',
        url: 'https://www.figma.com/ai/',
        summary:
          'Intelligent UI design companion generating editable layouts, realistic copy, interactive prototypes, and visual asset searches.',
        capabilities: ['First Draft UI', 'Instant Prototyping', 'Asset Search'],
      },
      {
        name: 'Canva Magic Studio',
        category: 'Visual Design',
        url: 'https://www.canva.com/magic/',
        summary:
          'All-in-one AI design toolkit for instant presentations, background editing, brand resize, and multimedia creation.',
        capabilities: ['Magic Switch', 'Magic Media', 'Brand Templates'],
      },
      {
        name: 'ElevenLabs',
        category: 'Voice & Audio AI',
        url: 'https://elevenlabs.io',
        summary:
          'Lifelike neural speech synthesis, emotional narration, and real-time multilingual video dubbing across dozens of languages.',
        capabilities: ['AI Dubbing', 'Expressive Voices', 'Sound Effects'],
      },
      {
        name: 'Suno',
        category: 'Music Generation',
        url: 'https://suno.com',
        summary:
          'Generative audio studio turning text prompts and lyrics into full studio-grade songs with vocals and instrumentation.',
        capabilities: ['Full Track Synthesis', 'Custom Lyrics', 'Genre Control'],
      },
    ],
  },
];

export const MAIN_ECOSYSTEM_DOMAINS = [
  {
    id: 'education',
    title: 'Education',
    shortTitle: 'Education',
    ideaDomain: 'Education',
    icon: GraduationCap,
    image: educationAiImg,
    ctaLabel: 'Explore World of Education System in AI',
    worldTitle: 'World of Education System in AI',
    worldSubtitle:
      'Personalized Socratic AI tutors, adaptive study coaches, automated grading intelligence, and multilingual academic discovery.',
    fullDescription:
      'Transforming classrooms and self-paced learning with personalized AI tutors, curriculum intelligence, and interactive STEM labs.',
    focusAreas: [
      'Adaptive personalized learning paths',
      'Automated concept visualization and labs',
      'Accessible multilingual academic assistants',
    ],
    platforms: [
      {
        name: 'Khanmigo (Khan Academy)',
        category: 'AI Socratic Tutor',
        url: 'https://www.khanmigo.ai',
        summary:
          'Guides learners step-by-step through math, coding, and humanities using Socratic prompts while assisting teachers with lesson planning.',
        capabilities: ['Socratic Coaching', 'Lesson Planning', 'Safe Guardrails'],
      },
      {
        name: 'Duolingo Max',
        category: 'Language AI',
        url: 'https://www.duolingo.com',
        summary:
          'Uses generative AI to power Explain My Answer diagnostics and realistic interactive Roleplay conversations for language mastery.',
        capabilities: ['AI Roleplay', 'Error Explanations', 'Adaptive Pacing'],
      },
      {
        name: 'Quizlet Q-Chat',
        category: 'Study Companion',
        url: 'https://quizlet.com',
        summary:
          'Conversational AI tutor built around active recall, spaced repetition flashcards, and dynamic practice quizzes.',
        capabilities: ['Spaced Repetition', 'Interactive Quizzes', 'Concept Mastery'],
      },
      {
        name: 'Gradescope',
        category: 'Assessment AI',
        url: 'https://www.gradescope.com',
        summary:
          'AI-assisted grading platform that groups similar student answers for fast, consistent rubric feedback across STEM and coding courses.',
        capabilities: ['Answer Clustering', 'Rubric Analytics', 'Code Autograding'],
      },
      {
        name: 'Coursera Coach',
        category: 'Career & Course AI',
        url: 'https://www.coursera.org',
        summary:
          'Interactive AI learning assistant providing lecture summaries, in-course Q&A, and tailored skill-to-career roadmaps.',
        capabilities: ['Lecture Summaries', 'Skill Mapping', 'Guided Practice'],
      },
      {
        name: 'Perplexity',
        category: 'Research Discovery',
        url: 'https://www.perplexity.ai',
        summary:
          'Citation-grounded AI answer engine helping students and researchers explore academic literature with verifiable sources.',
        capabilities: ['Academic Mode', 'Live Citations', 'Topic Synthesis'],
      },
    ],
  },
  {
    id: 'healthcare',
    title: 'Healthcare',
    shortTitle: 'Healthcare',
    ideaDomain: 'Healthcare',
    icon: HeartPulse,
    image: healthcareAiImg,
    ctaLabel: 'Explore World of Healthcare System in AI',
    worldTitle: 'World of Healthcare System in AI',
    worldSubtitle:
      'Clinical imaging triage, precision genomics, symptom navigation engines, and ambient documentation reducing clinician burnout.',
    fullDescription:
      'Supporting clinicians, researchers, and wellness initiatives with predictive diagnostics, assistive screening tools, and health analytics.',
    focusAreas: [
      'Early diagnostic imaging intelligence',
      'Clinical workflow & triage automation',
      'Preventive community health insights',
    ],
    platforms: [
      {
        name: 'Ada Health',
        category: 'Clinical Triage AI',
        url: 'https://ada.com',
        summary:
          'Clinically validated AI symptom assessment engine connecting patients with accurate condition guidance and care pathways.',
        capabilities: ['Symptom Reasoning', 'Care Navigation', 'Multilingual Support'],
      },
      {
        name: 'Aidoc',
        category: 'Radiology AI',
        url: 'https://www.aidoc.com',
        summary:
          'Always-on medical imaging AI alerting radiologists and care teams immediately when urgent anomalies appear on scans.',
        capabilities: ['CT/MRI Triage', 'Acute Care Alerts', 'Hospital Workflow'],
      },
      {
        name: 'PathAI',
        category: 'Digital Pathology',
        url: 'https://www.pathai.com',
        summary:
          'Computer-vision pathology models assisting clinicians and researchers with quantitative tissue analysis and diagnostic accuracy.',
        capabilities: ['Tissue Biomarkers', 'Slide Intelligence', 'Clinical Trials'],
      },
      {
        name: 'Tempus',
        category: 'Precision Medicine',
        url: 'https://www.tempus.com',
        summary:
          'Applies multimodal genomic and clinical datasets with machine learning to personalize oncology and specialty treatment plans.',
        capabilities: ['Genomic Sequencing', 'Trial Matching', 'Multimodal Insights'],
      },
      {
        name: 'Viz.ai',
        category: 'Care Coordination',
        url: 'https://www.viz.ai',
        summary:
          'AI-powered disease detection and real-time specialist synchronization accelerating life-saving intervention in stroke and cardiac care.',
        capabilities: ['Instant Scan Sync', 'Neuro & Cardiac AI', 'Team Alerts'],
      },
      {
        name: 'Nabla',
        category: 'Ambient Clinical AI',
        url: 'https://www.nabla.com',
        summary:
          'Ambient AI assistant listening securely during patient consultations to generate structured EHR medical notes in seconds.',
        capabilities: ['Ambient Scribing', 'EHR Sync', 'Clinician Time-Saver'],
      },
    ],
  },
  {
    id: 'business',
    title: 'Business',
    shortTitle: 'Business',
    ideaDomain: 'Business',
    icon: BarChart3,
    image: businessAiImg,
    ctaLabel: 'Explore World of Business System in AI',
    worldTitle: 'World of Business System in AI',
    worldSubtitle:
      'Enterprise copilots, connected knowledge workspaces, autonomous workflow agents, and predictive revenue intelligence.',
    fullDescription:
      'Empowering founders, teams, and enterprises to automate decision pipelines, analyze market signals, and build AI-native products.',
    focusAreas: [
      'Intelligent operational forecasting',
      'Customer experience & workflow agents',
      'Ethical enterprise AI deployment',
    ],
    platforms: [
      {
        name: 'Microsoft 365 Copilot',
        category: 'Enterprise Copilot',
        url: 'https://www.microsoft.com/en-us/microsoft-365/copilot',
        summary:
          'Embeds AI reasoning directly across documents, spreadsheets, presentations, and meeting recaps grounded in organizational data.',
        capabilities: ['Excel Analytics', 'Meeting Recaps', 'Document Drafting'],
      },
      {
        name: 'Notion AI',
        category: 'Knowledge Workspace',
        url: 'https://www.notion.so/product/ai',
        summary:
          'Connected workspace Q&A, project spec drafting, and automated database insights across team wikis and docs.',
        capabilities: ['Workspace Q&A', 'Autofill Tables', 'Doc Synthesis'],
      },
      {
        name: 'Zapier AI',
        category: 'Workflow Agents',
        url: 'https://zapier.com/ai',
        summary:
          'Build autonomous AI agents and automated multi-step business pipelines connecting over 7,000 SaaS tools with natural language.',
        capabilities: ['Autonomous Agents', '7,000+ Integrations', 'No-Code Triggers'],
      },
      {
        name: 'Gong',
        category: 'Revenue Intelligence',
        url: 'https://www.gong.io',
        summary:
          'Analyzes customer calls, emails, and deal signals with AI to surface coaching insights and accurate revenue forecasts.',
        capabilities: ['Deal Forecasting', 'Call Intelligence', 'Market Signals'],
      },
      {
        name: 'Salesforce Einstein',
        category: 'CRM Intelligence',
        url: 'https://www.salesforce.com/artificial-intelligence/',
        summary:
          'Predictive scoring, automated customer service agents, and personalized outreach built natively inside enterprise CRM workflows.',
        capabilities: ['Agentforce', 'Predictive Scoring', 'Service Automation'],
      },
      {
        name: 'HubSpot Breeze',
        category: 'Growth & Marketing AI',
        url: 'https://www.hubspot.com/products/artificial-intelligence',
        summary:
          'Unified AI suite powering campaign creation, prospect research, customer support agents, and pipeline intelligence.',
        capabilities: ['Content Remix', 'Prospecting Agent', 'CRM Enrichment'],
      },
    ],
  },
  {
    id: 'agriculture',
    title: 'Agriculture',
    shortTitle: 'Agriculture',
    ideaDomain: 'Agriculture',
    icon: Sprout,
    image: agricultureAiImg,
    ctaLabel: 'Explore World of Agriculture System in AI',
    worldTitle: 'World of Agriculture System in AI',
    worldSubtitle:
      'Vision-based crop diagnostics, precision robotic spraying, satellite field intelligence, and climate-resilient yield analytics.',
    fullDescription:
      'Bringing precision crop intelligence, soil and weather monitoring, and yield optimization directly to modern farming communities.',
    focusAreas: [
      'Crop disease & pest detection via vision AI',
      'Smart irrigation & resource optimization',
      'Agri-supply chain & yield forecasting',
    ],
    platforms: [
      {
        name: 'Plantix',
        category: 'Crop Doctor AI',
        url: 'https://plantix.net',
        summary:
          'Smartphone computer vision diagnosing plant diseases, pests, and nutrient deficiencies in seconds with tailored treatment guidance.',
        capabilities: ['Leaf Disease Scan', 'Pest Alerts', 'Farmer Community'],
      },
      {
        name: 'John Deere See & Spray',
        category: 'Precision Ag Robotics',
        url: 'https://www.deere.com/en/sprayers/see-and-spray/',
        summary:
          'High-speed cameras and deep learning detect weeds among crops in real time, applying targeted spray only where needed.',
        capabilities: ['Real-Time Vision', 'Herbicide Reduction', 'Smart Machines'],
      },
      {
        name: 'Climate FieldView',
        category: 'Digital Agronomy',
        url: 'https://climate.com',
        summary:
          'Combines satellite imagery, field telemetry, and predictive agronomy models to optimize seed, water, and fertilizer decisions.',
        capabilities: ['Field Health Maps', 'Yield Analytics', 'Variable Scripting'],
      },
      {
        name: 'Taranis',
        category: 'Aerial Scouting AI',
        url: 'https://www.taranis.com',
        summary:
          'Sub-millimeter aerial imagery analyzed by leaf-level AI to catch emergence gaps, weeds, and nutrient stress early.',
        capabilities: ['Sub-mm Imagery', 'Stand Counts', 'Early Stress AI'],
      },
      {
        name: 'Cropin',
        category: 'Ag-Intelligence Cloud',
        url: 'https://www.cropin.com',
        summary:
          'Enterprise agri-tech cloud uniting satellite data, weather intelligence, and predictive AI for resilient global food supply chains.',
        capabilities: ['Crop Monitoring', 'Yield Prediction', 'Climate Resilience'],
      },
      {
        name: 'Farmonaut',
        category: 'Satellite Crop AI',
        url: 'https://farmonaut.com',
        summary:
          'Satellite remote sensing and AI analytics delivering crop health indices, soil moisture insights, and irrigation advisories.',
        capabilities: ['NDVI Vegetation Index', 'Soil Moisture', 'Advisory Alerts'],
      },
    ],
  },
  {
    id: 'more',
    title: 'More +',
    shortTitle: 'More +',
    ideaDomain: 'AI & Machine Learning',
    icon: Cpu,
    image: ecosystemGlobeImg,
    ctaLabel: 'Explore World of More AI Domains',
    worldTitle: 'Extended AI Domains & Frontiers',
    worldSubtitle:
      'Beyond our four core pillars, explore specialized AI worlds across Robotics, Climate & Clean Energy, Cybersecurity, and Creative Media.',
    fullDescription:
      'Cross-disciplinary frontiers including Robotics & Automation, Climate & Clean Energy, Cybersecurity & Trust, and Creative & Media AI.',
    focusAreas: [
      'Autonomous robotics & edge inference',
      'Clean energy & climate intelligence',
      'Cyber defense & generative creative studios',
    ],
    isMoreHub: true,
    platforms: [],
  },
];

export const ALL_AI_DOMAINS = [
  ...MAIN_ECOSYSTEM_DOMAINS.filter((d) => !d.isMoreHub),
  ...EXTRA_ECOSYSTEM_DOMAINS,
];

export function getDomainById(domainId) {
  if (!domainId) return null;
  if (domainId === 'more') {
    return MAIN_ECOSYSTEM_DOMAINS.find((d) => d.id === 'more') || null;
  }
  return ALL_AI_DOMAINS.find((d) => d.id === domainId) || null;
}
