import { TFile, CachedMetadata, MarkdownView, BasesView, HoverPopover, requireApiVersion, setIcon, Platform, View } from "obsidian";
import PrettyPropertiesPlugin from "src/main";
import { renderCover, updateCoverForView } from "./updateCovers";
import { renderIcon } from "./updateIcons";
import { renderBanner } from "./updateBanners";
import { getNestedProperty } from "../utils/propertyUtils";
import { processTagsInPreviewElement } from "src/extensions/tagPostProcessor";
import { CardsBasesView, processBaseCardProperties } from "src/patches/patchBaseCards";
import { ListBasesView, processBaseListProperties } from "src/patches/patchBaseList";
import { TableBasesView, updateBaseTableProperties } from "src/patches/patchBaseTable";
import { 
    BasesView as BasesLeafView, 
    CanvasView,   
    EmbeddedEditorView,  
    EmbedMarkdownComponent,  
    MetadataEditor, 
    WidgetEditorView
} from "@obsidian-typings/obsidian-public-latest";
import { updateTags } from "src/extensions/tagFixExtension";
import { KanbanBasesView, processBaseKanbanProperties } from "src/patches/patchBaseKanban";
import { selectCoverImage } from "src/utils/imageUtils";
import { IconSuggestModal } from "src/modals/iconSuggestModal";
import { BannerSuggestModal } from "src/modals/bannerSuggestModal";
import { i18n } from "src/localization/localization";
import { TagViewExtended, updateTagPaneTagDoms } from "src/patches/patchTagView";


interface Popover extends HoverPopover {
    embed: EmbeddedEditorView
}





const updateMetadataEditorForView = (view: View | WidgetEditorView, plugin:PrettyPropertiesPlugin) => {
    if ("metadataEditor" in view) {
        (view.metadataEditor as MetadataEditor)?.rendered?.forEach(p => {
            p.renderProperty(p.entry, !0)
        })
    }
}



const updateAllPropertiesForFileView = (view: MarkdownView | WidgetEditorView, plugin:PrettyPropertiesPlugin) => {
    updateMetadataEditorForView(view, plugin)
    processTagsInPreviewElement(view.containerEl, plugin)
    updateEmbeddedBaseViews(view, plugin)

    if (view.editor) {
        const editorView = view.editor.cm
        //@ts-expect-error
        editorView?.dispatch({
            effects: [updateTags.of(null)]
        })
    }
}




const updatePropertiesInBaseView = (baseView: BasesView, plugin: PrettyPropertiesPlugin) => {
    if (requireApiVersion("1.10.0")) {
        let baseViewType = baseView.type

        if (baseViewType == "table") {
            let tableBaseView = baseView as unknown as TableBasesView
            updateBaseTableProperties(tableBaseView, plugin)
        }

        else if (baseViewType == "cards") {
            let cardsBaseView = baseView as unknown as CardsBasesView
            processBaseCardProperties(cardsBaseView, plugin)
        }

        else if (baseViewType == "kanban") {
            let kanbanBaseView = baseView as unknown as KanbanBasesView
            processBaseKanbanProperties(kanbanBaseView, plugin)
        }

        else if (baseViewType == "list") {
            let listBaseView = baseView as unknown as ListBasesView
            processBaseListProperties(listBaseView, plugin)
        }
    }
}






