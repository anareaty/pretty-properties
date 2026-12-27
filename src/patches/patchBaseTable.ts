import PrettyPropertiesPlugin from "src/main";
import { around, dedupe } from "monkey-around";
import { processTagsInPreviewElement } from "src/extensions/tagPostProcessor";
import { BasesView, BasesViewRegistration, TFile } from "obsidian";
import { AliasesPropertyWidgetComponent, BasesPluginInstance, DatePropertyWidgetComponentBase, MultitextPropertyWidgetComponent, PropertyWidgetComponentBase, TagsPropertyWidgetComponent, TextPropertyWidgetComponent } from "@obsidian-typings/obsidian-public-latest";
import { updateWidgets } from "./patchWidgets";



interface Bases extends BasesPluginInstance {
    registrations: { table: BasesViewRegistration }
}

type TableCell = {
    prop: string,
    el: HTMLElement,
    renderer: {
        propertyEditor: PropertyWidgetComponentBase,
        inferredType: { type: string },
        entry: { file: { path: string } },
        el: HTMLElement,
        val: string
    }
}

export interface TableBasesView extends BasesView {
    updateVirtualDisplay: () => void
    rows: {
        cells: TableCell[],
        entry: {
            file: TFile
        }
    }[],
    pp_patched: boolean
}



export const patchBaseTable = (plugin: PrettyPropertiesPlugin) => {
    let bases = plugin.app.internalPlugins.getEnabledPluginById("bases") as Bases

    if (bases) {
        plugin.patches.uninstallPPBaseTablePatch = around(bases.registrations.table, {
            factory(oldFactory) {
                return dedupe("pp-patch-base-table-around-key", oldFactory, (...args) => {
                    let view = oldFactory && oldFactory.apply(this, args) as TableBasesView

                    if (!view.pp_patched) {
                        view.pp_patched = true
                        let old_view_updateVirtualDisplay = view.updateVirtualDisplay

                        view.updateVirtualDisplay = (...args2) => {
                            let update = old_view_updateVirtualDisplay.call(view)
                            for (let row of view.rows) {
                                for (let cell of row.cells) {
                                    cell.el.setAttribute("data-source-path", row.entry.file.path)
                                    if (plugin.settings.enableColoredProperties) {
                                        processBaseTableCellTags(cell, plugin)
                                    }
                                }
                            }
                            return update
                        }
                    }

                    return view
                })
            }
        })
    }
}



export const processBaseTableCellTags = (cell: TableCell, plugin: PrettyPropertiesPlugin) => {
    if (cell.prop == "file.tags" || cell.prop.startsWith("formula.")) {
        processTagsInPreviewElement(cell.el, plugin)
    }
}





export const updateBaseTableProperties = (view: TableBasesView, plugin: PrettyPropertiesPlugin) => {
    for (let row of view.rows) {
        for (let cell of row.cells) {

            let propertyEditor = cell.renderer.propertyEditor

            if (propertyEditor) {
                let type = cell.renderer.inferredType.type
                let value: string | string[] | number | boolean | null | undefined
                let ctx = {
                    key: cell.prop.replace("note.", ""),
                    sourcePath: cell.renderer.entry.file.path
                }
                if (propertyEditor.type == "multitext" || propertyEditor.type == "tags" || propertyEditor.type == "aliases") {
                    let rendered = propertyEditor as MultitextPropertyWidgetComponent | AliasesPropertyWidgetComponent | TagsPropertyWidgetComponent
                    value = rendered.multiselect?.values
                } else if (propertyEditor.type == "text" || propertyEditor.type == "date" || propertyEditor.type == "datetime") {
                    let rendered = propertyEditor as TextPropertyWidgetComponent | DatePropertyWidgetComponentBase
                    value = rendered.value
                } else if (propertyEditor.type == "number" || propertyEditor.type == "checkbox") {
                    value = cell.renderer.val
                }

                updateWidgets(type, propertyEditor, [cell.renderer.el, value, ctx], plugin)


            } else {
                processBaseTableCellTags(cell, plugin)
            }
        }
    }
}
