import { Setting, requireApiVersion } from 'obsidian';
import { i18n } from 'src/localization/localization';
import { 
	updateBannerStyles,  
	updateIconStyles
} from 'src/updates/updateStyles';
import { PPSettingTab, legacySettingsDisplay } from 'src/settings/settings';
import { updateAllBanners } from 'src/updates/updateBanners';
import PrettyPropertiesPlugin from 'src/main';







export const getBannerSettingsDefinitions = (tab: PPSettingTab) => {
    let plugin = tab.plugin
    let bannerPlaceholder = 'banner'
    let bannerPositionPlaceholder = 'banner_position'
    let visible = plugin.settings.enableBanner
    let sharedIconBannerDefinitions = getSharedIconBannerDefinitions(visible, plugin)

    return [
        
        {
            name: i18n.t("ENABLE_BANNER"),
            render: (setting: Setting) => {
                setting.addToggle(toggle => toggle
                    .setValue(plugin.settings.enableBanner)
                    .onChange(async (value) => {
                        plugin.settings.enableBanner = value
                        await plugin.saveSettings();
                        if (requireApiVersion("1.13.0")) {
                            tab.update()			
                        }
                        updateAllBanners(plugin);
                        updateBannerStyles(plugin);
                    }));
            }
            
        },
        {
            name: i18n.t("BANNER_PROPERTY"),
            visible: visible,
            render: (setting: Setting) => {
                setting.addText(text => text
                    .setPlaceholder(bannerPlaceholder)
                    .setValue(plugin.settings.bannerProperty)
                    .onChange(async (value) => {
                        plugin.settings.bannerProperty = value;
                        await plugin.saveSettings();
                        updateAllBanners(plugin);
                    }))
            }
        }, {
            name: i18n.t("BANNER_POSITION_PROPERTY"),
            visible: visible,
            render: (setting: Setting) => {
                setting.addText(text => text
                    .setPlaceholder(bannerPositionPlaceholder)
                    .setValue(plugin.settings.bannerPositionProperty)
                    .onChange(async (value) => {
                        plugin.settings.bannerPositionProperty = value;
                        await plugin.saveSettings();
                        updateAllBanners(plugin);
                    }));
            }
        }, {
            name: i18n.t("BANNERS_FOLDER"),
            visible: visible,
            control: {
                type: "folder",
                key: "bannersFolder"
            }
        }, {
            name: i18n.t("BANNER_FADING"),
            visible: visible,
            render: (setting: Setting) => {
                setting.addToggle(toggle => toggle
                    .setValue(plugin.settings.bannerFading)
                    .onChange(async (value) => {
                        plugin.settings.bannerFading = value
                        await plugin.saveSettings();
                        updateBannerStyles(plugin);
                    }));
            }
        }, {
            name: i18n.t("SHOW_BANNERS_IN_PAGE_PREVIEWS"),
            visible: visible,
            control: {
                type: "toggle",
                key: "enableBannersInPopover"
            }
        }, {
            name: i18n.t("BANNER_HEIGHT"),
            visible: visible,
            render: (setting: Setting) => {
                setting.addText(text => {
                    text.inputEl.type = "number"
                    text.setValue(plugin.settings.bannerHeight.toString())
                    .setPlaceholder('150')
                    .onChange(async (value) => {
                        if (!value) value = "0"
                        plugin.settings.bannerHeight = Number(value);
                        await plugin.saveSettings();
                        updateBannerStyles(plugin);
                    })
                });
            }
        }, {
            name: i18n.t("BANNER_HEIGHT_MOBILE"),
            visible: visible,
            render: (setting: Setting) => {
                setting.addText(text => {
                    text.inputEl.type = "number"
                    text.setValue(plugin.settings.bannerHeightMobile.toString())
                    .setPlaceholder('100')
                    .onChange(async (value) => {
                        if (!value) value = "0"
                        plugin.settings.bannerHeightMobile = Number(value);
                        await plugin.saveSettings();
                        updateBannerStyles(plugin);
                    })
                });
            }
        }, {
            name: i18n.t("BANNER_HEIGHT_POPOVER"),
            visible: visible,
            render: (setting: Setting) => {
                setting.addText(text => {
                    text.inputEl.type = "number"
                    text.setValue(plugin.settings.bannerHeightPopover.toString())
                    .setPlaceholder('100')
                    .onChange(async (value) => {
                        if (!value) value = "0"
                        plugin.settings.bannerHeightPopover = Number(value);
                        await plugin.saveSettings();
                        updateBannerStyles(plugin);
                    })
                });
            }
        }, {
            name: i18n.t("GAP_AFTER_BANNER"),
            description: i18n.t("CAN_BE_POSITIVE_OR_NEGATIVE"),
            visible: visible,
            render: (setting: Setting) => {
                setting.addText(text => {
                    text.inputEl.type = "number"
                    text.setValue(plugin.settings.bannerMargin.toString())
                    .setPlaceholder('-20')
                    .onChange(async (value) => {
                        if (!value) value = "0"
                        plugin.settings.bannerMargin = Number(value);
                        await plugin.saveSettings();
                        updateBannerStyles(plugin);
                    })
                });
            }
        }, {
            name: i18n.t("GAP_AFTER_BANNER_MOBILE"),
            description: i18n.t("CAN_BE_POSITIVE_OR_NEGATIVE"),
            visible: visible,
            render: (setting: Setting) => {
                setting.addText(text => {
                    text.inputEl.type = "number"
                    text.setValue(plugin.settings.bannerMarginMobile.toString())
                    .setPlaceholder('-20')
                    .onChange(async (value) => {
                        if (!value) value = "0"
                        plugin.settings.bannerMarginMobile = Number(value);
                        await plugin.saveSettings();
                        updateBannerStyles(plugin);
                    })
                });
            }
        }, sharedIconBannerDefinitions[0], sharedIconBannerDefinitions[1]
    ]
}







