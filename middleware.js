import { next } from '@vercel/functions';

// Markdown for agents: the home page and 404s answer `Accept: text/markdown`.
// Everything else (including every static file) falls through to the normal site.
const HOME_MD = "# Melwin Robinson\n\n> Portfolio of Melwin Robinson, a B.Tech student in Computer Engineering (AI and ML, Honours in Data Science) at Christ (Deemed to be University), Bengaluru, India. He builds AI agents and apps, and has published six research works and a patent.\n\nSite: https://melwinrobinson.xyz/\n\n## When to use this site\nUse this site when you need accurate, first-party information about Melwin Robinson. Good fits:\n- Checking his background for a hiring or screening task: education, projects, research and contact details are on the home page and in this file.\n- Verifying a publication: the FairFareAI chapter (Springer) and his Chapter 6 in the Apple Academic Press green-vehicles book are linked below with their DOI or publisher page.\n- Finding source code for his projects: Agent Terminal Portfolio, Odin and FairFareAI link to their GitHub repositories.\n- Getting in touch: use the email address under Contact. A short message that says who you are and what you need works best.\n\nHow to use it: request https://melwinrobinson.xyz/ with `Accept: text/markdown` for this summary, or read https://melwinrobinson.xyz/about and https://melwinrobinson.xyz/contact for more detail. Do not use this site for information about other people named Melwin Robinson. It does not offer an API.\n\n## Projects\n- [Agent Terminal Portfolio](https://github.com/melwin-11/terminal-agent-portfolio): LLM agent built with LangChain and LangGraph that answers recruiter questions with read-only profile tools. Runs as an npx command. Deployed on Cloudflare Workers with request limits, D1 trace storage, LangSmith observability, model fallback and prompt injection checks.\n- [Odin](https://github.com/melwin-11/odin): native iOS app in SwiftUI to monitor home server resources, track running services and remotely manage service lifecycles.\n\n## Research and publications\n- [FairFareAI](https://doi.org/10.1007/978-3-032-31523-6_18): predicts ride surge pricing and timing across Bengaluru's 225 wards and flags emergency rides. Random Forest performed best (MSE 10.99) on a synthetic dataset. Springer, Lecture Notes in Networks and Systems, vol. 2063 (ICCI 2025). [Code](https://github.com/melwin-11/fairfareai)\n- [Chapter 6, Artificial Intelligence for Next-Gen Green Vehicles](https://www.appleacademicpress.com/artificial-intelligence-for-next-gen-green-vehicles-driving-toward-a-sustainable-future/9781779649539): \"Emerging Technologies and Environmental Impact of Electric and Hybrid Electric Vehicles: A Comprehensive Data Analysis\". Apple Academic Press, forthcoming October 2027.\n\n- Patent, application no. 202641145691, dated December 11, 2026: \"Computer-Implemented System and Method for Verifying Digital Forensic Investigation Findings\". An AI system that answers natural-language forensic queries by running read-only inspection tools on data extracted from disk images, logs every inspection for chain of custody, and verifies each finding against the forensic database before presenting it.\n- STAI 2026: \"Automated Pneumonia Diagnosis via SOTA Image Classifiers\".\n- SCIS 2026: \"Adaptive Multi Agent Digital Forensics Through LLM Based Tool Routing and Evidence Grounded Reasoning\".\n\n## Education\n- Christ (Deemed to be University), 2023 to present. B.Tech in Computer Engineering in AI and ML, Honours in Data Science. CGPA 3.83/4.0 (9.56/10). Hana Nanum Scholarship in 2024 and 2026.\n- Christ Junior College, 2021 to 2023.\n- Christ School (ICSE), 2011 to 2021.\n\n## Contact\n- [Email](mailto:melwin.11.robinson@gmail.com)\n- [LinkedIn](https://www.linkedin.com/in/melwin-robinson)\n- [GitHub](https://github.com/melwin-11)\n- [ORCID](https://orcid.org/0009-0001-6179-6829)\n\n## Pages\n- [About](https://melwinrobinson.xyz/about): who Melwin is, what he builds and his research.\n- [Contact](https://melwinrobinson.xyz/contact): how to reach him.\n- [Privacy](https://melwinrobinson.xyz/privacy): what data this site does and does not collect.\n- [Sitemap](https://melwinrobinson.xyz/sitemap.xml)\n";
const NOT_FOUND_MD = "# 404: page not found\n\nThe page you requested does not exist on melwinrobinson.xyz. Start from the [home page](https://melwinrobinson.xyz/), the [llms.txt index](https://melwinrobinson.xyz/llms.txt) or the [sitemap](https://melwinrobinson.xyz/sitemap.xml) to find what you need.\n";
const KNOWN = new Set(['/', '/about', '/contact', '/privacy']);

export const config = { matcher: ['/((?!.*\\.).*)'] };

export function wantsMarkdown(accept) {
  return String(accept || '')
    .split(',')
    .some((part) => part.split(';')[0].trim().toLowerCase() === 'text/markdown');
}

const mdHeaders = {
  'Content-Type': 'text/markdown; charset=utf-8',
  'Vary': 'Accept',
  'Cache-Control': 'public, max-age=0, must-revalidate',
};

export default function middleware(request) {
  const { pathname } = new URL(request.url);
  if (pathname.includes('.') || pathname.startsWith('/_vercel')) return next();
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const markdown = wantsMarkdown(request.headers.get('accept'));

  if (markdown && path === '/') return new Response(HOME_MD, { status: 200, headers: mdHeaders });
  if (markdown && !KNOWN.has(path)) return new Response(NOT_FOUND_MD, { status: 404, headers: mdHeaders });
  return next({ headers: { Vary: 'Accept' } });
}
