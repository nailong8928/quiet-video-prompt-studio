# Devpost Submission Draft — Quiet Video Prompt Studio

> Ready to copy into the Open Agentic Web Challenge on Devpost.
> Replace the two `<REPLACE_WITH_...>` placeholders after deployment.
> Required: site URL, text description, screenshots, and a public YouTube
> video under 2 minutes in which the entrant personally explains the project
> (AI-generated narration is not allowed — see `demo-video-script.md`).

## Project Name

**Quiet Video Prompt Studio**

## Tagline

Describe a quiet moment in one sentence; a five-agent team operating the page
itself composes your copy-ready AI video prompt.

## Site URL

`https://nailong8928.github.io/quiet-video-prompt-studio/`

## Repository

`https://github.com/nailong8928/quiet-video-prompt-studio`

## Inspiration

I shoot quiet landscapes with a pocket camera and generate short cinematic AI
videos from them. Writing a good video prompt means juggling scene, camera,
light, sound, duration and aspect ratio — and the result is only as calm as the
choices behind it. I wanted a studio where I describe the moment once, in one
sentence, and a small team of specialist agents makes those choices with me,
visibly, on the page — not in a black-box chat.

## What it does

Quiet Video Prompt Studio is an open agentic website built to the Worldwide
Agentic Web MVP spec. On the left is a manual studio: 8 quiet scenes (snowy
station platform, hot tea by a winter window, rainy convenience store, misty
morning lake…), perspective, lighting, soundscape, duration and aspect ratio,
composing an English AI video prompt plus a Chinese explanation, ready to copy
into any video generator. On the right, the agent director desk runs a
five-agent Neuro SAN-style network in the visitor's browser with the visitor's
own LLM key (BYOK):

- **front_desk** understands the one-sentence idea and delegates;
- **scene_agent** picks and sets the matching scene;
- **camera_agent** sets perspective, lighting, duration and aspect;
- **sound_agent** designs the ambient soundscape;
- **prompt_composer** composes and displays the final prompt.

Agents act through the site's own functions (`website_get_studio_state`,
`website_set_scene`, `website_set_options`, `website_randomize`,
`website_compose_prompt`), the same methods the manual buttons call, so every
agent change is visible and undoable on the page. The network, manifest,
discovery files (`.well-known/`, `agent-mcp.json`) and action bridge are
published with the site, so other agent websites can call this network too.

## How I built it

- Followed the official `agentify-website` skill end to end: capability
  inventory, network design in HOCON (`quiet_video_studio.hocon`), site
  actions wrapping the page object, `build_network.mjs` generation and
  `--check` validation, Node tests with a scripted model.
- Pure static site: HTML/CSS/vanilla JS modules, zero build step for the page,
  relative paths so it works under a GitHub Pages subpath.
- The browser runtime is the skill's patched nsdeploy runtime, copied
  unchanged; it provides the BYOK chat, settings and tool execution.
- Grounding rules in the network keep agents honest: facts only from tool
  results, no invented scenes, and a plain "cannot render video" decline —
  this studio composes prompts, it does not generate video.

## Challenges I ran into

- Making each specialist list only its own `website_*` tools so delegation
  stays predictable, while the front desk still answers scene questions
  directly from the read tool.
- Refusal semantics: invalid scene/option values must change nothing and
  return a reason the agent can relay, instead of throwing (which the runtime
  reports as "unknown outcome").
- Keeping the manual studio fully usable with no API key, while the assistant
  panel gracefully explains that a key is needed.

## What I learned

An agentic website is mostly interface discipline: one page object, one set of
operations, shared by buttons and agents alike. The network file is public, so
instructions must ground the model in tool results rather than copied data.

## What's next

- Share a read-only bridge action so other agent sites can ask which scenes
  exist without visiting the page.
- More scenes and a seasonal light model, still composed — never rendered —
  by the studio.

## AI tool disclosure

Gemini was used as a coding and writing assistant to draft the frontend, the
agent-network HOCON and English copy. The idea, the quiet-scene concept,
feature scope and final verification were done by me. The demo video is
recorded and narrated by me personally, as the rules require.
