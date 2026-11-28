import { SuggestModal, TFile, App, MarkdownRenderer, Editor, FrontMatterCache, Component, setTooltip } from "obsidian";
import { i18n } from "src/localization/localization";
import PrettyPropertiesPlugin from "src/main";
import { setNestedProperty } from "src/utils/propertyUtils";


export class LocalImageSuggestModal extends SuggestModal<string> {
    plugin: PrettyPropertiesPlugin
    values: string[] 
    names: string[]
    shape: string
    propName: string
    editor?: Editor
    renderComponent: Component
    constructor(
        app: App, 
        plugin: PrettyPropertiesPlugin, 
        propName: string, 
        shape: string, 
        values: string[], 
        names: string[],
        editor?: Editor) {
      super(app);
      this.plugin = plugin;
      this.values = values
      this.names = names 
      this.shape = shape
      this.propName = propName
      this.editor = editor
      this.renderComponent = new Component()
      this.setPlaceholder(i18n.t("START_TYPING_TO_SEE_MORE_RESULTS"))
    }

    getSuggestions(query:string): string[] {
        return this.values.filter((val) => {
            return val.toLowerCase().includes(query.toLowerCase())
        });
    }
    renderSuggestion(val: string, el: Element) {
        let path = val
        let nameParts = val.split("/")
        let name = nameParts[nameParts.length - 1]?.replace(/(.*)(.[^.]+)$/, "$1") || ""
        name = this.names[this.values.indexOf(val)] || ""
        let file = this.app.vault.getAbstractFileByPath(path)
        if (file instanceof TFile) {
            let link = this.app.fileManager.generateMarkdownLink(file, "")
            if (!link.startsWith("!")) link = "!" + link
            let image = createDiv()
            void MarkdownRenderer.render(this.app, link, image, "", this.renderComponent)
            el.classList.add("image-suggestion-item")
            el.classList.add(this.shape)

            if (this.shape == "banner") {
                image.append(name)
            } else {
                setTooltip(image, name, {delay: 100})
            }

            el.append(image)
            
        } else {
            el.append(name)
        }
        
    }
    onChooseSuggestion(imagePath: string) {
        if (imagePath) {
            let imageFile = this.app.vault.getAbstractFileByPath(imagePath)
            let file = this.app.workspace.getActiveFile()

            if (imageFile instanceof TFile && file instanceof TFile) {
                let imageLink = imagePath

                if (this.editor) {
                    imageLink = this.app.fileManager.generateMarkdownLink(imageFile, "").replace(/^!/, "")
                    imageLink = "!" + imageLink
                    this.editor.replaceSelection(imageLink)
                    
                } else {
                    if (this.plugin.settings.imageLinkFormat != "raw") {
                        imageLink = this.app.fileManager.generateMarkdownLink(imageFile, "").replace(/^!/, "")
                        if (this.plugin.settings.imageLinkFormat == "embed") {
                            imageLink = "!" + imageLink
                        }
                    }
                    if (imageLink.startsWith("[]")) {
                        imageLink = imageLink.replace("[]", "[" + imageFile.basename + "]")
                    }

                    void this.app.fileManager.processFrontMatter(file, (fm: FrontMatterCache) => {
                        setNestedProperty(fm, this.propName, imageLink);
                    })
                } 
            }
        }
    } 
}