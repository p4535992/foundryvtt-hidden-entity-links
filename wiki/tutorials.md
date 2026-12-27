# Foundry VTT 14 video tutorials

These short recordings use two real Foundry 14.371 sessions with D&D 5e 6.1.2. The captions are in Italian and English. Choose a WebM link to pause, replay or view the full-size recording. The GIFs below play on a loop.

| Goal                                       | Full-size video                                         |
| ------------------------------------------ | ------------------------------------------------------- |
| Enable a document type and set defaults    | [World settings](videos/v14/world-defaults.webm)        |
| Tell hidden links apart in the GM sidebar  | [Secret and Link only](videos/v14/sidebar-markers.webm) |
| Hide a folder’s contents with an exception | [Folder rules](videos/v14/folder-rules.webm)            |
| Check the result as a player               | [Player view](videos/v14/player-links.webm)             |
| Filter the scene navigation bar            | [Scene navigation](videos/v14/scene-navigation.webm)    |

## 1. Enable journal rules

In **Configure Settings → Hidden Entity Links → Edit visibility**, choose **Auto** at the module level and save. Select **Journals**, enable its rules and save again. **Inherit** now uses the world default.

[![Set world defaults and enable journal rules](images/v14/world-defaults.gif)](videos/v14/world-defaults.webm)

## 2. Compare Secret and Link only

Right-click a journal and open **Visibility and links**. The **GM sidebar** sample updates before you save. After you save, compare the actual directory on the right.

- The yellow and black stripes with a lock mean **Secret**. The player sees a neutral label in place of the link.
- The opposite turquoise stripes with a chain mean **Link only**. The entry stays hidden and the link follows the player's Foundry access.

[![Compare the two markers on the right after saving each choice](images/v14/sidebar-markers.gif)](videos/v14/sidebar-markers.webm)

## 3. Use a folder rule with one exception

Open the folder editor, choose **Secret** and keep **Include subfolders** checked. Leave **Hide the folder and everything inside** unchecked so that exceptions can be visible. Save, select **Harbour Map** and choose **Visible**. The other entries keep the folder rule.

[![Apply the Greyhaven rule to The Docks and allow the map](images/v14/folder-rules.gif)](videos/v14/folder-rules.webm)

## 4. Follow a link as a player

The player can open **Captain Vela** from the log even though the captain is absent from the directory. Watch the separate ledger reference as the GM changes **Mask** to **Text only**, then **Active**. The log stays open throughout.

[![A player opens the captain’s link and watches another reference change](images/v14/player-links.gif)](videos/v14/player-links.webm)

## 5. Hide a scene in navigation

In the **Scenes** type, turn on **Apply visibility to scene navigation** and save. Select **Smuggler Cove** and choose **Secret**. The GM retains the scene controls. Its stored navigation, name and ownership stay unchanged.

[![Apply the scene rule to player navigation](images/v14/scene-navigation.gif)](videos/v14/scene-navigation.webm)

See the [static screenshots](screenshots.md) and [full rules and limitations](configuration.md).
