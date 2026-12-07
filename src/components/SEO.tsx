import React from 'react';
import { Helmet } from 'react-helmet-async';

interface Breadcrumb {
  name: string;
  url: string;
}

interface ArticleMeta {
  publishedTime: string;
  modifiedTime: string;
  author: string;
  readingTime?: string;
}

interface SEOProps {
  title: string;
  description: string;
  url: string;
  type?: 'website' | 'article' | 'profile';
  image?: string;
  keywords?: string[];
  article?: ArticleMeta;
  breadcrumbs?: Breadcrumb[];
  includePersonSchema?: boolean;
  is404?: boolean;
}

const DEFAULT_IMAGE = 'https://ayeangad.xyz/og-image.png';
const SITE_NAME = 'Angad Sankhla';

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  url,
  type = 'website',
  image = DEFAULT_IMAGE,
  keywords = [],
  article,
  breadcrumbs,
  includePersonSchema = false,
  is404 = false,
}) => {
  // Base Person Schema (Angad Sankhla)
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": "https://ayeangad.xyz/#person",
    "name": "Angad Sankhla",
    "alternateName": "Ayeangad",
    "url": "https://ayeangad.xyz/",
    "image": "https://ayeangad.xyz/og-image.png",
    "jobTitle": "Applied AI Engineer",
    "worksFor": { "@type": "Organization", "name": "Urumi AI", "url": "https://urumi.ai/" },
    "knowsAbout": ["Retrieval systems", "AI infrastructure", "LLM evaluation", "Context engineering", "Distributed systems"],
    "description": "Engineer specializing in Retrieval Systems, AI Infrastructure, and LLM Evaluation.",
    "sameAs": [
      "https://github.com/ayeangad",
      "https://linkedin.com/in/angad-sankhla",
      "https://twitter.com/ayeangad"
    ]
  };

  // WebSite Schema
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": SITE_NAME,
    "url": "https://ayeangad.xyz/"
  };

  // Breadcrumb Schema
  const breadcrumbSchema = breadcrumbs ? {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": crumb.name,
      "item": crumb.url
    }))
  } : null;

  // Article (BlogPosting) Schema
  const articleSchema = article ? {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": title,
    "description": description,
    "image": image,
    "datePublished": article.publishedTime,
    "dateModified": article.modifiedTime,
    "author": {
      "@type": "Person",
      "name": article.author,
      "url": "https://ayeangad.xyz/"
    },
    "publisher": {
      "@type": "Organization",
      "name": SITE_NAME,
      "logo": {
        "@type": "ImageObject",
        "url": "https://ayeangad.xyz/favicon-32x32.png"
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": url
    },
    ...(keywords.length > 0 && { "keywords": keywords.join(', ') })
  } : null;

  return (
    <Helmet>
      {/* Standard Metadata */}
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {keywords.length > 0 && <meta name="keywords" content={keywords.join(', ')} />}
      <meta name="robots" content={is404 ? "noindex" : "index, follow"} />
      
      {/* RSS Autodiscovery */}
      <link rel="alternate" type="application/rss+xml" title="Angad Sankhla - RSS Feed" href="/rss.xml" />

      {/* Open Graph */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={type} />
      <meta property="og:image" content={image} />
      <meta property="og:site_name" content={SITE_NAME} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* Article Specific Open Graph */}
      {type === 'article' && article && (
        <>
          <meta property="article:published_time" content={article.publishedTime} />
          <meta property="article:modified_time" content={article.modifiedTime} />
          <meta property="article:author" content={article.author} />
        </>
      )}

      {/* JSON-LD Schemas */}
      {includePersonSchema && (
        <script type="application/ld+json">
          {JSON.stringify(personSchema)}
        </script>
      )}
      <script type="application/ld+json">
        {JSON.stringify(websiteSchema)}
      </script>
      {breadcrumbSchema && (
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbSchema)}
        </script>
      )}
      {articleSchema && (
        <script type="application/ld+json">
          {JSON.stringify(articleSchema)}
        </script>
      )}
    </Helmet>
  );
};
