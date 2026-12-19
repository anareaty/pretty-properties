import { Setting, Menu } from 'obsidian';
import { i18n } from 'src/localization/localization';
import { PPSettingTab, PillColorSettings, legacySettingsDisplay } from 'src/settings/settings';
import { setPillStyles } from 'src/updates/updatePills';
import { propertyColorSaveCallback, setColorMenuItems } from 'src/menus/selectColorMenus';
import { updateAllProperties } from 'src/updates/updateElements';
import { AddPropertyModal, AddTextModal } from 'src/modals/settingItemModals';






export const showColoredListSettings = (settingTab: PPSettingTab) => {
    const {containerEl, plugin} = settingTab

    let colorSettingsWrapper = containerEl.createDiv()
    colorSettingsWrapper.classList.add("pp-settings-list-container")
    let colorSettingsEl = colorSettingsWrapper.createDiv()

    const addColorSetting = (propName: string, propVal: string, propContainer: HTMLElement) => {
        
        let propertyColorSetting = new Setting(propContainer)

        let pillEl = propertyColorSetting.nameEl.createDiv({
            cls: "multi-select-pill setting-multi-select-pill"
        })   
        setPillStyles(pillEl, propName, propVal, plugin)

        pillEl.createDiv({text: propVal, cls: "multi-select-pill-content"})





        let pillColorSettings = plugin.settings.propertyColors[propName]?.[propVal]
        let saveCallback = (pillColorSettings: PillColorSettings) => {
            void propertyColorSaveCallback(propName, propVal, pillColorSettings, plugin)
        }



        propertyColorSetting
        .addButton((btn) => {
            btn.setIcon("paintbrush").setClass("clickable-icon").setClass("extra-setting-button").onClick((e) => {
                let menu = new Menu();
                setColorMenuItems(menu, "pillColor", pillColorSettings, saveCallback, plugin);
                menu.showAtMouseEvent(e);
            });
        })
        .addButton((btn) => {
            btn.setIcon("type").setClass("clickable-icon").setClass("extra-setting-button").onClick((e) => {
                let menu = new Menu();
                setColorMenuItems(menu, "textColor", pillColorSettings, saveCallback, plugin);
                menu.showAtMouseEvent(e);
            });
        })
        .addExtraButton(btn => btn
            .setIcon("x")
            .onClick(async () => {
                delete plugin.settings.propertyColors[propName]![propVal]
                await plugin.saveSettings()
                propertyColorSetting.settingEl.remove()
                updateAllProperties(plugin)
            })
        )
    }
    
    for (let propName in plugin.settings.propertyColors) {

        let propContainer = colorSettingsEl.createDiv()
        propContainer.classList.add("pp-settings-list-inner-container")

        new Setting(propContainer)
        .setName(propName)
        .addExtraButton(button => {
            button
            .setIcon("plus")
            .onClick(async () => {
                new AddTextModal(plugin, i18n.t("ADD_PROPERTY_VALUE"), async (newValue) => {
                    if (newValue && !plugin.settings.propertyColors[propName]![newValue]) {
                        plugin.settings.propertyColors[propName]![newValue] = {}
                        await plugin.saveSettings()
                        addColorSetting(propName, newValue, propContainer)
                    }
                }).open()
            })
        })
        .addExtraButton(button =>
            {
                let icon = "chevron-right"
                if (plugin.settings.propertyColorSettingRevealed == propName) {
                    icon = "chevron-down"
                }
                button.setIcon(icon)
                .onClick(async () => {

                    if (plugin.settings.propertyColorSettingRevealed == propName) {
                        plugin.settings.propertyColorSettingRevealed = ""
                    } else {
                        plugin.settings.propertyColorSettingRevealed = propName
                    }
                    await plugin.saveSettings()
                    legacySettingsDisplay(settingTab)
                })
            }
        )
        .addExtraButton(btn => btn
            .setIcon("x")
            .onClick(async () => {
                delete plugin.settings.propertyColors[propName]
                await plugin.saveSettings()
                updateAllProperties(plugin)
                legacySettingsDisplay(settingTab)
            })
        )


        if (plugin.settings.propertyColorSettingRevealed == propName) {
            for (let propVal in plugin.settings.propertyColors[propName]) {
                addColorSetting(propName, propVal, propContainer)
            }
        }

        
        
    }



    new Setting(colorSettingsWrapper)
        .setName(i18n.t("ADD_COLORED_PROPERTY"))

        .addExtraButton(btn => btn
            .setIcon("plus")
            .onClick(async () => {

                new AddPropertyModal(["text", "multitext", "tags", "aliases"], plugin, async (newProperty) => {
                    if (newProperty && !plugin.settings.propertyColors[newProperty]) {
                        plugin.settings.propertyColors[newProperty] = {}
                        await plugin.saveSettings()
                        legacySettingsDisplay(settingTab)
                    }
                }).open()
            })
        )
}