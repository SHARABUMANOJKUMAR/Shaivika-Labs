import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_ORIGIN = 'https://shaivika-labs.vercel.app';

const ROUTE_SEO = {
  '/': {
    title: 'Shaivika Labs — Where Enthusiasm Meets Technology',
    description:
      'Shaivika Labs is a collaborative AI innovation, learning, and community ecosystem uniting students, developers, researchers, and mentors.',
  },
  '/about': {
    title: 'About Us | Shaivika Labs',
    description:
      'Learn about Shaivika Labs, our mission under Shaivika Groups, and how we unite AI education, innovation, and community collaboration.',
  },
  '/ecosystem': {
    title: 'AI Ecosystem Worlds | Shaivika Labs',
    description:
      'Explore 8 interactive AI Ecosystem Worlds: Education, Healthcare, Business, Agriculture, Robotics, Climate, Cybersecurity, and Creative AI.',
  },
  '/learning': {
    title: 'AI Learning Paths | Shaivika Labs',
    description:
      'Structured AI and engineering learning paths curated for builders, students, and researchers at Shaivika Labs.',
  },
  '/innovation': {
    title: 'Innovation Hub | Shaivika Labs',
    description:
      'Submit and explore AI ideas, prototypes, and research papers in the Shaivika Labs Innovation Hub.',
  },
  '/minds-together': {
    title: 'Minds Together — Community Members | Shaivika Labs',
    description:
      'Meet verified Shaivika Labs community members, innovators, developers, researchers, and mentors.',
  },
  '/community': {
    title: 'Community Members | Shaivika Labs',
    description:
      'Connect with approved builders, developers, and AI innovators across Shaivika Labs.',
  },
  '/events': {
    title: 'Events, Workshops & Hackathons | Shaivika Labs',
    description:
      'Discover and apply for upcoming AI workshops, hackathons, and community talks at Shaivika Labs.',
  },
  '/join-us': {
    title: 'Join Us — Apply to Shaivika Labs',
    description:
      'Apply to join Shaivika Labs as an Innovator, Developer, Researcher, Mentor, or Learner.',
  },
  '/contact': {
    title: 'Contact Us | Shaivika Labs',
    description:
      'Get in touch with the Shaivika Labs team for partnerships, events, or community inquiries.',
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
        title: `${domainName} AI World | Shaivika Labs Ecosystem`,
        description: `Explore leading ${domainName} AI platforms, focus areas, and real-world innovations inside Shaivika Labs.`,
      };
    }
    if (!meta) {
      meta = {
        title: isPrivate ? 'Console | Shaivika Labs' : 'Shaivika Labs — Where Enthusiasm Meets Technology',
        description:
          'Shaivika Labs unified AI ecosystem for learning, innovation, events, and community collaboration.',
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
