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
    cards.append(f"""<article class="card">
      <div class="card-top"><span>DEMO / {index:02}</span><span>{e(project['field'])}</span></div>
      <ol class="diagram" aria-label="Workflow">{nodes}</ol>
      <h3>{e(project['title'])}</h3>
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
<link rel="stylesheet" href="./style.css">
<script defer src="./intro.js"></script>
<style>:root{{{palette}}}</style>
</head>
<body id="top" data-first="{c['introTiming']['first']}" data-replay="{c['introTiming']['replay']}">
<a class="skip-link" href="#main">Skip to content</a>
<header class="wrap header">
  <a class="brand" href="#top"><span class="mark" aria-hidden="true">Æ</span>{e(c['site'])}</a>
  <nav aria-label="Main"><a href="#work">Work</a><a href="#process">Process</a><a class="nav-contact" href="#contact">Contact <span class="arrow" aria-hidden="true">↗</span></a></nav>
</header>
<main id="main" tabindex="-1">
  <section class="wrap hero" aria-labelledby="hero-title">
    <div class="hero-copy">
      <p class="eyebrow mono" data-build><span class="dot"></span>{e(c['location'])} <span class="slash">/</span> Portfolio</p>
      <h1 id="hero-title"><span data-build>{e(c['name'][0])}</span><span data-build>{e(c['name'][1])}<b aria-hidden="true">.</b></span></h1>
      <p class="role" data-build>{e(c['role'])}</p>
      <p class="intro" data-build>{e(c['intro'])}</p>
      <div class="hero-actions" data-build><a class="button" href="mailto:{e(c['email'])}">Let’s talk <span class="arrow" aria-hidden="true">↗</span></a><a class="work-link" href="#work">Explore work <span aria-hidden="true">↓</span></a></div>
    </div>
    <figure class="hero-art" data-build="image">
      <div class="art-frame"><img src="./{e(image)}" alt="{e(alt)}" width="900" height="900" fetchpriority="high"><span class="cross cross-tl" aria-hidden="true"></span><span class="cross cross-br" aria-hidden="true"></span></div>
      <figcaption class="mono"><span>{e(label)}</span><span>✦</span></figcaption>
    </figure>
    <div class="showbar mono" hidden>
      <p id="simulation"><span aria-hidden="true">◈</span> Build simulation</p>
      <div class="show-controls" aria-describedby="simulation-description">
        <button type="button" id="pause" hidden>Pause</button>
        <button type="button" id="skip" hidden>Skip intro</button>
        <button type="button" id="replay">↻ Replay build</button>
      </div>
      <span id="simulation-description" hidden>The cursors are part of a scripted animation.</span>
      <span id="progress" aria-hidden="true"></span>
    </div>
  </section>
  <section class="wrap section" id="work" aria-labelledby="work-title">
    <div class="section-head"><div><p class="kicker mono">Work / Workflow concepts</p><h2 id="work-title">Selected work<span>.</span></h2></div><p>Three demo concepts for agentic systems and workflow automation.</p></div>
    <div class="projects">{''.join(cards)}</div>
  </section>
  {experience}
  <section class="wrap section process" id="process">
    <div><p class="kicker mono">Process</p><h2>How I build<span>.</span></h2></div>
    <ol>{process}</ol>
  </section>
  <section class="wrap section contact" id="contact">
    <p class="kicker mono">Contact / {e(c['location'])}</p>
    <h2>Let’s work<br>together<span>.</span></h2>
    <p>Reach out about engineering roles, automation projects or a call to discuss an idea.</p>
    <div class="contact-actions"><a class="button" href="mailto:{e(c['email'])}">Email Daniel <span class="arrow" aria-hidden="true">↗</span></a><a href="{e(c['whatsapp'])}">WhatsApp <span class="arrow" aria-hidden="true">↗</span></a><a href="tel:{e(c['phone']['international'])}">{e(c['phone']['display'])}</a>{social}</div>
  </section>
</main>
<footer class="wrap footer"><span>{e(name)} · {e(c['site'])}</span><a href="#top">Back to top ↑</a></footer>
<div id="stage" aria-hidden="true" hidden></div>
</body>
</html>'''
(root / 'portfolio/index.html').write_text(html)
