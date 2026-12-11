import json
from html import escape
from pathlib import Path

root = Path(__file__).parent
c = json.loads((root / 'portfolio-config.json').read_text())
e = lambda value: escape(str(value), quote=True)
name = ' '.join(c['name'])
palette = ''.join(f'--{key}:{value};' for key, value in c['palette'].items())
cards = []
for index, project in enumerate(c['projects'], 1):
    nodes = ''.join(f'<li>{e(node)}</li>' for node in project['diagram'])
    cards.append(f"""<article class="card b" data-container data-category="{e(project['field'])}">
      <div class="card-top"><span>DEMO / {index:02}</span><span>{e(project['field'])}</span></div>
      <ol class="diagram b" data-effect="image" aria-label="Workflow">{nodes}</ol>
      <h3><span class="card-number" aria-hidden="true">{index:02}</span>{e(project['title'])}</h3>
      <p>{e(project['summary'])}</p>
      <details><summary>Workflow notes</summary><p>Role illustrated: {e(project['role'])}. This is a conceptual demo.</p></details>
    </article>""")
process = ''.join(f'<li><span class="mono">{i:02}</span><div><h3>{e(title)}</h3><p>{e(body)}</p></div></li>' for i, (title, body) in enumerate(c['process'], 1))
experience = ''.join(f'<li>{e(item)}</li>' for item in c['experience'])
experience = f'<section class="wrap section"><h2>Experience</h2><ul>{experience}</ul></section>' if experience else ''
social = f'<a href="{e(c["instagram"])}">Instagram ↗</a>' if c['instagram'] else ''
image = c['portrait'] or c['artwork']
alt = f'Portrait of {name}' if c['portrait'] else 'Electric-blue orbital filaments and particles on a dark background'
label = name if c['portrait'] else 'Orbital study'
letters = ''.join(f'<span class="b" data-effect="letter">{letter}</span>' for letter in 'PORTFOLIO')
skills = ''.join(f'<li>{e(skill)}</li>' for skill in c['skills'])
categories = ['All', *dict.fromkeys(project['field'] for project in c['projects'])]
filters = ''.join(f'<button type="button" aria-pressed="{str(index == 0).lower()}" data-filter="{e(category)}">{e(category)}</button>' for index, category in enumerate(categories))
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
  <nav aria-label="Main"><a href="#work">Work</a><a href="#about">About</a><a href="#process">Process</a><a href="#contact">Contact</a></nav><a class="button header-cta" href="mailto:{e(c['email'])}">Let’s talk <span class="arrow" aria-hidden="true">↗</span></a>
</div></header>
<main id="main" tabindex="-1">
  <section class="wrap hero" aria-labelledby="hero-title">
    <div class="hero-backdrop" aria-hidden="true">{letters}</div>
    <div class="hero-copy">
      <p class="eyebrow mono" data-build><span class="dot"></span>{e(c['location'])} <span class="slash">/</span> Portfolio</p>
      <p class="script" data-build>Hello, I’m</p>
      <h1 id="hero-title"><span data-build>{e(c['name'][0])}</span><span data-build>{e(c['name'][1])}<b aria-hidden="true">.</b></span></h1>
      <p class="role" data-build>{e(c['role'])}</p>
      <p class="intro" data-build>{e(c['intro'])}</p>
      <div class="hero-actions" data-build><a class="button" href="mailto:{e(c['email'])}">Let’s talk <span class="arrow" aria-hidden="true">↗</span></a><a class="work-link" href="#work">Explore work <span aria-hidden="true">↓</span></a></div>
    </div>
    <figure class="hero-art" data-build="image">
      <div class="art-frame"><img src="./{e(image)}" alt="{e(alt)}" width="900" height="900" fetchpriority="high"><span class="cross cross-tl" aria-hidden="true"></span><span class="cross cross-br" aria-hidden="true"></span></div>
      <figcaption class="mono"><span>{e(label)}</span><span>✦</span></figcaption>
    </figure>
  </section>
  <section class="wrap section" id="work" aria-labelledby="work-title">
    <div class="section-head"><div><p class="kicker mono">01 / Selected work</p><h2 id="work-title">Work that<br><span>speaks.</span></h2></div><p><span data-count="{len(c['projects'])}">{len(c['projects'])}</span> demo concepts for agentic systems, automation and retrieval.</p></div>
    <div class="filters" aria-label="Filter work" hidden>{filters}</div>
    <div class="projects">{''.join(cards)}</div>
  </section>
  <section class="wrap section about" id="about">
    <p class="kicker mono">02 / About</p>
    <h2>Clear workflows.<br><span>Human judgment.</span></h2>
    <div class="about-grid">
      <div><p>{e(c['about'])}</p><ul class="skills">{skills}</ul></div>
      <blockquote><p>{e(c['quote'])}</p><cite class="script">{e(name)}</cite></blockquote>
    </div>
  </section>
  {experience}
  <section class="wrap section process" id="process">
    <div><p class="kicker mono">03 / Process</p><h2>How I<br><span>build.</span></h2></div>
    <ol>{process}</ol>
  </section>
  <section class="wrap section contact" id="contact">
    <p class="kicker mono">04 / Contact / {e(c['location'])}</p>
    <h2>Let’s work<br><span>together.</span></h2>
    <p>Reach out about engineering roles, automation projects or a call to discuss an idea.</p>
    <div class="contact-actions"><a class="button" href="mailto:{e(c['email'])}">Email Daniel <span class="arrow" aria-hidden="true">↗</span></a><a href="{e(c['whatsapp'])}">WhatsApp <span class="arrow" aria-hidden="true">↗</span></a><a href="tel:{e(c['phone']['international'])}">{e(c['phone']['display'])}</a>{social}</div>
  </section>
</main>
<footer class="wrap footer"><span>{e(name)} · {e(c['site'])}</span><a href="#top">Back to top ↑</a><strong class="footer-wordmark" aria-hidden="true">{e(c['name'][1])}</strong></footer>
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
