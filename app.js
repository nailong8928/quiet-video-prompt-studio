// Quiet Video Prompt Studio page module.
// Exports App.page: the single page object whose methods the manual UI buttons
// and the agent actions (site-actions.js) both call, so both follow one set of rules.

const SCENES = [
  { id: "snowy_pond", zh: "雪夜池塘", en: "Snowy Night Pond", visual: "a still dark pond surrounded by snow-covered reeds, gentle snowflakes dissolving on the water surface" },
  { id: "snowy_station", zh: "雪中车站站台", en: "Snowy Train Platform", visual: "an empty rural train platform in falling snow, soft glowing overhead lamps and distant rail tracks" },
  { id: "winter_tea", zh: "冬日窗边热茶", en: "Hot Tea by a Winter Window", visual: "a ceramic cup of steaming hot tea on a wooden sill beside a frosted window overlooking quiet winter snow" },
  { id: "snowy_forest", zh: "雪中森林小径", en: "Snowy Forest Path", visual: "a narrow untouched path winding through tall pine trees heavy with fresh snow" },
  { id: "riverside_dusk", zh: "河边黄昏", en: "Riverside Dusk", visual: "a calm wide river reflecting fading amber clouds, tall grass swaying gently along the bank" },
  { id: "rainy_konbini", zh: "雨夜便利店", en: "Rainy Night Convenience Store", visual: "a quiet corner convenience store glowing warmly through rain-streaked glass, wet asphalt reflecting soft light" },
  { id: "misty_lake", zh: "清晨薄雾湖面", en: "Misty Morning Lake", visual: "a glassy mountain lake veiled in drifting morning mist, a lone wooden pier fading into fog" },
  { id: "firefly_meadow", zh: "夏夜萤火虫草地", en: "Summer Night Firefly Meadow", visual: "an open summer meadow at night with slow-drifting fireflies hovering above tall grass" }
];

const OPTIONS_MAP = {
  perspective: {
    first_person: { en: "first-person POV, subtle handheld breathing", zh: "第一人称视角，轻微自然呼吸感" },
    third_person: { en: "third-person cinematic framing, slow steady push-in", zh: "第三人称电影构图，缓慢平稳推进" }
  },
  lighting: {
    morning: { en: "soft cool early morning light, gentle mist diffusion", zh: "柔和清冷的清晨光线，微雾漫射" },
    dusk: { en: "muted golden-hour dusk light, long soft shadows", zh: "克制的黄昏余晖，柔和长影" },
    warm_night: { en: "warm practical tungsten night light against deep cool shadows", zh: "深邃夜色中的温暖室内/路灯暖光" }
  },
  sound: {
    ambient: { en: "natural delicate ambient soundscape, soft wind and subtle texture", zh: "细腻自然的环境音，微风与轻柔细节声" },
    silent: { en: "complete meditative silence", zh: "纯粹安静的无声留白" },
    distant_bell: { en: "quiet ambience punctuated by a soft distant bell", zh: "安静环境底噪伴随远处轻柔钟声" }
  },
  duration: {
    "5s": { en: "5 seconds", zh: "5 秒" },
    "10s": { en: "10 seconds", zh: "10 秒" },
    "20s": { en: "20 seconds", zh: "20 秒" }
  },
  aspect: {
    "16:9": { en: "16:9 widescreen", zh: "16:9 横屏" },
    "9:16": { en: "9:16 vertical", zh: "9:16 竖屏" }
  }
};

const I18N = {
  zh: {
    subtitle: "安静电影感 AI 视频提示词工作室",
    sceneHeading: "1. 选择安静场景",
    randomize: "随机组合",
    optionsHeading: "2. 镜头与氛围参数",
    perspectiveLabel: "视角",
    lightingLabel: "光线",
    soundLabel: "声音",
    durationLabel: "时长",
    aspectLabel: "画幅",
    generateBtn: "生成提示词",
    copyBtn: "一键复制英文提示词",
    zhNoteTitle: "中文画面与声音说明",
    copied: "已复制英文提示词到剪贴板。"
  },
  en: {
    subtitle: "Minimalist Cinematic AI Video Prompt Workbench",
    sceneHeading: "1. Choose a Quiet Scene",
    randomize: "Randomize",
    optionsHeading: "2. Camera & Atmosphere",
    perspectiveLabel: "Perspective",
    lightingLabel: "Lighting",
    soundLabel: "Sound",
    durationLabel: "Duration",
    aspectLabel: "Aspect Ratio",
    generateBtn: "Compose Prompt",
    copyBtn: "Copy English Prompt",
    zhNoteTitle: "Chinese Explanation",
    copied: "English prompt copied to the clipboard."
  }
};

