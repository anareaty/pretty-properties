import { App, PluginSettingTab, HSL, requireApiVersion } from 'obsidian';
import { i18n } from '../localization/localization';
import PrettyPropertiesPlugin from "../main";

import { getBannerSettingsDefinitions, showBannerSettings } from './bannerSettings';
import { getIconSettingsDefinitions, showIconSettings } from './iconSettings';
import { getCoverSettingsDefinitions, showCoverSettings } from './coverSettings';
import { getOtherSettingsDefinitions, showOtherSettings } from './otherSettings';
import { getColorSettingsDefinitions, showColorSettings } from './colorSettings';
import { getHiddenSettingsDefinitions, showHiddenSettingsTab } from './hiddenSettingsTab';
import { getFormatSettingsDefinitions, showFormatSettingsTab } from './formatSettings';
import { getAdditionalSettingsDefinitions, showAdditionalSettingsTab } from './additionalSettings';



export interface PillColorSettings {
	pillColor?: HSL | string | undefined,
	textColor?: HSL | string | undefined
}
export interface PPPluginSettings {
    hiddenProperties: string[];
	markdownProperties: string[];
    propertyPillColors: Record<string, PillColorSettings>;
	propertyLongtextColors: Record<string, PillColorSettings>;
	tagColors: Record<string, PillColorSettings>; 
    enableBanner: boolean;
	enableIcon: boolean;
    enableCover: boolean;
    bannerProperty: string;
	iconProperty: string;
    coverProperty?: string;//deprecated
	extraCoverProperties?: string[];//deprecated
	coverProperties: Array<{ property: string; format: string }>;
	coverShapeProperty: string;
	coverPositionProperty: string;
    bannerHeight: number;
    bannerHeightMobile: number;
	bannerHeightPopover: number;
    bannerMargin: number;
	bannerMarginMobile: number;
    bannerFading: boolean;
	coverDefaultWidth1: number;
	coverDefaultWidth2: number;
	coverDefaultWidth3: number;
	coverMaxHeight: number;
	coverMaxHeightTopBottom: number;
	coverMaxHeightMobile: number;
	coverMaxHeightTopBottomCanvas: number;
    coverVerticalWidth: number;
    coverHorizontalWidth: number;
    coverSquareWidth: number;
    coverCircleWidth: number;
	coverMaxWidthPopover: number;
	coverMaxWidthCanvas: number;
    progressProperties: Record<string, {maxNumber?: number, maxProperty?: string}>;
	bannersFolder: string;
	coversFolder: string;
	iconsFolder: string;
	showColorSettings: boolean;
	showTextColorSettings: boolean;
	showHiddenSettings: boolean;
	showHiddenEmptySettings: boolean;
	showExtraFormattings: boolean;
	showMdProperties: boolean;
	iconSize: number;
	iconTopMargin: number;
	iconTopMarginMobile: number;
	iconTopMarginWithoutBanner: number;
	iconLeftMargin: number;
	iconGap: number;
	bannerIconGap: number;
	bannerIconGapMobile: number;
	iconColor: string;
	iconColorDark: string;
	iconBackground: boolean;
	bannerPositionProperty: string;
	addPillPadding: string;
	enableColorButtonInBases:boolean;
	customDateFormat: string;
  	customDateTimeFormat: string;
	enableCustomDateFormat: boolean;
	enableCustomDateFormatInBases: boolean;
	enableRelativeDateColors: boolean;
	settingsTab: string;
	propertyFormats: Record<string, { format: string }>;
	enableColoredProperties: boolean;
	nonLatinTagsSupport: boolean;
	enableColorButton: boolean;
	propertySearchKey: string;
	showTagColorSettings: boolean;
	iconSizeMobile: number;
	iconSizePopover: number;
	hidePropertiesInPropTab: boolean;
	mathProperties: string[];
	enableMath: boolean;
	dateColors: Record<string, PillColorSettings>;
	coverPosition: string;
	enableBannersInPopover: boolean;
	enableIconsInPopover: boolean;
	enableCoversInPopover: boolean;
	hideAllEmptyProperties: boolean;
	hiddenWhenEmptyProperties: string[];
	iconInTitle: boolean;
	titleIconSize: number;
	titleTextIconMatchTitleSize: boolean;
	imageLinkFormat: string;
	hideMetadataContainerIfAllPropertiesHiddenEditing: boolean;
	hideMetadataContainerIfAllPropertiesHiddenReading: boolean;
	autoHidePropertiesWithBanner: boolean;
	hideCoverCollapsed: boolean;
	hidePropTitle: boolean;
	hideAddPropertyButton: boolean;
	dontShowColorMigrationMessage: boolean;
	propertyColors: Record<string, Record<string, PillColorSettings>>;
	propertyColorSettingRevealed: string
	coverClassesMigrated2: boolean,
	propertySelectOptions: Record<string, {
		path: string,
		options: string[]
	}[]>
	enablePropertySearch: boolean,
	enableSetNNColors: boolean,
	enableSetPPColorsFromNN: boolean,
	extraColors: {
		name: string,
		value: HSL
	}[],
	themeColors: {
		name: string,
		enabled: boolean
	}[],
	showThemeColors: boolean,
	showExtraColors: boolean,
	showProgressBars: boolean,
	showSelectionButtons: boolean
	propertySelectSettingRevealed: string
	propertySelectPathRevealed: string | undefined
	stripLucidePrefix: boolean
	iconColorLightProperty: string
	iconColorDarkProperty: string
	iconBgProperty: string
	bannerFadingProperty: string
	enableImageButtons: boolean
	enableProgressBarsForTextProperties: boolean
	showFormattingsForEmptyProperties: boolean
}





