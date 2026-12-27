# Visibility and links in Foundry VTT 14

These screenshots show one test world in Foundry 14.371 with D&D 5e 6.1.2. The GM configures a journal folder while a second browser shows the player's journal. The player retains **Observer** access throughout.

## The GM sidebar

The panel previews the marker before you save. The right-hand journal directory shows the result after saving. **Captain Vela** can be reached through an authorized link, while **The Secret Ledger** is blocked.

[![The GM panel and the actual journal directory on the right](images/v14/gm-preview.png)](videos/v14/sidebar-markers.webm)

[See the sidebar up close](images/v14/gm-sidebar.png) · [Watch the tutorials](tutorials.md)

## 1. Set the world defaults

Open **Configure Settings → Hidden Entity Links → Edit visibility**. Choose **Auto** to block links to hidden destinations.

![World defaults and player rules](images/v14/module-defaults.png)

Under **Module**, turn on **Replace blocked links** to see **Text only** and **Mask**. Here the player is an Observer and the minimum is Owner. The link becomes plain text when the GM saves. The player retains Observer access.

![Draft link settings and the player's native access](images/v14/link-options.png)

[See the Italian panel with Solo testo selected](images/v14/link-options_it.png).

## 2. Enable journals

Select **Journals**, enable its rules and save. The directory and link settings inherit independently. The Module screen now shows **On** beside Journals.

![Document type and ownership filter](images/v14/journal-defaults.png)

## 3. Include subfolders

The GM hides entries under **Greyhaven**. The journal inside **Smugglers** inherits this rule. The summary shows that links are blocked while the player's Foundry level stays **Observer**.

![Inherited folder rule](images/v14/folder-rule.png)

[See the Italian editor with Segreto selected](images/v14/folder-secret_it.png).

## 4. Check the player view

The GM makes **Harbour Map** visible. The map link works, while links to **The Secret Ledger** and its page keep their original appearance but cannot be opened. This is the player's actual journal window.

![Player journal with one active link and two blocked links](images/v14/player-journal.png)

## 5. Allow a direct link

Changing just the ledger's link choice to **Active** lets the player open it while the directory row remains hidden. **Inherit** restores the folder policy.

![Document exception for the direct link](images/v14/document-exception.png)

## Scene navigation filters

**Scenes → Type defaults** contains both navigation filters. Select who should lose the navigation entry and who should see the alternative name.

![Scene visibility and navigation names](images/v14/scene-filters.png)

[See the Italian scene settings](images/v14/scene-filters_it.png).

See [configuration](configuration.md) for rule precedence, native access and other entry points.
