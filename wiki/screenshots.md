# Visibility and links in Foundry VTT 14

These screenshots show one test world in Foundry 14.371 with D&D 5e 6.1.2. The GM configures a journal folder while a second browser shows the player's journal. The player retains **Observer** access throughout.

## The GM sidebar

The panel previews the marker before you save. The right-hand journal directory shows the result after saving. **Captain Vela** can be reached through an authorized link, while **The Secret Ledger** is masked.

[![The GM panel and the actual journal directory on the right](images/v14/gm-preview.png)](videos/v14/sidebar-markers.webm)

[See the sidebar up close](images/v14/gm-sidebar.png) · [Watch the tutorials](tutorials.md)

## 1. Set the world defaults

Open **Configure Settings → Hidden Entity Links → Edit visibility**. Choose **Auto** to mask links to hidden destinations.

![World defaults and player preview](images/v14/module-defaults.png)

## 2. Enable journals

Select **Journals**, enable its rules and save. The two settings inherit independently.

![Document type and ownership filter](images/v14/journal-defaults.png)

## 3. Include subfolders

The GM hides entries under **Greyhaven**. The journal inside **Smugglers** inherits this rule. The preview shows a neutral label while the player's Foundry level stays **Observer**.

![Inherited folder rule](images/v14/folder-rule.png)

## 4. Check the player view

The GM makes **Harbour Map** visible. The map link works, while links to **The Secret Ledger** and its page become inert labels. This is the player's actual journal window.

![Player journal with one active link and two masked labels](images/v14/player-journal.png)

## 5. Allow a direct link

Changing just the ledger's link choice to **Active** lets the player open it while the directory row remains hidden. **Inherit** restores the folder policy.

![Document exception for the direct link](images/v14/document-exception.png)

See [configuration](configuration.md) for rule precedence, native access and other entry points.
