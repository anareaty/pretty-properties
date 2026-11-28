import { SuggestModal, TFile, getIcon, getIconIds, App, FrontMatterCache, setTooltip } from "obsidian";
import { i18n } from "src/localization/localization";
import PrettyPropertiesPlugin from "src/main";
import { setNestedProperty } from "src/utils/propertyUtils";


export class SvgSuggestModal extends SuggestModal<string> {
    propName: string
    iconIds: string[]
    plugin: PrettyPropertiesPlugin

    constructor(app: App, plugin: PrettyPropertiesPlugin) {
        super(app)
        this.propName = plugin.settings.iconProperty;
        this.iconIds = getIconIds();
        this.plugin = plugin
        this.setPlaceholder(i18n.t("START_TYPING_TO_SEE_MORE_RESULTS"))
    }

    getSuggestions(query: string): string[] {
        return this.iconIds.filter((val) => {
            return val.toLowerCase().includes(query.toLowerCase());
        });
    }
    renderSuggestion(id: string, el: HTMLElement) {
        let svg = getIcon(id) || "";
        el.append(svg);
        el.classList.add("image-suggestion-item");
        el.classList.add("svg-icon");

        if (this.plugin.settings.stripLucidePrefix) {
            id = id.replace(/^lucide-/, "")
        }

        setTooltip(el, id, {delay: 100})
    }
    onChooseSuggestion(id: string) {
        if (id) {
            if (this.plugin.settings.stripLucidePrefix) {
                id = id.replace(/^lucide-/, "")
            }
            let file = this.app.workspace.getActiveFile();
            if (file instanceof TFile) {
                void this.app.fileManager.processFrontMatter(file, (fm: FrontMatterCache) => {
                    setNestedProperty(fm, this.propName, id);
                });
            }
        }
    }
}