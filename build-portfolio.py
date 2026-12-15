import json
from html import escape
from pathlib import Path

root = Path(__file__).parent
c = json.loads((root / 'portfolio-config.json').read_text())
e = lambda value: escape(str(value), quote=True)
name = ' '.join(c['name'])
palette = ''.join(f'--{key}:{value};' for key, value in c['palette'].items())
def chips(items):
    return ''.join(f'<li>{e(item)}</li>' for item in items)


brand_icons = {
    'n8n': 'n8n.svg', 'Make.com': 'make.svg', 'Ollama': 'ollama.svg',
    'Airtable': 'airtable.svg', 'JavaScript': 'javascript.svg',
    'TypeScript': 'typescript.svg', 'Python': 'python.svg', 'React': 'react.svg',
    'Next.js': 'nextdotjs.svg', 'FastAPI': 'fastapi.svg', 'JSON': 'json.svg',
    'PostgreSQL': 'postgresql.svg', 'Supabase': 'supabase.svg', 'Pinecone': 'pinecone.png',
    'Git': 'git.svg', 'GitHub': 'github.svg', 'Vercel': 'vercel.svg',
    'RSS': 'rss.svg', 'Lovable': 'lovable.svg', 'Tally': 'tally.svg',
    'LinkedIn': 'linkedin.svg', 'Email': 'gmail.svg',
}
skill_icons = {
    'RAG': 'search.svg', 'LLM integration': 'spark.svg', 'Prompt engineering': 'terminal.svg',
    'REST APIs': 'network.svg', 'Webhooks': 'network.svg', 'SQL': 'database.svg',
    'DevOps fundamentals': 'network.svg', 'Functional testing': 'checklist.svg',
    'Test case development': 'checklist.svg', 'Bug reporting': 'bug.svg',
    'Fix verification': 'checklist.svg', 'Technical documentation': 'document.svg',
}


def labelled_icon(label, icon=None):
    filename = brand_icons.get(icon or label) or skill_icons[icon or label]
    return f'<span class="icon-label"><img class="label-icon" src="./assets/icons/{filename}" width="16" height="16" alt=""> {e(label)}</span>'


def technology_chips(items):
    return ''.join(f'<li>{labelled_icon(item)}</li>' for item in items)


def cv_link(classes=''):
    if not c['cv']:
        return ''
    return f'<a class="{classes}" href="./{e(c["cv"])}" download="Daniel_Aledare_CV.pdf">Download CV ↓</a>'


cards = []
project_ids = {project['title']: 'project-' + '-'.join(project['title'].lower().split()) for project in c['projects']}
for index, project in enumerate(c['projects'], 1):
    featured = ' flagship' if project.get('featured') else ''
    meta = f'<p class="project-meta">{e(project["meta"])}</p>' if project.get('meta') else ''
    cards.append(f"""<article class="card b{featured}" id="{e(project_ids[project['title']])}" data-container data-category="{e(project['field'])}">
      <div class="project-visual b" data-container>
        <p class="card-top mono">Workflow illustration</p>
        <ol class="diagram b" data-effect="image" aria-label="{e(project['title'])} workflow">{chips(project['diagram'])}</ol>
      </div>
      <div class="project-copy">
        <p class="kicker mono">{e(project['field'])}</p>
        <h3><span class="card-number" aria-hidden="true">{index:02}</span>{e(project['title'])}</h3>
        {meta}<p>{e(project['summary'])}</p>
        <ul class="skills project-tools" aria-label="Technologies">{technology_chips(project['tools'])}</ul>
      </div>
    </article>""")
