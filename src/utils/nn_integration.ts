// Share property colors with Notebook Navigator plugin

import { HSL, Plugin } from "obsidian"
import PrettyPropertiesPlugin from "src/main"
import { PillColorSettings } from "src/settings/settings"
import { updateAllProperties } from "src/updates/updateElements";
import type { NotebookNavigatorAPI, PropertyMetadata, TagMetadata } from '../../notebook-navigator';
import { propertyColorSaveCallback } from "src/menus/selectColorMenus";
import { getPropertyType } from "./propertyUtils";
import { Plugins } from "@obsidian-typings/obsidian-public-latest";
import { i18n } from "src/localization/localization";
import { getTextLightness } from "src/updates/updatePills";

export interface NNPlugin extends Plugin {
    api: NotebookNavigatorAPI,
    settings: Record<string, unknown>
}


interface PluginsPatched extends Plugins {
    pp_patched?: boolean
}


const getNNApi = (plugin: PrettyPropertiesPlugin) => {
    let nn = plugin.app.plugins.getPlugin("notebook-navigator") as NNPlugin | undefined
    return nn?.api
}






export const trackNNPluginEnabled = (plugin: PrettyPropertiesPlugin) => {

    // Try to register events immediately in case NN plugin is already loaded
    registerNNEvents(plugin)

    // Patch enablePlugin to be able to know when NN plugin is turned on (in case it is disabled or user reloads it manually at some point).
    // Register events again after NN is enabled
    const pluginsManifests = plugin.app.plugins as PluginsPatched

    if (!pluginsManifests.pp_patched) {
      pluginsManifests.pp_patched = true

      const originalEnable = pluginsManifests.enablePlugin.bind(pluginsManifests);
      pluginsManifests.enablePlugin = async (id) => {
          const result = await originalEnable(id);
          if(id == "notebook-navigator") {
            registerNNEvents(plugin)
          }
          return result;
      };
    }
}








export const registerNNEvents = (plugin: PrettyPropertiesPlugin) => {

    let nnApi = getNNApi(plugin)
    if (!nnApi) return

    plugin.registerEvent(nnApi.on("property-changed", (data: { nodeId: string, metadata: PropertyMetadata | null }) => {
        if (plugin.pendingDataSendToNN.has(data.nodeId)) return
        void setPPcolorsFromNN(data, nnApi, plugin)
    }))

    plugin.registerEvent(nnApi.on("tag-changed", (data: { tag: string, metadata: TagMetadata | null }) => {
        if (plugin.pendingDataSendToNN.has(data.tag)) return
        void setPPcolorsFromNN(data, nnApi, plugin)
    }))
}





const themeColors = [
    "red",
    "orange",
    "yellow",
    "green",
    "cyan",
    "blue",
    "purple",
    "pink"
]

const bgThemeColors = themeColors.map(color => "rgba(var(--color-" + color + "-rgb), 0.15)")
const textThemeColors = themeColors.map(color => "rgba(var(--color-" + color + "-rgb), 1)")