export const showBannerSettings = (settingTab: PPSettingTab) => {
    const {containerEl, plugin} = settingTab

    new Setting(containerEl)
        .setName(i18n.t("ENABLE_BANNER"))
        .addToggle(toggle => toggle
            .setValue(plugin.settings.enableBanner)
            .onChange(async (value) => {
                plugin.settings.enableBanner = value
                await plugin.saveSettings();
                legacySettingsDisplay(settingTab);
                updateAllBanners(plugin);
                updateBannerStyles(plugin);
            }));

    let bannerPlaceholder = 'banner'
    let bannerPositionPlaceholder = 'banner_position'

    if (plugin.settings.enableBanner) {
        new Setting(containerEl)
        .setName(i18n.t("BANNER_PROPERTY"))
        .addText(text => text
            .setPlaceholder(bannerPlaceholder)
            .setValue(plugin.settings.bannerProperty)
            .onChange(async (value) => {
                plugin.settings.bannerProperty = value;
                await plugin.saveSettings();
                updateAllBanners(plugin);
            }));

        new Setting(containerEl)
        .setName(i18n.t("BANNER_POSITION_PROPERTY"))
        .addText(text => text
            .setPlaceholder(bannerPositionPlaceholder)
            .setValue(plugin.settings.bannerPositionProperty)
            .onChange(async (value) => {
                plugin.settings.bannerPositionProperty = value;
                await plugin.saveSettings();
                updateAllBanners(plugin);
            }));

        new Setting(containerEl)
        .setName(i18n.t("BANNERS_FOLDER"))
        .addText(text => text
            .setValue(plugin.settings.bannersFolder)
            .onChange(async (value) => {
                plugin.settings.bannersFolder = value;
                await plugin.saveSettings();
            }));

        new Setting(containerEl)
        .setName(i18n.t("BANNER_FADING"))
        .addToggle(toggle => toggle
            .setValue(plugin.settings.bannerFading)
            .onChange(async (value) => {
                plugin.settings.bannerFading = value
                await plugin.saveSettings();
                updateBannerStyles(plugin);
            }));


        new Setting(containerEl)
        .setName(i18n.t("SHOW_BANNERS_IN_PAGE_PREVIEWS"))
        .addToggle(toggle => toggle
            .setValue(plugin.settings.enableBannersInPopover)
            .onChange(async (value) => {
                plugin.settings.enableBannersInPopover = value
                await plugin.saveSettings();
            }));

        new Setting(containerEl)
        .setName(i18n.t("BANNER_HEIGHT"))
        .addText(text => {
            text.inputEl.type = "number"
            text.setValue(plugin.settings.bannerHeight.toString())
            .setPlaceholder('150')
            .onChange(async (value) => {
                if (!value) value = "0"
                plugin.settings.bannerHeight = Number(value);
                await plugin.saveSettings();
                updateBannerStyles(plugin);
            })
        });

        new Setting(containerEl)
        .setName(i18n.t("BANNER_HEIGHT_MOBILE"))
        .addText(text => {
            text.inputEl.type = "number"
            text.setValue(plugin.settings.bannerHeightMobile.toString())
            .setPlaceholder('100')
            .onChange(async (value) => {
                if (!value) value = "0"
                plugin.settings.bannerHeightMobile = Number(value);
                await plugin.saveSettings();
                updateBannerStyles(plugin);
            })
        });


        new Setting(containerEl)
        .setName(i18n.t("BANNER_HEIGHT_POPOVER"))
        .addText(text => {
            text.inputEl.type = "number"
            text.setValue(plugin.settings.bannerHeightPopover.toString())
            .setPlaceholder('100')
            .onChange(async (value) => {
                if (!value) value = "0"
                plugin.settings.bannerHeightPopover = Number(value);
                await plugin.saveSettings();
                updateBannerStyles(plugin);
            })
        });


        new Setting(containerEl)
        .setName(i18n.t("GAP_AFTER_BANNER"))
        .setDesc(i18n.t("CAN_BE_POSITIVE_OR_NEGATIVE"))
        .addText(text => {
            text.inputEl.type = "number"
            text.setValue(plugin.settings.bannerMargin.toString())
            .setPlaceholder('-20')
            .onChange(async (value) => {
                if (!value) value = "0"
                plugin.settings.bannerMargin = Number(value);
                await plugin.saveSettings();
                updateBannerStyles(plugin);
            })
        });


        new Setting(containerEl)
        .setName(i18n.t("GAP_AFTER_BANNER_MOBILE"))
        .setDesc(i18n.t("CAN_BE_POSITIVE_OR_NEGATIVE"))
        .addText(text => {
            text.inputEl.type = "number"
            text.setValue(plugin.settings.bannerMarginMobile.toString())
            .setPlaceholder('-20')
            .onChange(async (value) => {
                if (!value) value = "0"
                plugin.settings.bannerMarginMobile = Number(value);
                await plugin.saveSettings();
                updateBannerStyles(plugin);
            })
        });

        createSharedIconBannerSettings(containerEl, plugin)
    }
}