process = ''.join(f'<li class="b" data-container><details open><summary><span class="mono">{i:02}</span> {e(title)}</summary><p>{e(body)}</p></details></li>' for i, (title, body) in enumerate(c['process'], 1))
experience = ''.join(f"""<li class="timeline-entry b" data-container>
  <p class="kicker mono">{e(item['period'])} · {e(item['location'])}</p>
  <h3>{e(item['company'])}</h3><p class="experience-title">{e(item['title'])}</p>
  <ul class="experience-details">{chips(item['details'])}</ul>
</li>""" for item in c['experience'])
biography = ''.join(f'<p>{e(paragraph)}</p>' for paragraph in c['about'])
education = c['education']
specializations = ' <span aria-hidden="true">/</span> '.join(e(item) for item in c['specializations'])
image = c['portrait'] or c['artwork']
alt = f'Portrait of {name}' if c['portrait'] else 'Cobalt and cyan orbital filaments on a pale blue grid'
label = name if c['portrait'] else 'Orbital study'
letters = ''.join(f'<span class="b" data-effect="letter">{letter}</span>' for letter in 'PORTFOLIO')
skills = ''.join(f'<article class="skill-card b" data-container><h3>{e(group)}</h3><ul class="skills">{technology_chips(items)}</ul></article>' for group, items in c['skills'].items())
categories = ['All', *dict.fromkeys(project['field'] for project in c['projects'])]
filters = ''.join(f'<button type="button" aria-pressed="{str(index == 0).lower()}" data-filter="{e(category)}">{e(category)}</button>' for index, category in enumerate(categories))
tools = sorted({tool for project in c['projects'] for tool in project['tools']}, key=str.casefold)
tool_options = ''.join(f'<option>{e(tool)}</option>' for tool in tools)
services = ''.join(f"""<article class="skill-card b" data-container>
  <img class="service-icon" src="./assets/icons/{e(item['icon'])}" width="24" height="24" alt="">
  <h3>{e(item['title'])}</h3><p>{e(item['description'])}</p>
  <a class="work-link" href="#{e(project_ids[item['project']])}">See related project <span aria-hidden="true">↗</span></a>
</article>""" for item in c['services'])
html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="{e(c['palette']['bg'])}">
<title>{e(name)} — {e(c['site'])}</title>
<meta name="description" content="{e(c['intro'])}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(name)} — {e(c['role'])}">
<meta property="og:description" content="{e(c['intro'])}">
<meta property="og:site_name" content="{e(c['site'])}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="./assets/favicon.png">
<style>
:root{{{palette}}}
.prebuild {{ background: var(--bg); }}
.prebuild .header-inner, .prebuild main, .prebuild footer {{ opacity: 0; }}
</style>
<script>
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !new URLSearchParams(location.search).has('nobuild')) {{
    document.documentElement.classList.add('prebuild');
    history.scrollRestoration = 'manual';
  }}
</script>
<link rel="stylesheet" href="./style.css">
<script defer src="./intro.js" onerror="document.documentElement.classList.remove('prebuild')"></script>
</head>
<body id="top" data-first="{c['introTiming']['first']}" data-replay="{c['introTiming']['replay']}">
<a class="skip-link" href="#main">Skip to content</a>
<header class="header"><div class="wrap header-inner">
  <a class="brand" href="#top"><span class="dot" aria-hidden="true"></span>{e(c['site'])}</a>
  <nav aria-label="Main"><a href="#work">Work</a><a href="#about">About</a><a class="nav-extended" href="#services">Services</a><a class="nav-extended" href="#resume">CV</a><a href="#process">Process</a><a href="#contact">Contact</a></nav><a class="button header-cta" href="mailto:{e(c['email'])}">Let’s talk <span class="arrow" aria-hidden="true">↗</span></a>