export const DEFAULT_SETTINGS: PPPluginSettings = {
    hiddenProperties: [],
	markdownProperties: [],
    propertyPillColors: {},
	propertyLongtextColors: {},
	tagColors: {},
    enableBanner: true,
	enableIcon: true,
    enableCover: true,
    bannerProperty: "banner",
	iconProperty: "icon",
	coverProperties: [{ property: "cover", format: "" }],
	coverShapeProperty: "cover_shape",
	coverPositionProperty: "cover_position",
    bannerHeight: 150,
    bannerHeightMobile: 100,
	bannerHeightPopover: 100,
    bannerMargin: -20,
	bannerMarginMobile: 0,
    bannerFading: true,
	coverDefaultWidth1: 200,
	coverDefaultWidth2: 250,
	coverDefaultWidth3: 300,
	coverMaxHeight: 500,
	coverMaxHeightTopBottom: 400,
	coverMaxHeightMobile: 200,
	coverMaxHeightTopBottomCanvas: 200,
    coverVerticalWidth: 200,
    coverHorizontalWidth: 300,
    coverSquareWidth: 250,
    coverCircleWidth: 250,
	coverMaxWidthPopover: 150,
	coverMaxWidthCanvas: 150,
    progressProperties: {},
	bannersFolder: "",
	coversFolder: "",
	showColorSettings: false,
	showTextColorSettings: false,
	showHiddenSettings: false,
	showHiddenEmptySettings: false,
	showExtraFormattings: false,
	showMdProperties: false,
	iconsFolder: "",
	iconSize: 70,
	iconTopMargin: 70,
	iconTopMarginMobile: 44,
	iconTopMarginWithoutBanner: -10,
	iconLeftMargin: 0,
	iconGap: 10,
	bannerIconGap: 0,
	bannerIconGapMobile: 20,
	iconColor: "",
	iconColorDark: "",
	iconBackground: false,
	bannerPositionProperty: "banner_position",
	addPillPadding: "all",
	//addBaseTagColor: true,
	enableColorButtonInBases: false,
	customDateFormat: "",
    customDateTimeFormat: "",
	enableCustomDateFormat: false,
	enableCustomDateFormatInBases: false,
	enableRelativeDateColors: false,
	settingsTab: "BANNERS",
	propertyFormats: {},
	enableColoredProperties: true,
	nonLatinTagsSupport: false,
	enableColorButton: true,
	propertySearchKey: "Ctrl",
	showTagColorSettings: false,
	iconSizeMobile: 70,
	iconSizePopover: 50,
	hidePropertiesInPropTab: false,
	mathProperties: [],
	enableMath: false,
	dateColors: {
		past: {
			pillColor: "default",
			textColor: "default"
		},
		present: {
			pillColor: "default",
			textColor: "default"
		},
		future: {
			pillColor: "default",
			textColor: "default"
		}
	},
	coverPosition: "left",
	enableBannersInPopover: false,
	enableIconsInPopover: false,
	enableCoversInPopover: false,
	hideAllEmptyProperties: false,
	hiddenWhenEmptyProperties: [],
	iconInTitle: false,
	titleIconSize: 30,
	titleTextIconMatchTitleSize: true,
	imageLinkFormat: "link",
	hideMetadataContainerIfAllPropertiesHiddenEditing: false,
	hideMetadataContainerIfAllPropertiesHiddenReading: false,
	autoHidePropertiesWithBanner: false,
	hideCoverCollapsed: false,
	hidePropTitle: false,
	hideAddPropertyButton: false,
	dontShowColorMigrationMessage: false,
	propertyColors: {},
	propertyColorSettingRevealed: "",
	coverClassesMigrated2: false,
	propertySelectOptions: {},
	enablePropertySearch: true,
	enableSetNNColors: false,
	enableSetPPColorsFromNN: false,
	extraColors: [],
	themeColors: [
		{
			name: "red",
			enabled: true
		},
		{
			name: "orange",
			enabled: true
		},
		{
			name: "yellow",
			enabled: true
		},
		{
			name: "green",
			enabled: true
		},
		{
			name: "cyan",
			enabled: true
		},
		{
			name: "blue",
			enabled: true
		},
		{
			name: "purple",
			enabled: true
		},
		{
			name: "pink",
			enabled: true
		},
		{
			name: "accent",
			enabled: true
		}
	],
	showThemeColors: false,
	showExtraColors: false,
	showProgressBars: false,
	showSelectionButtons: false,
	propertySelectSettingRevealed: "",
	propertySelectPathRevealed: undefined,
	stripLucidePrefix: false,
	iconColorLightProperty: "icon_color_light",
	iconColorDarkProperty: "icon_color_dark",
	iconBgProperty: "icon_bg",
	bannerFadingProperty: "banner_fade",
	enableImageButtons: true,
	enableProgressBarsForTextProperties: false,
	showFormattingsForEmptyProperties: false
}