const updateEmbeddedBaseViews = (view: MarkdownView | WidgetEditorView, plugin:PrettyPropertiesPlugin) => {
    let modes = [view.previewMode, view.editMode]
    for (let mode of modes) {
        if (!mode) continue
        if ("_children" in mode) {
            let viewChildren = mode._children as unknown[]
            for (let child of viewChildren) {
                if (child && typeof child == "object" && "containerEl" in child && child.containerEl instanceof HTMLElement) {
                    if (child.containerEl.classList.contains("bases-embed")) {

                        if ("_children" in child) {
                            let viewGrandChildren = child._children as unknown[]
                            let viewGrandChild = viewGrandChildren[0]

                            if (viewGrandChild && typeof viewGrandChild == "object" && "view" in viewGrandChild) {
                                let baseView = viewGrandChild.view as unknown
                                if (baseView instanceof BasesView) {
                                    updatePropertiesInBaseView(baseView, plugin)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}



// Updates properties in all active views. 

export const updateAllProperties = (plugin:PrettyPropertiesPlugin) => {

    let mdLeaves = plugin.app.workspace.getLeavesOfType("markdown");
    for (let leaf of mdLeaves) {
        let view = leaf.view
        if (view instanceof MarkdownView) {
            updateAllPropertiesForFileView(view, plugin)
        }
    }

    let canvasLeaves = plugin.app.workspace.getLeavesOfType("canvas");
    for (let leaf of canvasLeaves) {
        let view = leaf.view as CanvasView
        view.canvas?.nodes?.forEach(node => {
            let nodeView = node.child
            if (nodeView) {
                updateAllPropertiesForFileView(nodeView, plugin)
            }
        })
    }

    let fpLeaves = plugin.app.workspace.getLeavesOfType("file-properties");
    for (let leaf of fpLeaves) {
        let view = leaf.view
        updateMetadataEditorForView(view, plugin)
    }

    let tagLeaves = plugin.app.workspace.getLeavesOfType("tag");
    for (let leaf of tagLeaves) {
        let view = leaf.view as TagViewExtended
        updateTagPaneTagDoms(view, plugin)
    }


    let baseLeaves = plugin.app.workspace.getLeavesOfType("bases");
    for (let leaf of baseLeaves) {
        let view = leaf.view as BasesLeafView
        let baseView = view.controller?.view

        if (baseView instanceof BasesView) {
            updatePropertiesInBaseView(baseView, plugin)
        }
    }
}




export const updateAllImages = (plugin:PrettyPropertiesPlugin) => {
    let mdLeaves = plugin.app.workspace.getLeavesOfType("markdown");
        for (let leaf of mdLeaves) {
        let view = leaf.view
        if (view instanceof MarkdownView) {
            updateImagesForView(view, plugin);
        } 
    }

    let canvasLeaves = plugin.app.workspace.getLeavesOfType("canvas");
    for (let leaf of canvasLeaves) {
        let view = leaf.view as CanvasView
        view.canvas?.nodes?.forEach(node => {
            let nodeView = node.child
            if (nodeView) {
                updateCoverForView(nodeView, plugin);
            }
        })
    }
}





















export const updateImagesInPopover = (popover: HoverPopover, plugin: PrettyPropertiesPlugin) => {
    let embed = (popover as Popover).embed
    
    if (embed) {
        let file = embed.file

        let contentEl = popover.hoverEl
        if (file instanceof TFile) {
            let cache = plugin.app.metadataCache.getFileCache(file);
            let sourcePath = file.path || "";
            if (cache) {
                updateImagesWithCacheForView(cache, popover, contentEl, sourcePath, "popover", plugin)
            }
            
        }
    }
}



export const updateImagesForView = (view: MarkdownView, plugin: PrettyPropertiesPlugin) => {
    let file = view.file;

    if (file) {
        let cache = plugin.app.metadataCache.getFileCache(file);
        let sourcePath = file.path || "";
        let contentEl = view.contentEl;
        if (cache) {
            updateImagesWithCacheForView(cache, view, contentEl, sourcePath, "normal", plugin)
        }
        
    }
};



export const updateImagesOnCacheChanged = (file: TFile, cache: CachedMetadata, plugin: PrettyPropertiesPlugin) => {

    
    
    let sourcePath = file.path || ""

    let mdLeaves = plugin.app.workspace.getLeavesOfType("markdown");
    for (let leaf of mdLeaves) {
        let view = leaf.view;
        if (view instanceof MarkdownView && view.file?.path == sourcePath) {
            let contentEl = view.contentEl;
            updateImagesWithCacheForView(cache, view, contentEl, sourcePath, "normal", plugin)
        }
    }

    let canvasLeaves = plugin.app.workspace.getLeavesOfType("canvas");
    for (let leaf of canvasLeaves) {
        let view = leaf.view as CanvasView

        view.canvas?.nodes?.forEach(node => {
            let nodeView = node.child

            if (nodeView && nodeView.file?.path == sourcePath) {
                updateCoverForView(nodeView, plugin);
            }
        })
    }
}






export const updateAllImageButtons = (plugin: PrettyPropertiesPlugin) => {
    let mdLeaves = plugin.app.workspace.getLeavesOfType("markdown");
    for (let leaf of mdLeaves) {
        let view = leaf.view

        if (view instanceof MarkdownView) {
            let file = view.file;

            if (file) {
                let cache = plugin.app.metadataCache.getFileCache(file);
                //let sourcePath = file.path || "";
                let contentEl = view.contentEl;
                if (cache) {
                    let frontmatter = cache?.frontmatter

                    let bannerPropVal
                    let iconPropVal
                    let hasCover = false

                    if (frontmatter) {
                        for (let extraCover of plugin.settings.coverProperties) {
                            if (getNestedProperty(frontmatter, extraCover.property)) {
                                hasCover = true
                                break
                            }
                        }

                        bannerPropVal = getNestedProperty(frontmatter, plugin.settings.bannerProperty)
                        iconPropVal = getNestedProperty(frontmatter, plugin.settings.iconProperty)
                    }
                    renderImageButtons(bannerPropVal, iconPropVal, hasCover, contentEl, plugin)
                }
                
            }
            
        }
    }
}



export const updateImagesWithCacheForView = (cache: CachedMetadata, view: MarkdownView | HoverPopover, contentEl: HTMLElement, sourcePath: string, type: string, plugin: PrettyPropertiesPlugin) => {
    let frontmatter = cache?.frontmatter;
    let enableBanner = plugin.settings.enableBanner
    let enableCover = plugin.settings.enableCover
    let enableIcon = plugin.settings.enableIcon

    if (type == "popover") {
        enableBanner = plugin.settings.enableBanner && plugin.settings.enableBannersInPopover
        enableCover = plugin.settings.enableCover && plugin.settings.enableCoversInPopover
        enableIcon = plugin.settings.enableIcon && plugin.settings.enableIconsInPopover
    }

    let bannerPropVal
    let iconPropVal
    let hasCover = false

    if (frontmatter) {
        for (let extraCover of plugin.settings.coverProperties) {
            if (getNestedProperty(frontmatter, extraCover.property)) {
                hasCover = true
                break
            }
        }

        bannerPropVal = getNestedProperty(frontmatter, plugin.settings.bannerProperty)
        iconPropVal = getNestedProperty(frontmatter, plugin.settings.iconProperty)
    }

    if (view instanceof MarkdownView && Platform.isDesktop) {
        renderImageButtons(bannerPropVal, iconPropVal, hasCover, contentEl, plugin)
    }
    
    
    if (frontmatter && getNestedProperty(frontmatter, plugin.settings.bannerProperty)  && enableBanner) {
        void renderBanner(contentEl, frontmatter, sourcePath, view, plugin);
    } else {
        let oldBannerDivSource = contentEl?.querySelector(".cm-scroller .pp-banner");
        let oldBannerDivPreview = contentEl?.querySelector(".markdown-reading-view > .markdown-preview-view .pp-banner");
        oldBannerDivSource?.remove();
        oldBannerDivPreview?.remove();
        contentEl.classList.remove("has-banner")
    }

    

    if (frontmatter && hasCover && enableCover) {
        void renderCover(view, contentEl, frontmatter, sourcePath, plugin);
    } else {
        let oldCoverDiv = contentEl?.querySelector(".pp-cover");
        oldCoverDiv?.remove();
        const mdContainer = contentEl.querySelector(".metadata-container");
        mdContainer?.classList.remove("has-cover")
    }
    if (frontmatter && getNestedProperty(frontmatter, plugin.settings.iconProperty)  && enableIcon) {
        void renderIcon(contentEl, frontmatter, sourcePath, view, plugin);
        
    } else {
        let oldIconDivSource = contentEl?.querySelector(".cm-scroller .icon-wrapper");
        let oldIconDivPreview = contentEl?.querySelector(".markdown-reading-view > .markdown-preview-view .icon-wrapper");
        oldIconDivSource?.remove();
        oldIconDivPreview?.remove();
        contentEl.classList.remove("has-icon")
        let titleIconWrappers = contentEl?.querySelectorAll(".title-icon-wrapper")
        for (let titleIconWrapper of titleIconWrappers) {
            titleIconWrapper.remove()
        }
    }
}









const updateSourcePathsForView = (path: string, metadataEditor: MetadataEditor) => {
    for (let r of metadataEditor.rendered) {
        let propEl = r.containerEl
        propEl.setAttribute("data-source-path", path)
    }
}


export const updateSourcePaths = (file: TFile, plugin: PrettyPropertiesPlugin) => {
    
    let leaves = plugin.app.workspace.getLeavesOfType("markdown");
    for (let leaf of leaves) {
        let view = leaf.view
        if (view instanceof MarkdownView) {
            let viewPath = view?.file?.path
            if (viewPath == file.path) {
                updateSourcePathsForView(viewPath, view.metadataEditor)
            }
        }
    }


    let canvasLeaves = plugin.app.workspace.getLeavesOfType("canvas");
    for (let leaf of canvasLeaves) {
        let view = leaf.view as CanvasView

        view.canvas?.nodes?.forEach(node => {
            let nodeView = node.child as EmbedMarkdownComponent

            if (nodeView) {
                if ("metadataEditor" in nodeView && "file" in nodeView) {
                    let metadataEditor = nodeView.metadataEditor as MetadataEditor
                    let viewFile = nodeView?.file
                    if (viewFile instanceof TFile && viewFile.path == file.path) {
                        updateSourcePathsForView(viewFile.path, metadataEditor)
                    }
                }
            }
        })
    }

    let propLeaves = plugin.app.workspace.getLeavesOfType("file-properties");
    for (let leaf of propLeaves) {
        let view = leaf.view
        if ("metadataEditor" in view && "file" in view) {
            let metadataEditor = view.metadataEditor as MetadataEditor
            let viewFile = view?.file
            if (viewFile instanceof TFile && viewFile.path == file.path) {
                updateSourcePathsForView(viewFile.path, metadataEditor)
            }
        }
    }
}










export const removeAllExtraElements = (plugin: PrettyPropertiesPlugin) => {

    let mdLeaves = plugin.app.workspace.getLeavesOfType("markdown");
    for (let leaf of mdLeaves) {
        let view = leaf.view;
        if (view instanceof MarkdownView) {
            removeExtraElementsForView(view)
        }
    }
}







export const removeExtraElementsForView = (view: MarkdownView ) => {

    let containerEl = view.containerEl

    let buttonsRow = containerEl.querySelector(".pp-image-buttons-row")
    buttonsRow?.remove()

    let oldBannerDivSource = containerEl?.querySelector(".cm-scroller .pp-banner");
    let oldBannerDivPreview = containerEl?.querySelector(".markdown-reading-view > .markdown-preview-view .pp-banner");
    oldBannerDivSource?.remove();
    oldBannerDivPreview?.remove();
    containerEl.classList.remove("has-banner")

    let oldIconDivSource = containerEl?.querySelector(".cm-scroller .icon-wrapper");
    let oldIconDivPreview = containerEl?.querySelector(".markdown-reading-view > .markdown-preview-view .icon-wrapper");
    oldIconDivSource?.remove();
    oldIconDivPreview?.remove();
    containerEl.classList.remove("has-icon")
    let titleIconWrappers = containerEl?.querySelectorAll(".title-icon-wrapper")
    for (let titleIconWrapper of titleIconWrappers) {
        titleIconWrapper.remove()
    } 

    let oldCoverDiv = containerEl?.querySelector(".pp-cover");
    oldCoverDiv?.remove();
    const mdContainer = containerEl.querySelector(".metadata-container");
    mdContainer?.classList.remove("has-cover")
    

    let progressWrappers = containerEl.querySelectorAll(".metadata-progress-wrapper")

    for (let progressWrapper of progressWrappers) {
        progressWrapper.remove()
    }

    let overlays = containerEl.querySelectorAll(".pp-formatted-value-overlay")

    for (let overlay of overlays) {
        let property = overlay.closest(".has-property-formatting")
        overlay.remove()
        if (property) {
            property.classList.remove("has-property-formatting")
        }
    }


    
    let metadataEditor = view.metadataEditor

    metadataEditor.rendered.forEach(p => {
        p.renderProperty(p.entry, !0)
        
    })
    
};














const renderImageButtons = (bannerPropVal: unknown, iconPropVal:unknown, hasCover:boolean, contentEl:HTMLElement, plugin: PrettyPropertiesPlugin) => {

    let existingButtonsRow = contentEl.querySelector(".pp-image-buttons-row")
    existingButtonsRow?.remove()
  
    if (plugin.settings.enableImageButtons) {
      let buttonsRow = createEl("div", {cls: "pp-image-buttons-row"})
  
      if (!bannerPropVal && plugin.settings.enableBanner && plugin.settings.bannerProperty) {
        let addBannerButton = buttonsRow.createEl("button")
        setIcon(addBannerButton, "plus-square")
        addBannerButton.append(i18n.t("BANNER"))


        addBannerButton.onclick = () => {
          new BannerSuggestModal(plugin.app, plugin).open()
        }
      }

  
      if (!hasCover && plugin.settings.enableCover && (plugin.settings.coverProperties[0]?.property)) {
        let addCoverButton = buttonsRow.createEl("button")

        setIcon(addCoverButton, "image-plus")
        addCoverButton.append(i18n.t("COVER"))

        addCoverButton.onclick = () => {
          selectCoverImage(plugin)
        }
      }
  
      if (!iconPropVal && plugin.settings.enableIcon && plugin.settings.iconProperty) {
        let addIconButton = buttonsRow.createEl("button")

        setIcon(addIconButton, "smile-plus")
        addIconButton.append(i18n.t("ICON"))

  
        addIconButton.onclick = () => {
          new IconSuggestModal(plugin.app, plugin).open()
        }
      }
  
      contentEl.prepend(buttonsRow)
    }
  
    
  
  }