</div></header>
<main id="main" tabindex="-1">
  <section class="wrap hero" aria-labelledby="hero-title">
    <div class="hero-backdrop" aria-hidden="true">{letters}</div>
    <div class="hero-copy">
      <p class="eyebrow mono" data-build><span class="dot"></span>{e(c['location'])} <span class="slash">/</span> Portfolio</p>
      <p class="script" data-build>Hello, I’m</p>
      <h1 id="hero-title"><span data-build>{e(c['name'][0])}</span><span data-build>{e(c['name'][1])}<b aria-hidden="true">.</b></span></h1>
      <p class="role" data-build>{e(c['role'])}</p>
      <p class="specializations mono" data-build>{specializations}</p>
      <p class="intro" data-build>{e(c['intro'])}</p>
      <div class="hero-actions"><a class="button" href="mailto:{e(c['email'])}">Let’s talk <span class="arrow" aria-hidden="true">↗</span></a><a class="work-link" href="#work">Explore work <span aria-hidden="true">↓</span></a>{cv_link("button cv-button")}</div>
    </div>
    <figure class="hero-art{' portrait-art' if c['portrait'] else ''}" data-build="image">
      <div class="art-frame"><img src="./{e(image)}" alt="{e(alt)}" width="{640 if c['portrait'] else 900}" height="{800 if c['portrait'] else 900}" fetchpriority="high"><span class="cross cross-tl" aria-hidden="true"></span><span class="cross cross-br" aria-hidden="true"></span></div>
      <figcaption class="mono"><span>{e(label)}</span><span>✦</span></figcaption>
    </figure>
  </section>
  <section class="wrap section" id="work" aria-labelledby="work-title">
    <div class="section-head"><div><p class="kicker mono">01 / Selected work</p><h2 id="work-title">Work that<br><span>speaks.</span></h2></div><p><span data-count="{len(c['projects'])}">{len(c['projects'])}</span> projects across AI agents, workflow automation and software.</p></div>
    <div class="project-filters" hidden>
      <div class="filters" role="group" aria-label="Filter by project type">{filters}</div>
      <div class="tool-filter"><label for="tool-filter">Technology</label> <select id="tool-filter"><option value="">All tools</option>{tool_options}</select></div>
      <p class="filter-status" id="filter-status" role="status"></p>
    </div>
    <div class="projects">{''.join(cards)}</div>
  </section>
  <section class="wrap section about" id="about">
    <p class="kicker mono">02 / About</p>
    <h2>Clear workflows.<br><span>Human judgment.</span></h2>
    <div class="about-grid">
      <div class="biography">{biography}{cv_link("work-link")}</div>
      <div class="education b" data-container>
        <h3>Education</h3><p><strong>{e(education['school'])}</strong></p>
        <p>{e(education['degree'])}</p><p>{e(education['period'])}</p>
        <h3>Certificates &amp; training</h3><ul class="experience-details">{chips(c['training'])}</ul>
      </div>
    </div>
    <h3 class="skills-title">Technical skills</h3>
    <div class="skill-grid">{skills}</div>
  </section>
  <section class="wrap section services" id="services">
    <h2>How I can <span>help.</span></h2>
    <div class="service-grid">{services}</div>
  </section>
  <section class="wrap section experience" id="experience">
    <p class="kicker mono">03 / Experience</p>
    <h2>Professional<br><span>experience.</span></h2>
    <ol class="timeline">{experience}</ol>
  </section>
  <section class="wrap section resume" id="resume">
    <div class="section-head"><h2>Résumé<span>.</span></h2><p>Experience, education and technical skills in one PDF.</p></div>
    <div class="resume-actions">
      {cv_link("button")}
      <a class="work-link" href="./{e(c['cv'])}" target="_blank" rel="noopener">Open PDF <span aria-hidden="true">↗</span></a>
    </div>
    <details class="resume-preview" hidden>
      <summary>Preview CV</summary>
      <iframe title="Daniel Aledare’s CV" data-src="./{e(c['cv'])}"></iframe>
    </details>
  </section>
  <section class="wrap section process" id="process">
    <div><p class="kicker mono">04 / Process</p><h2>How I<br><span>build.</span></h2></div>
    <ol>{process}</ol>
  </section>
  <section class="wrap section contact" id="contact">
    <p class="kicker mono">05 / Contact / {e(c['location'])}</p>
    <h2>Let’s work<br><span>together.</span></h2>
    <p>I’m open to engineering roles, internships, freelance automation projects and technical collaborations.</p>
    <div class="contact-actions">
      <a class="button" href="mailto:{e(c['email'])}">{labelled_icon("Email Daniel", "Email")} <span class="arrow" aria-hidden="true">↗</span></a>
      <a href="{e(c['linkedin'])}">{labelled_icon("LinkedIn")} <span class="arrow" aria-hidden="true">↗</span></a>
      <a href="{e(c['github'])}">{labelled_icon("GitHub")} <span class="arrow" aria-hidden="true">↗</span></a>
    </div>
    <form class="inquiry-form b" data-container data-email="{e(c['email'])}" hidden>
      <label>Name<input name="name" autocomplete="name" required maxlength="120"></label>
      <label>Your email<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
      <label class="inquiry-wide">Subject<input name="subject" required maxlength="160"></label>
      <label class="inquiry-wide">Message<textarea name="message" rows="5" maxlength="2000" required></textarea></label>
      <div class="inquiry-wide"><button class="button" type="submit">Open email draft</button></div>
    </form>
  </section>
</main>
<footer class="wrap footer"><span>{e(name)} · {e(c['site'])}</span>
  <nav class="footer-nav" aria-label="Footer"><a href="#work">Work</a><a href="#services">Services</a><a href="#experience">Experience</a><a href="#resume">CV</a><a href="#contact">Contact</a></nav><a href="#top">Back to top ↑</a><strong class="footer-wordmark" aria-hidden="true">{e(c['name'][1])}</strong></footer>
<aside class="showbar mono" aria-label="Build simulation controls" hidden>
  <div class="show-status"><div id="agent-swatches" aria-hidden="true"></div><span id="simulation">Build simulation</span></div>
  <div class="show-controls" aria-describedby="simulation-description">
    <button type="button" id="tour" aria-pressed="false" hidden>Touring</button>
    <button type="button" id="speed" aria-label="Playback speed 1 times" hidden>1×</button>
    <button type="button" id="pause" hidden>Pause</button>
    <button type="button" id="skip" hidden>Skip intro</button>
    <button type="button" id="replay">Watch Build</button>
  </div>
  <span id="simulation-description" hidden>The cursors and layer building are a scripted simulation.</span>
  <span id="progress" aria-hidden="true"></span>
</aside>
<div class="rulers" aria-hidden="true" hidden><span></span><span></span></div>

<div id="stage" aria-hidden="true" hidden></div>
</body>
</html>'''
(root / 'portfolio/index.html').write_text(html)
