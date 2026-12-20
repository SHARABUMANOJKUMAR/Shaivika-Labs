import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_ORIGIN = 'https://shaivika-labs.vercel.app';

const ROUTE_SEO = {
  '/': {
    title: 'Shaivika Labs | AI Innovation Lab India — Ideas to Products',
    description:
      "Shaivika Labs is India's AI innovation lab turning student ideas into real products. Research, prototypes, hackathons & startup support. Join us.",
    keywords:
      'Shaivika Labs, AI innovation lab India, innovation lab India, AI research lab India, startup innovation hub India, student innovation lab, AI product development lab, innovation centre Andhra Pradesh',
  },
  '/about': {
    title: 'About Shaivika Labs | Innovation Lab India & Research',
    description:
      'Learn about Shaivika Labs, our AI research and innovation lab in Kadapa, Andhra Pradesh, and how Shaivika Groups empowers student startups and builders.',
    keywords:
      'innovation lab India, research and innovation lab, Shaivika Labs, Shaivika Groups, innovation lab Kadapa, AI innovation hub Andhra Pradesh',
  },
  '/ecosystem': {
    title: 'Student Innovation Programs & AI Ecosystem | Shaivika Labs',
    description:
      'Explore student innovation programs, startup incubation support in India, and 8 AI ecosystem worlds from Education and Healthcare to Robotics.',
    keywords:
      'student innovation programs, startup incubation support India, AI project development for students, B.Tech project support AI, final year project AI India',
  },
  '/learning': {
    title: 'AI Learning & Research Programs India | Shaivika Labs',
    description:
      'AI research opportunities for B.Tech students, free AI tools, and practical engineering tracks to build real-world AI products.',
    keywords:
      'AI research opportunities for B.Tech students, free AI tools for students India, student innovation programs India 2026',
  },
  '/innovation': {
    title: 'Student Innovation Showcase & AI Projects India | Shaivika Labs',
    description:
      'Submit AI ideas, prototypes, and final-year research projects. Idea-to-product MVP development and student innovation showcase in India.',
    keywords:
      'AI projects India, student innovation showcase, idea to product development, MVP development India, AI prototype development',
  },
  '/minds-together': {
    title: 'Minds Together — Innovators & Builders | Shaivika Labs',
    description:
      'Meet verified Shaivika Labs community members, student innovators, developers, researchers, and mentors across India.',
    keywords:
      'Shaivika Labs innovation, student innovation lab, startup mentoring India, research lab for student innovators',
  },
  '/community': {
    title: 'Community Members | Shaivika Labs',
    description:
      'Connect with approved AI builders, developers, and startup mentors across Shaivika Labs.',
    keywords: 'Shaivika Labs community, student innovation Andhra Pradesh, startup mentoring India',
  },
  '/events': {
    title: 'Hackathon India & Innovation Events Andhra Pradesh | Shaivika Labs',
    description:
      'Join AI hackathons in India, workshops, and student innovation events in Kadapa and Andhra Pradesh hosted by Shaivika Labs.',
    keywords:
      'hackathon India, innovation events Andhra Pradesh, hackathon innovation lab, innovation hub for students in Kadapa',
  },
  '/join-us': {
    title: 'Join Shaivika Labs | AI Internship & Innovation Lab India',
    description:
      'Apply to join Shaivika Labs — AI internship opportunities, student startup support, and hands-on product innovation in India.',
    keywords:
      'AI internship India, join innovation lab, AI internship with certificate India, student startup support, startup support for students Andhra Pradesh',
  },
  '/contact': {
    title: 'Contact Shaivika Labs | Innovation Lab Kadapa, Andhra Pradesh',
    description:
      'Contact Shaivika Labs in Kadapa, Andhra Pradesh for AI product development, student innovation programs, and startup incubation support.',
    keywords:
      'innovation lab Kadapa, AI lab Kadapa, startup hub Kadapa, innovation centre Andhra Pradesh, AI company Andhra Pradesh, tech innovation Rayalaseema',
  },
  '/dig-in': {
    title: 'Sign In | Shaivika Labs',
    description: 'Sign in to your Shaivika Labs account to access your dashboard, ideas, and events.',
  },
  '/sign-up': {
    title: 'Create Account | Shaivika Labs',
    description: 'Create your Shaivika Labs account and start building with our AI community.',
  },
};

function setMetaTag(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function RouteSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const isPrivate = pathname.startsWith('/admin') || pathname.startsWith('/dashboard');
    const domainMatch = pathname.match(/^\/ecosystem\/([a-z0-9-]+)$/i);

    let meta = ROUTE_SEO[pathname];
    if (!meta && domainMatch) {
      const domainName = domainMatch[1].charAt(0).toUpperCase() + domainMatch[1].slice(1);
      meta = {
        title: `${domainName} AI World | Shaivika Labs India`,
        description: `Explore ${domainName} AI innovation, student research projects, and real-world platforms in Shaivika Labs India.`,
        keywords: `${domainName} AI India, AI innovation lab India, student research projects India`,
      };
    }
    if (!meta) {
      meta = {
        title: isPrivate ? 'Console | Shaivika Labs' : 'Shaivika Labs | AI Innovation Lab India — Ideas to Products',
        description:
          "Shaivika Labs is India's AI innovation lab turning student ideas into real products. Research, prototypes, hackathons & startup support.",
      };
    }

    document.title = meta.title;
    const canonicalUrl = `${SITE_ORIGIN}${pathname === '/' ? '/' : pathname}`;

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    setMetaTag('meta[name="description"]', 'name', 'description', meta.description);
    if (meta.keywords) {
      setMetaTag('meta[name="keywords"]', 'name', 'keywords', meta.keywords);
    }
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', meta.title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', meta.description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);
    setMetaTag(
      'meta[name="robots"]',
      'name',
      'robots',
      isPrivate ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'
    );
  }, [pathname]);

  return null;
}