// Element id -> I18N key, so language switching needs no selector search.
const I18N_ELEMENTS = {
  subtitle: "subtitle",
  sceneHeading: "sceneHeading",
  randomizeBtn: "randomize",
  optionsHeading: "optionsHeading",
  perspectiveLabel: "perspectiveLabel",
  lightingLabel: "lightingLabel",
  soundLabel: "soundLabel",
  durationLabel: "durationLabel",
  aspectLabel: "aspectLabel",
  composeBtn: "generateBtn",
  copyBtn: "copyBtn",
  zhNoteTitle: "zhNoteTitle"
};

const OPTION_CONTROLS = {
  perspective: "optPerspective",
  lighting: "optLighting",
  sound: "optSound",
  duration: "optDuration",
  aspect: "optAspect"
};

/**
 * The studio page: its state, its operations and its rendering.
 * Operations validate first and refuse by returning {ok: false, reason, field}
 * without changing anything; they never throw for bad input.
 */
class StudioPage {
  constructor() {
    this.state = {
      lang: "zh",
      sceneId: "snowy_station",
      perspective: "third_person",
      lighting: "warm_night",
      sound: "ambient",
      duration: "10s",
      aspect: "16:9",
      lastPromptEn: "",
      lastNoteZh: ""
    };
  }

  /** Scene ids the agent schema may offer. */
  sceneIds() {
    return SCENES.map((scene) => scene.id);
  }

  /** Allowed values for one option group. */
  optionValues(group) {
    return Object.keys(OPTIONS_MAP[group]);
  }

  /**
   * Plain-JSON snapshot: the scene catalog, the option groups, the current
   * selection and the latest composed prompt. Copies, not live objects.
   */
  getState() {
    return {
      scenes: SCENES.map((scene) => ({ ...scene })),
      options: Object.fromEntries(
        Object.entries(OPTIONS_MAP).map(([group, values]) => [group, Object.keys(values)])
      ),
      current: { ...this.state },
      promptEn: this.state.lastPromptEn,
      noteZh: this.state.lastNoteZh
    };
  }

  /** Select one scene by id and re-render the scene grid. */
  setScene(sceneId) {
    const found = SCENES.find((scene) => scene.id === sceneId);
    if (!found) {
      return { ok: false, reason: `Unknown sceneId: ${sceneId}. Pick one from the scenes list.`, field: "sceneId" };
    }
    this.state.sceneId = found.id;
    this.renderScenes();
    return { ok: true, scene: { ...found }, current: { ...this.state } };
  }

  /**
   * Set any subset of perspective/lighting/sound/duration/aspect.
   * Checks every given value before changing anything.
   */
  setOptions(args = {}) {
    for (const group of Object.keys(OPTION_CONTROLS)) {
      if (args[group] !== undefined && !OPTIONS_MAP[group][args[group]]) {
        return {
          ok: false,
          reason: `Unknown ${group}: ${args[group]}. Allowed: ${Object.keys(OPTIONS_MAP[group]).join(", ")}.`,
          field: group
        };
      }
    }
    for (const group of Object.keys(OPTION_CONTROLS)) {
      if (args[group] !== undefined) {
        this.state[group] = args[group];
      }
    }
    this.syncOptionControls();
    return { ok: true, current: { ...this.state } };
  }

  /** Randomize scene and options, then compose. Returns the composed prompt. */
  randomize() {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    this.state.sceneId = pick(SCENES).id;
    for (const group of Object.keys(OPTION_CONTROLS)) {
      this.state[group] = pick(Object.keys(OPTIONS_MAP[group]));
    }
    this.renderScenes();
    this.syncOptionControls();
    return this.composePrompt();
  }