const setPPcolorsFromNN = async (
    data: { nodeId: string, metadata: PropertyMetadata | null } | { tag: string, metadata: TagMetadata | null }, 
    nnApi: NotebookNavigatorAPI, 
    plugin: PrettyPropertiesPlugin
) => {

    

    if (!plugin.settings.enableSetPPColorsFromNN) return

    let propKey = ""
    let propVal = ""

    if ("tag" in data) {
        propKey = "tags"
        propVal = data.tag
    }

    else if ("nodeId" in data) {
        let nodeId = data.nodeId
        let propParts = nnApi.propertyNodes.parse(nodeId)

        if (propParts && propParts.kind == "value") {
            propKey = propParts.key
            propVal = propParts.valuePath
        }
    }

    if (propKey && propVal) {

        let propType = getPropertyType(propKey, plugin)

        let allowedTypes = ["text", "multitext", "tags", "aliases"]

        if (!propType || typeof propType != "string" || !allowedTypes.includes(propType)) return


        let propName = plugin.app.metadataTypeManager.getPropertyInfo(propKey.toLowerCase())?.name || propKey
        let metadata = data.metadata

        let pillColorSettings = plugin.settings.propertyColors[propName]?.[propVal]

        if (!pillColorSettings || !metadata) {
            pillColorSettings = {
                pillColor: "default",
                textColor: "default"
            }
        }

        if (metadata) {
            let color = metadata.color

            if (color && typeof color == "string" && color.startsWith("#")) {
                let textColor = convertHexToHSL(color)
                if (textColor) {
                    pillColorSettings.textColor = textColor
                }
            } else if (!color) {
                pillColorSettings.textColor = "default"
            } else if (textThemeColors.find(c => c == color)) {
                pillColorSettings.textColor = themeColors[textThemeColors.indexOf(color)]
            } else if (color == "var(--text-accent)") {
                pillColorSettings.textColor = "accent"
            }

            let backgroundColor = metadata.backgroundColor

            if (backgroundColor && typeof backgroundColor == "string" && backgroundColor.startsWith("#")) {
                let pillColor = convertHexToHSL(backgroundColor)
                if (pillColor) {
                    pillColorSettings.pillColor = pillColor
                }
            } else if (!backgroundColor) {
                pillColorSettings.pillColor = "default"
            } else if (bgThemeColors.find(c => c == backgroundColor)) {
                pillColorSettings.pillColor = themeColors[bgThemeColors.indexOf(backgroundColor)]
            } else if (backgroundColor == "hsla(var(--interactive-accent-hsl), 0.15)") {
                pillColorSettings.pillColor = "accent"
            }


            if (pillColorSettings.pillColor == pillColorSettings.textColor) {
                pillColorSettings.textColor = "default"
            }

        }

        await propertyColorSaveCallback(propName, propVal, pillColorSettings, plugin, true)
        updateAllProperties(plugin)
    }
}






export const setNotebookNavigatorColors = async (
    pillColorSettings: PillColorSettings,
    propName: string, 
    propVal: string, 
    plugin: PrettyPropertiesPlugin
) => {

    if (!plugin.settings.enableSetNNColors) return
    let nnApi = getNNApi(plugin)
    if (!nnApi) return

    let pillColor = pillColorSettings["pillColor"]
    let textColor = pillColorSettings["textColor"]

    if ((textColor == undefined || textColor == "default")) {
        if (themeColors.find(c => c == pillColor) || pillColor == "accent") {
            textColor = pillColor
        } else if (pillColor && typeof pillColor != "string") {
            let textLightness = getTextLightness(pillColor)
            textColor = {h: pillColor.h, s: pillColor.s, l: textLightness}
        }
    } 
  await setNotebookNavigatorColor(pillColor, textColor, propName, propVal, nnApi, plugin)
}




const computeNotebookNavigatorColor = (color: string | HSL | undefined, colorType: string) => {
  let computedColor = null

  if (typeof color == "string" && themeColors.find((c) => c == color)) {
    if (colorType == "pillColor") {
      computedColor = "rgba(var(--color-" + color + "-rgb), 0.15)";
    } else if (colorType == "textColor") {
      computedColor = "rgba(var(--color-" + color + "-rgb), 1)";
    }
  } else if (color == "accent") {
    if (colorType == "pillColor") {
      computedColor = "hsla(var(--interactive-accent-hsl), 0.15)";
    } else if (colorType == "textColor") {
      computedColor = "var(--text-accent)";
    }
  } else if (color && typeof color != "string") {
    let hslString = color.h + " ," + color.s + "% ," + color.l + "%";
    computedColor = "hsl(" + hslString + ")";
  } else {
    computedColor = null;
  }
  return computedColor
}