export class PPSettingTab extends PluginSettingTab {
	plugin: PrettyPropertiesPlugin;

	constructor(app: App, plugin: PrettyPropertiesPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}



	

	getSettingDefinitions() {

		let settingDefinitions = [
			{
				type: "page",
				name: i18n.t("BANNERS"),
				items: getBannerSettingsDefinitions(this)
			},


			
			{
				type: "page",
				name: i18n.t("ICONS"),
				items: getIconSettingsDefinitions(this)
			},
			{
				type: "page",
				name: i18n.t("COVERS"),
				items: getCoverSettingsDefinitions(this)
			},
			{
				type: "page",
				name: i18n.t("COLORED_PROPERTIES"),
				items: getColorSettingsDefinitions(this)
			},
			{
				type: "page",
				name: i18n.t("HIDDEN_PROPERTIES"),
				items: getHiddenSettingsDefinitions(this)
			},
			{
				type: "page",
				name: i18n.t("PROPERTY_FORMATTINGS"),
				items: getFormatSettingsDefinitions(this)
			},

			
			{
				type: "page",
				name: i18n.t("ADDITIONAL_ELEMENTS"),
				items: getAdditionalSettingsDefinitions(this)
			},
			
			{
				type: "page",
				name: i18n.t("OTHER"),
				items: getOtherSettingsDefinitions(this)
			}

			
		]

		
		return settingDefinitions
	}


















	display(): void {
		const {containerEl} = this;
		containerEl.empty();

		let tabNames = [
			"BANNERS", 
			"ICONS", 
			"COVERS", 
			"COLORED_PROPERTIES", 
			"HIDDEN_PROPERTIES", 
			"PROPERTY_FORMATTINGS", 
			"ADDITIONAL_ELEMENTS",
			"OTHER"
		]
		let tabsEl = containerEl.createDiv({cls: "pp-settings-tabs"})
		for (let tabName of tabNames) {
			let button = tabsEl.createEl("button", {cls: "pp-settings-tab"})
			if (this.plugin.settings.settingsTab == tabName) {
				button.classList.add("pp-settings-tab-selected")
			}
			button.append(i18n.t(tabName))
			button.onclick = async () => {
				this.plugin.settings.settingsTab = tabName
				await this.plugin.saveSettings()
				this.display()
			}
		}

		if (this.plugin.settings.settingsTab == "BANNERS") {
			showBannerSettings(this)
		}

		else if (this.plugin.settings.settingsTab == "ICONS") {
			showIconSettings(this)
		}

		else if (this.plugin.settings.settingsTab == "COVERS") {
			showCoverSettings(this)
		}





		else if (this.plugin.settings.settingsTab == "COLORED_PROPERTIES") {
			showColorSettings(this)
		}


		else if (this.plugin.settings.settingsTab == "HIDDEN_PROPERTIES") {
			showHiddenSettingsTab(this)
		}


		else if (this.plugin.settings.settingsTab == "PROPERTY_FORMATTINGS") {
			showFormatSettingsTab(this)
		}




		else if (this.plugin.settings.settingsTab == "ADDITIONAL_ELEMENTS") {
			showAdditionalSettingsTab(this)
		}

		





		else if (this.plugin.settings.settingsTab == "OTHER") {
			showOtherSettings(this)
		}
	}



}




export const settingTabUpdate = (settingTab: PPSettingTab | undefined) => {
	if (requireApiVersion("1.13.0")) {
		settingTab?.update()			
	}
}


export const legacySettingsDisplay = (settingTab: PPSettingTab) => {
	settingTab.display()
}