  /**
   * Compose the final English video prompt and Chinese explanation from the
   * current selection and show them on the page.
   */
  composePrompt(args = {}) {
    const extraDetail = typeof args.extraDetail === "string" ? args.extraDetail.trim() : "";
    if (extraDetail.length > 200) {
      return { ok: false, reason: "extraDetail is too long (200 characters at most).", field: "extraDetail" };
    }
    const scene = SCENES.find((item) => item.id === this.state.sceneId) || SCENES[0];
    const p = OPTIONS_MAP.perspective[this.state.perspective];
    const l = OPTIONS_MAP.lighting[this.state.lighting];
    const s = OPTIONS_MAP.sound[this.state.sound];
    const extra = extraDetail ? `, ${extraDetail}` : "";

    this.state.lastPromptEn = [
      `Quiet cinematic shot of ${scene.visual}${extra}.`,
      `Camera: ${p.en}.`,
      `Lighting: ${l.en}.`,
      `Audio mood: ${s.en}.`,
      `Restrained color palette, natural film grain, unhurried pacing, 35mm lens, ${this.state.duration}, aspect ratio ${this.state.aspect}.`
    ].join(" ");
    this.state.lastNoteZh =
      `场景：${scene.zh}；视角与运镜：${p.zh}；光线：${l.zh}；声音设计：${s.zh}；` +
      `规格：${this.state.duration} / ${this.state.aspect}。整体克制留白，可直接复制到 AI 视频工具使用。`;

    const enOut = document.getElementById("enPromptOutput");
    const zhOut = document.getElementById("zhNoteOutput");
    if (enOut) enOut.textContent = this.state.lastPromptEn;
    if (zhOut) zhOut.textContent = this.state.lastNoteZh;
    return {
      ok: true,
      sceneId: scene.id,
      current: { ...this.state },
      promptEn: this.state.lastPromptEn,
      noteZh: this.state.lastNoteZh
    };
  }

  /** Toggle the manual UI language between Chinese and English. */
  toggleLanguage() {
    this.state.lang = this.state.lang === "zh" ? "en" : "zh";
    this.applyLanguage();
    return { ok: true, lang: this.state.lang };
  }

  renderScenes() {
    const grid = document.getElementById("sceneGrid");
    if (!grid) return;
    const buttons = SCENES.map((scene) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `scene-card${scene.id === this.state.sceneId ? " active" : ""}`;
      btn.textContent = this.state.lang === "zh" ? scene.zh : scene.en;
      btn.setAttribute("aria-pressed", scene.id === this.state.sceneId ? "true" : "false");
      btn.addEventListener("click", () => {
        this.setScene(scene.id);
        this.composePrompt();
      });
      return btn;
    });
    grid.replaceChildren(...buttons);
  }

  syncOptionControls() {
    for (const [group, id] of Object.entries(OPTION_CONTROLS)) {
      const control = document.getElementById(id);
      if (control) control.value = this.state[group];
    }
  }

  applyLanguage() {
    const dict = I18N[this.state.lang];
    for (const [id, key] of Object.entries(I18N_ELEMENTS)) {
      const el = document.getElementById(id);
      if (el && dict[key]) el.textContent = dict[key];
    }
    this.renderScenes();
  }

  /** Wire the manual controls to the same operations the agent calls. */
  init() {
    this.applyLanguage();
    this.syncOptionControls();
    this.composePrompt();

    document.getElementById("langToggle")?.addEventListener("click", () => this.toggleLanguage());
    document.getElementById("randomizeBtn")?.addEventListener("click", () => this.randomize());
    document.getElementById("composeBtn")?.addEventListener("click", () => this.composePrompt());
    document.getElementById("copyBtn")?.addEventListener("click", async (event) => {
      await navigator.clipboard.writeText(this.state.lastPromptEn);
      const btn = event.currentTarget;
      const original = btn.textContent;
      btn.textContent = I18N[this.state.lang].copied;
      setTimeout(() => { btn.textContent = original; }, 1600);
    });
    for (const id of Object.values(OPTION_CONTROLS)) {
      document.getElementById(id)?.addEventListener("change", () => {
        const args = {};
        for (const [group, controlId] of Object.entries(OPTION_CONTROLS)) {
          args[group] = document.getElementById(controlId).value;
        }
        this.setOptions(args);
        this.composePrompt();
      });
    }
  }
}

export class App {
  static page = new StudioPage();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.page.init());
  } else {
    App.page.init();
  }
}
