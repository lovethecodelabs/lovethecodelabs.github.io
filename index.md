---
layout: default
---

<!-- Tabbed home page. The GitHub tab pulls in README.md, so edit the report there.
     The active tab is kept in the URL (#overview, #background, #github, #contact); links to
     headings inside a tab (e.g. #repository-inventory) open that tab first. -->
<div x-data="{ tab: 'overview' }"
     x-init="tab = tabFromHash($el, tab)"
     x-on:hashchange.window="tab = tabFromHash($el, tab)"
     class="site-tabs" markdown="1">

<div class="tab-list" role="tablist" aria-label="Site sections">
  <button type="button" role="tab" class="tab-btn" id="tab-overview" aria-controls="panel-overview"
          x-bind:aria-selected="tab === 'overview'" x-bind:class="{ 'is-active': tab === 'overview' }"
          x-on:click="tab = 'overview'; history.replaceState(null, '', '#overview')">Overview</button>
  <button type="button" role="tab" class="tab-btn" id="tab-background" aria-controls="panel-background"
          x-bind:aria-selected="tab === 'background'" x-bind:class="{ 'is-active': tab === 'background' }"
          x-on:click="tab = 'background'; history.replaceState(null, '', '#background')">Background</button>
  <button type="button" role="tab" class="tab-btn" id="tab-github" aria-controls="panel-github"
          x-bind:aria-selected="tab === 'github'" x-bind:class="{ 'is-active': tab === 'github' }"
          x-on:click="tab = 'github'; history.replaceState(null, '', '#github')">GitHub</button>
  <button type="button" role="tab" class="tab-btn" id="tab-contact" aria-controls="panel-contact"
          x-bind:aria-selected="tab === 'contact'" x-bind:class="{ 'is-active': tab === 'contact' }"
          x-on:click="tab = 'contact'; history.replaceState(null, '', '#contact')">Contact</button>
</div>

<div x-show="tab === 'overview'" data-tab="overview" id="panel-overview" role="tabpanel" aria-labelledby="tab-overview" class="tab-panel" markdown="1">

# Web Development, Programming, Scripting and Coding

Web software and tailored solutions for small businesses and individuals: WordPress plugins, Angular front ends and Java web apps, plus the self-hosted servers they run on.

## Focuses

<div class="grid gap-4 md:grid-cols-3 my-6" markdown="1">
<div class="rounded-lg border border-edge bg-panel p-4" markdown="1">

### WHM/cPanel & Webmin/VirtualMin

Fine tuned and optimized experience managing multi tenant self-hosted solutions.

</div>
<div class="rounded-lg border border-edge bg-panel p-4" markdown="1">

### Code4Recovery

Contributor to the 12 Step Meeting List plugin since 2017. Author of the TSML-Ang and BMLT-Angular meeting finders.

</div>
<div class="rounded-lg border border-edge bg-panel p-4" markdown="1">

### Shipped upstream

schema.org `Event` data for meetings (PR #2028), released in **TSML v3.19.20**.

</div>
<div class="rounded-lg border border-edge bg-panel p-4" markdown="1">

### JSP / Java

A hand-built Servlet/JSP site with a MariaDB backend, running on Tomcat.

</div>
<div class="rounded-lg border border-edge bg-panel p-4" markdown="1">

### Linux Server Automation

Bash Scripting and SystemD Service installations and custom authoring, in Fedora or Debian friendly environments.

</div>
<div class="rounded-lg border border-edge bg-panel p-4" markdown="1">

### WordPress/CMS

Managed SQL Databases, PHP Optimization, to emergency remediation, and Plugin and Template creation.

</div>
</div>

---

<p>
  <button type="button" id="contact-link" class="tab-link" x-on:click="tab = 'github'; history.replaceState(null, '', '#github'); window.scrollTo({ top: 0 })">Read the full GitHub report →</button>
</p>

</div>

<div x-show="tab === 'background'" x-cloak data-tab="background" id="panel-background" role="tabpanel" aria-labelledby="tab-background" class="tab-panel" markdown="1">

# AI and Retrieval-Augmented Generation

This site has an AI search built in. Ask it a question in plain English, and it answers from the content of these pages, with links to the sections it used. This tab explains the idea behind it, called **retrieval-augmented generation (RAG)**, and how the search widget puts it to work.

## Why RAG

A large language model (LLM) on its own answers from what it learned during training. It knows nothing about this site, and when it doesn't know something, it can produce an answer that sounds right but isn't.

RAG fixes that by giving the model the right material first. Before answering, the system **retrieves** the passages most relevant to the question from a known set of documents, then asks the model to **generate** an answer from those passages only. The result:

- **Answers come from real content:** these pages, not the model's general knowledge.
- **Every answer shows its sources,** so you can check it.
- **The content can change without retraining anything.** Update a page, re-index it, and the answers follow.

<div class="grid gap-4 md:grid-cols-4 my-6" markdown="1">
<div class="rounded-lg border border-edge bg-panel p-4" markdown="1">

### 1. Index

The site's pages are split into sections at their headings. Each section is turned into an *embedding*: a list of numbers that captures what the text means.

</div>
<div class="rounded-lg border border-edge bg-panel p-4" markdown="1">

### 2. Retrieve

Your question gets an embedding the same way. The sections whose meaning is closest to it are pulled out, even if they use different words.

</div>
<div class="rounded-lg border border-edge bg-panel p-4" markdown="1">

### 3. Generate

The question and those sections go to Google's Gemini model, with instructions to answer only from the sections provided.

</div>
<div class="rounded-lg border border-edge bg-panel p-4" markdown="1">

### 4. Cite

The answer comes back with numbered sources. Each one links to the exact section it came from.

</div>
</div>

## The Site Search Widget

### Try it

Open the search with the **Search** button at the top of the page, by pressing <kbd>/</kbd>, or with <kbd>Ctrl</kbd>+<kbd>K</kbd> (<kbd>⌘</kbd>+<kbd>K</kbd> on a Mac). Type a question and press <kbd>Enter</kbd>. Or start with one of these:

- [What Code4Recovery work has Matthew done?](/?search=What%20Code4Recovery%20work%20has%20Matthew%20done%3F#background)
- [What did the code review of the JSP project find?](/?search=What%20did%20the%20code%20review%20of%20the%20JSP%20project%20find%3F#background)
- [Which libraries and frameworks does this site use?](/?search=Which%20libraries%20and%20frameworks%20does%20this%20site%20use%3F#background)

Click a numbered source under an answer, and the page opens the right tab, scrolls to that section, and briefly highlights it.

### How it works

| Step | What happens | Where |
| --- | --- | --- |
| **1. Ask** | The search box sends your question to the search server. | The widget on this page, built with Alpine.js |
| **2. Find** | The server finds the sections of this site that best match the question's meaning. | search.lovethecode.cloud: a Node.js service on Matthew's own server |
| **3. Answer** | Gemini writes an answer using only those sections, and lists the ones it used. | Google's Gemini API, called by the server |
| **4. Show** | The widget displays the answer and turns each source into a link to its section. | The widget on this page |

### Design choices

- **The website stays static.** These pages are still plain HTML hosted on GitHub Pages. All the AI work happens on a separate search server, so the site needs no backend of its own.
- **API keys never reach the browser.** Only the search server talks to Gemini, so the Gemini key stays on the server and out of the page's code.
- **Answers are grounded and cited.** The model answers from this site's own sections, and every answer lists them as clickable sources.
- **AI answers only, for now.** The server can also return matching sections as you type, a semantic search that doesn't use the AI. It's switched off for now (`search_suggest: false` in `_config.yml`), and turning it back on is a one-line change. With it on, the widget falls back to a plain-text search of the page if the server can't be reached.
- **Usage is limited.** The server caps how often questions can be asked, which keeps AI costs predictable, and the widget shows a clear message when the limit is hit.
- **Shareable searches.** A link like `lovethecode.cloud/?search=your+question` opens the search with that question already asked.
- **Built for keyboards and screen readers.** The widget opens and runs from the keyboard, keeps focus inside while it's open, and announces results to screen readers.

<p class="text-sm text-gray-400">Privacy: questions typed into the search are sent to the search server and to Google's Gemini API to produce an answer. Avoid entering personal information.</p>

## RAG for Your Business

The same pattern works for a business's own content: product and service details, policies, FAQs, internal documentation, or a directory like a meeting list. Customers or staff ask in plain language and get answers backed by your own material, with sources they can check.

<p>
  <button type="button" class="tab-link" x-on:click="tab = 'contact'; history.replaceState(null, '', '#contact'); window.scrollTo({ top: 0 })">Talk to Matthew about adding AI search to your site →</button>
</p>

</div>

<div x-show="tab === 'github'" x-cloak data-tab="github" id="panel-github" role="tabpanel" aria-labelledby="tab-github" class="tab-panel" markdown="1">

{% include_relative README.md %}

</div>

<div x-show="tab === 'contact'" x-cloak data-tab="contact" id="panel-contact" role="tabpanel" aria-labelledby="tab-contact" class="tab-panel" markdown="1">

# Contact

Feel free to contact Matthew about any matters of web development: a project, this work, or a role.

---



{% include contact-modal.html %}

</div>
