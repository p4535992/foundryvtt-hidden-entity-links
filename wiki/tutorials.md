# Foundry VTT 14 video tutorials

These tutorials show the GM and player views in Foundry 14.371 with D&D 5e 6.1.2. The GIFs below use English captions. Select a GIF to open the full-size WebM with playback controls.

The five original recordings with Italian and English captions are available in the last column. Their filenames end in `_it`. These earlier videos show title replacement. Enable **Replace blocked links** in [Edit visibility → Module](configuration.md#links-and-player-access) to use that behavior.

| Tutorial                    | English                                                                           | Italiano + English                                                                      |
| --------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| World defaults              | [WebM](videos/v14/world-defaults.webm) · [GIF](images/v14/world-defaults.gif)     | [WebM](videos/v14/world-defaults_it.webm) · [GIF](images/v14/world-defaults_it.gif)     |
| Secret and Link only        | [WebM](videos/v14/sidebar-markers.webm) · [GIF](images/v14/sidebar-markers.gif)   | [WebM](videos/v14/sidebar-markers_it.webm) · [GIF](images/v14/sidebar-markers_it.gif)   |
| Folder rules and exceptions | [WebM](videos/v14/folder-rules.webm) · [GIF](images/v14/folder-rules.gif)         | [WebM](videos/v14/folder-rules_it.webm) · [GIF](images/v14/folder-rules_it.gif)         |
| Player view                 | [WebM](videos/v14/player-links.webm) · [GIF](images/v14/player-links.gif)         | [WebM](videos/v14/player-links_it.webm) · [GIF](images/v14/player-links_it.gif)         |
| Scene navigation            | [WebM](videos/v14/scene-navigation.webm) · [GIF](images/v14/scene-navigation.gif) | [WebM](videos/v14/scene-navigation_it.webm) · [GIF](images/v14/scene-navigation_it.gif) |

## 1. Enable journal rules

In **Configure Settings → Hidden Entity Links → Edit visibility**, try **Replace blocked links** and **Text only**. Turn on **Block inaccessible links** and choose **Observer** as the minimum level. **Discard** cancels this trial. Now choose **Auto** at the module level and save. Select **Journals**, enable its rules and save again. **Inherit** now uses the world default.

[![Set world defaults and enable journal rules](images/v14/world-defaults.gif)](videos/v14/world-defaults.webm)

## 2. Compare Secret and Link only

Right-click a journal and open **Visibility and links**. The **GM sidebar** sample updates before you save. After you save, compare the actual directory on the right.

- The yellow and black stripes with a lock mean **Secret**. Players see the original title. Clicking the link leaves the journal closed.
- The opposite turquoise stripes with a chain mean **Link only**. The entry stays hidden and the link follows the player's Foundry access.

[![Compare the two markers on the right after saving each choice](images/v14/sidebar-markers.gif)](videos/v14/sidebar-markers.webm)

## 3. Use a folder rule with one exception

Open the folder editor, choose **Secret** and keep **Include subfolders** checked. Leave **Hide the folder and everything inside** unchecked so that exceptions can be visible. Save, select **Harbour Map** and choose **Standard** (called **Visible** in the recording). The other entries keep the folder rule.

[![Apply the Greyhaven rule to The Docks and allow the map](images/v14/folder-rules.gif)](videos/v14/folder-rules.webm)

## 4. Follow a link as a player

The player can open **Captain Vela** from the log even though the captain is absent from the directory. The ledger link initially shows a warning. The GM changes the rule to **Active** and the same link opens the ledger. The log stays open throughout.

[![A player opens the captain’s link and tries a second link before and after the GM allows it](images/v14/player-links.gif)](videos/v14/player-links.webm)

## 5. Hide a scene in navigation

In the **Scenes** type, turn on **Apply visibility to scene navigation** and save. Select **Smuggler Cove** and choose **Secret**. The GM retains the scene controls. Its stored navigation, name and ownership stay unchanged.

[![Apply the scene rule to player navigation](images/v14/scene-navigation.gif)](videos/v14/scene-navigation.webm)

See the [static screenshots](screenshots.md) and [full rules and limitations](configuration.md).