export const setNotebookNavigatorColor = async (
    pillColor: string | HSL | undefined, 
    textColor: string | HSL | undefined,
    propName: string, 
    propVal: string, 
    nnApi: NotebookNavigatorAPI,
    plugin: PrettyPropertiesPlugin
) => {

    let meta: Record<string, string | null> = {
        color: computeNotebookNavigatorColor(textColor, "textColor"),
        backgroundColor: computeNotebookNavigatorColor(pillColor, "pillColor")
    }

    if (propName == "tags") {
        plugin.pendingDataSendToNN.add(propVal)
        try {
            await nnApi.metadata.setTagMeta(propVal, meta);
        } finally {
            plugin.pendingDataSendToNN.delete(propVal)
        }
    }

    let propId = nnApi.propertyNodes.buildValue(propName, propVal);

    if (propId) {
        plugin.pendingDataSendToNN.add(propId)
        try {
            await nnApi.metadata.setPropertyMeta(propId, meta);
        } finally {
            plugin.pendingDataSendToNN.delete(propId)
        }
    }
}



const convertHexToHSL = (hex: string): HSL | undefined => {
  hex = hex.replace(/#/g, '');
    if (hex.length === 3) {
        hex = hex.split('').map(function (hex) {
            return hex + hex;
        }).join('');
    }

    hex = hex.slice(0, 6)

    let result = /^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})[\da-z]{0,0}$/i.exec(hex);
    if (!result || !result[1] || !result[2] || !result[3]) return

    let r = parseInt(result[1], 16);
    let g = parseInt(result[2], 16);
    let b = parseInt(result[3], 16);
    r = r / 255
    g = g / 255
    b = b / 255
    let max = Math.max(r, g, b),
        min = Math.min(r, g, b);
    let h = 0
    let s, l = (max + min) / 2;
    if (max == min) {
        h = s = 0;
    } else {
        let d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r:
                h = (g - b) / d + (g < b ? 6 : 0);
                break;
            case g:
                h = (b - r) / d + 2;
                break;
            case b:
                h = (r - g) / d + 4;
                break;
        }
        h = h / 6;
    }
    s = Math.round(s * 100);
    l = Math.round(l * 100);
    h = Math.round(360 * h);

    return { h, s, l }
}







export const exportColorsToNN = async (plugin: PrettyPropertiesPlugin) => {
    let propertyColors = plugin.settings.propertyColors
    let coloredProps = Object.keys(propertyColors)

    for (let propName of coloredProps) {
        let propObj = propertyColors[propName]!
        let propValues = Object.keys(propObj)

        for (let propVal of propValues) {
            let colorSettingsObj = propObj[propVal]!
            await setNotebookNavigatorColors(colorSettingsObj, propName, propVal, plugin)
        } 
    }
    new Notice(i18n.t("ALL_COLORS_EXPORTED"))
}





export const importColorsFromNN = async (plugin: PrettyPropertiesPlugin, nn: NNPlugin) => {

    let nnApi = getNNApi(plugin)
    if (!nnApi) return

    let propertyColors = nn.settings.propertyColors as Record<string, string>
    let propertyBackgroundColors = nn.settings.propertyBackgroundColors as Record<string, string>
    let tagColors = nn.settings.tagColors as Record<string, string>
    let tagBackgroundColors = nn.settings.tagBackgroundColors as Record<string, string>

    let propertyColorsIds = Object.keys(propertyColors)
    let propertyBackgroundColorsIds = Object.keys(propertyBackgroundColors)
    let tagColorsIds = Object.keys(tagColors)
    let tagBackgroundColorsIds = Object.keys(tagBackgroundColors)

    let tagIds = new Set(tagColorsIds.concat(tagBackgroundColorsIds))
    let propertyIds = new Set(propertyColorsIds.concat(propertyBackgroundColorsIds))

    for (let nodeId of propertyIds) {
        let color = propertyColors[nodeId]
        let backgroundColor = propertyBackgroundColors[nodeId]
        let data = { nodeId, metadata: {color, backgroundColor} }
        await setPPcolorsFromNN(data, nnApi, plugin)
    }

    for (let tag of tagIds) {
        let color = tagColors[tag]
        let backgroundColor = tagBackgroundColors[tag]
        let data = { tag, metadata: {color, backgroundColor} }
        await setPPcolorsFromNN(data, nnApi, plugin)
    }

    new Notice(i18n.t("ALL_COLORS_IMPORTED"))
}