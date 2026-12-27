# Foundry VTT 14 video tutorials

These seven tutorials use Foundry 14.371 and D&D 5e 6.1.2. The GM and player are connected to the same test world. Select a GIF to open its full-size WebM, or [browse still screenshots](screenshots.md).

| Tutorial                           | View   | Video                                    | Animation                              |
| ---------------------------------- | ------ | ---------------------------------------- | -------------------------------------- |
| 1. World defaults                  | GM     | [WebM](videos/v14/world-defaults.webm)   | [GIF](images/v14/world-defaults.gif)   |
| 2. Secret and Link only            | GM     | [WebM](videos/v14/sidebar-markers.webm)  | [GIF](images/v14/sidebar-markers.gif)  |
| 3. Folders and exceptions          | GM     | [WebM](videos/v14/folder-rules.webm)     | [GIF](images/v14/folder-rules.gif)     |
| 4. Player links                    | Player | [WebM](videos/v14/player-links.webm)     | [GIF](images/v14/player-links.gif)     |
| 5. Scene navigation                | GM     | [WebM](videos/v14/scene-navigation.webm) | [GIF](images/v14/scene-navigation.gif) |
| 6. Player profiles and macro slots | GM     | [WebM](videos/v14/player-profiles.webm)  | [GIF](images/v14/player-profiles.gif)  |
| 7. Carolingian UI                  | Player | [WebM](videos/v14/carolingian-ui.webm)   | [GIF](images/v14/carolingian-ui.gif)   |

## 1. Enable journal rules

In **Configure Settings → Hidden Entity Links → Edit visibility**, try **Replace blocked links** and **Text only**. Turn on **Block inaccessible links** and choose **Observer** as the minimum level. **Discard** cancels this trial. Now choose **Auto** at the module level and save. Select **Journals**, enable its rules and save again. **Inherit** now uses the world default.

[![Set world defaults and enable journal rules](images/v14/world-defaults.gif)](videos/v14/world-defaults.webm)

## 2. Compare Secret and Link only

Right-click a journal and open **Visibility and links**. The **GM sidebar** sample updates before you save. After you save, compare the actual directory on the right.

- The yellow and black stripes with a lock mean **Secret**. Players see the original title. Clicking the link leaves the journal closed.
- The opposite turquoise stripes with a chain mean **Link only**. The entry stays hidden and the link follows the player's Foundry access.

[![Compare the two markers on the right after saving each choice](images/v14/sidebar-markers.gif)](videos/v14/sidebar-markers.webm)

## 3. Use a folder rule with one exception

Open the folder editor, choose **Secret** and keep **Include subfolders** checked. Leave **Hide the folder and everything inside** unchecked so that exceptions can be visible. Save, select **Harbour Map** and choose **Standard**. The other entries keep the folder rule.

[![Apply the Greyhaven rule to The Docks and allow the map](images/v14/folder-rules.gif)](videos/v14/folder-rules.webm)

## 4. Follow a link as a player

The player can open **Captain Vela** from the log even though the captain is absent from the directory. The ledger link initially shows a warning. The GM changes the rule to **Active** and the same link opens the ledger. The log stays open throughout.

[![A player opens the captain’s link and tries a second link before and after the GM allows it](images/v14/player-links.gif)](videos/v14/player-links.webm)

## 5. Hide a scene in navigation

In the **Scenes** type, turn on **Apply visibility to scene navigation** and save. Select **Smuggler Cove** and choose **Secret**. Save, close the editor and select the striped scene in the GM navigation bar. A Foundry notification explains why the scene is missing from the player's bar. The scene keeps its stored navigation setting, name and ownership.

[![Apply the scene rule to player navigation](images/v14/scene-navigation.gif)](videos/v14/scene-navigation.webm)

## 6. Make an exception for one player

Open **Edit visibility → Module → Interface**. With **All players** selected, choose **Right → Actors** and hide **Entire tab**. Switch **Configure for** to **Lab Player** and show Actors again. The blue stripes mark this player's exception.

Under **Interface → Macro hotbar**, hide slots **3** and **8**. Check **Summary** and select **Save rules**. The player keeps the Actors tab and the remaining slots.

[![Hide Actors by default and restore it for one player before hiding two macro slots](images/v14/player-profiles.gif)](videos/v14/player-profiles.webm)

## 7. Use Carolingian UI

In this player recording, Carolingian UI 4.6.11 already hides Chat. When the GM hides the active Actors tab, Foundry opens Combat, the first available tab in this world.

In the GM's [Scene navigation settings](images/v14/carolingian-navigation.png), hide **Expand navigation** to remove just the arrow. Hide **Entire section** to remove the bar and arrow together. The player's voyage log stays open.

[![The player sees Combat open and the navigation arrow disappear first on its own and then with the bar](images/v14/carolingian-ui.gif)](videos/v14/carolingian-ui.webm)

See the [static screenshots](screenshots.md) and [full rules and limitations](configuration.md).
