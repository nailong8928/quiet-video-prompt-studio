// Registers this website's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
// Each action wraps the same App.page method the manual buttons call.
import { App } from "./app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getStudioStateAction());
    actions.register(SiteActions.setSceneAction());
    actions.register(SiteActions.setOptionsAction());
    actions.register(SiteActions.randomizeAction());
    actions.register(SiteActions.composePromptAction());
  }

  static getStudioStateAction() {
    return {
      name: "get_studio_state",
      description:
        "Read the studio's 8 quiet scenes (id, Chinese and English names, visual description), " +
        "the allowed perspective/lighting/sound/duration/aspect values, the current selection, " +
        "and the latest composed prompt. Changes nothing. Call it before answering about scenes " +
        "or options, and again in each turn that needs it: the visitor can also use the page.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState()
    };
  }

  static setSceneAction() {
    return {
      name: "set_scene",
      description:
        "Call it only when the visitor asks for a scene or a mood that matches one. Select one " +
        "of the 8 quiet scenes on the page by sceneId (from website_get_studio_state) and show " +
        "it as active. Returns the scene and current selection, or ok false with a reason. " +
        "Does not compose the prompt.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["sceneId"],
        properties: {
          sceneId: {
            type: "string",
            enum: App.page.sceneIds(),
            description: "Scene id from website_get_studio_state."
          }
        }
      },
      execute: (args) => App.page.setScene(args.sceneId)
    };
  }

  static setOptionsAction() {
    return {
      name: "set_options",
      description:
        "Call it only when the visitor asks to change camera or atmosphere settings. Set any " +
        "subset of perspective, lighting, sound, duration and aspect on the page; omitted " +
        "fields keep their current values. Returns the current selection, or ok false with a " +
        "reason and nothing changed. Does not compose the prompt.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          perspective: {
            type: "string",
            enum: App.page.optionValues("perspective"),
            description: "Camera perspective the visitor asked for."
          },
          lighting: {
            type: "string",
            enum: App.page.optionValues("lighting"),
            description: "Lighting mood the visitor asked for."
          },
          sound: {
            type: "string",
            enum: App.page.optionValues("sound"),
            description: "Soundscape the visitor asked for."
          },
          duration: {
            type: "string",
            enum: App.page.optionValues("duration"),
            description: "Video duration the visitor asked for."
          },
          aspect: {
            type: "string",
            enum: App.page.optionValues("aspect"),
            description: "Aspect ratio the visitor asked for."
          }
        }
      },
      execute: (args) => App.page.setOptions(args)
    };
  }

  static randomizeAction() {
    return {
      name: "randomize",
      description:
        "Call it only when the visitor asks for a random or surprise combination. Randomize " +
        "the scene and all camera/atmosphere options on the page and compose the prompt. " +
        "Returns the composed English prompt and Chinese explanation.",
      effect: "write",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.randomize()
    };
  }

  static composePromptAction() {
    return {
      name: "compose_prompt",
      description:
        "Call it only when the visitor asks for the final prompt, after scene and options are " +
        "set. Compose the copy-ready English AI video prompt and Chinese explanation from the " +
        "current selection and display them on the page. extraDetail may add one short visual " +
        "detail the visitor mentioned, in English. Returns promptEn and noteZh.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          extraDetail: {
            type: "string",
            maxLength: 200,
            description: "One short extra visual detail from the visitor, in English, e.g. 'a cup of hot tea on the bench'."
          }
        }
      },
      execute: (args) => App.page.composePrompt(args)
    };
  }
}

export const registerActions = SiteActions.registerActions;