export const createSharedIconBannerSettings = (containerEl: HTMLElement, plugin: PrettyPropertiesPlugin) => {
    new Setting(containerEl)
        .setName(i18n.t("GAP_AFTER_BANNER_WITH_ICON"))
        .setDesc(i18n.t("CAN_BE_POSITIVE_OR_NEGATIVE"))
        .addText(text => {
            text.inputEl.type = "number"
            text.setValue(plugin.settings.bannerIconGap.toString())
            .setPlaceholder('-20')
            .onChange(async (value) => {
                if (!value) value = "0"
                plugin.settings.bannerIconGap = Number(value);
                await plugin.saveSettings();
                updateIconStyles(plugin);
            })
        });

        new Setting(containerEl)
        .setName(i18n.t("GAP_AFTER_BANNER_WITH_ICON_MOBILE"))
        .setDesc(i18n.t("CAN_BE_POSITIVE_OR_NEGATIVE"))
        .addText(text => {
            text.inputEl.type = "number"
            text.setValue(plugin.settings.bannerIconGapMobile.toString())
            .setPlaceholder('-20')
            .onChange(async (value) => {
                if (!value) value = "0"
                plugin.settings.bannerIconGapMobile = Number(value);
                await plugin.saveSettings();
                updateIconStyles(plugin);
            })
        });
}



export const getSharedIconBannerDefinitions = (visible: boolean, plugin: PrettyPropertiesPlugin) => {
    return [
        {
            name: i18n.t("GAP_AFTER_BANNER_WITH_ICON"),
            description: i18n.t("CAN_BE_POSITIVE_OR_NEGATIVE"),
            visible: visible,
            render: (setting: Setting) => {
                setting.addText(text => {
                    text.inputEl.type = "number"
                    text.setValue(plugin.settings.bannerIconGap.toString())
                    .setPlaceholder('-20')
                    .onChange(async (value) => {
                        if (!value) value = "0"
                        plugin.settings.bannerIconGap = Number(value);
                        await plugin.saveSettings();
                        updateIconStyles(plugin);
                    })
                });
            }
        }, {
            name: i18n.t("GAP_AFTER_BANNER_WITH_ICON_MOBILE"),
            description: i18n.t("CAN_BE_POSITIVE_OR_NEGATIVE"),
            visible: visible,
            render: (setting: Setting) => {
                setting.addText(text => {
                    text.inputEl.type = "number"
                    text.setValue(plugin.settings.bannerIconGapMobile.toString())
                    .setPlaceholder('-20')
                    .onChange(async (value) => {
                        if (!value) value = "0"
                        plugin.settings.bannerIconGapMobile = Number(value);
                        await plugin.saveSettings();
                        updateIconStyles(plugin);
                    })
                });
            }
        }
    ]
}

