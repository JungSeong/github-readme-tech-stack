<div align="center">
  <a href="https://github-readme-tech-stack.vercel.app">
    <img src="https://github-readme-tech-stack.vercel.app/api/cards?title=GitHub+Readme+Tech+Stack&align=center&titleAlign=center&fontSize=20&lineHeight=10&lineCount=2&theme=ayu&width=450&bg=%25230B0E14&titleColor=%231c9eff&line1=react%2Creact%2Cauto%3Btailwindcss%2Ctailwind%2Cauto%3Bprettier%2Cprettier%2Cauto%3B&line2=next.js%2Cnext.js%2Cffffff%3Btypescript%2Ctypescript%2Cauto%3Bstorybook%2Cstorybook%2Cauto%3B" alt="GitHub Readme Tech Stack" />
  </a>
</div>

<div align="center">
  Show off your favorite technologies and tools by using these cards in your GitHub README.
</div>

<hr>

## ⚡ Quick Start

The easiest way to get started is to visit our website, where you can customize and preview your card live.  
[https://github-readme-tech-stack.vercel.app](https://github-readme-tech-stack.vercel.app)

To run this fork locally, follow the [Windows](#windows) or [macOS and Linux](#macos-and-linux) instructions.

<!-- <p align="center">
  <img src="./docs/README.gif" alt="tutorial">
</p> -->

### Load a card

Choose a card from **Saved Cards** and click **Load Card**. On the welcome screen, selecting a card previews it before you load it. Save any pending edits first.

- **JungSeong** includes the [profile README](https://github.com/JungSeong/JungSeong/blob/HEAD/tech-stack.svg) and the dark and light versions of the [blog's Tech Stack](https://jungseong.github.io/#stack-title). Each editable snapshot has 4 Hardware, 2 AI and 12 Software badges. The [profile data](data/jungseong-card.json), [blog labels](data/blog/tech_stack.json) and [pixel artwork](data/blog/sprites.json) ship with the app. The artwork and embedded Jersey 10 font come from the blog's [SVG files](https://github.com/JungSeong/JungSeong.github.io/tree/d041a51dde334daa5181296094f62de95612851a/assets/tokyo). See the [font license](data/blog/Jersey-10-LICENSE.txt).
- **This browser** lists cards saved with **Save Card**. The browser stores them under `github-readme-tech-stack:cards:v2` in localStorage for the current origin. For example, `localhost:3000` and `127.0.0.1:3000` have separate lists. Saving a preset creates a local copy. To update an existing copy, load it from **This browser**.

To rename a local card, load it, edit **Card name** and click **Rename**. This keeps the saved contents and leaves pending edits in the editor. **Save Card** saves the current edits under the entered name, replacing an existing card with that name. **Reset** clears the editor and keeps your saved cards.

The presets do not sync with GitHub. Use **Export SVG** to prepare an updated file for publication.

<hr>

## ❓ Why?

As a developer, it's important to showcase your expertise in different technologies to potential collaborators and employers. With **github-readme-tech-stack**, you can easily create a visual representation of the technologies used in your GitHub repository and include it in your **profile README**. This can help you stand out and attract the attention of others who are looking for developers with specific skill sets.

The images are fully customizable, so you can choose the technologies you want to showcase and even adjust the colors, icons, and the alignment to match your personal brand.

Personally, I've always wanted to show off my skills in a clean and modern way. I could do that with just the badges, but they didn't match the style of [github-readme-streak-stats](https://github.com/DenverCoder1/github-readme-streak-stats) and [github-readme-stats](https://github.com/anuraghazra/github-readme-stats). With **github-readme-tech-stack**, that's no longer a problem, it naturally matches those cards!

<hr>

## 👉 Features

- **Easy to use:** Creating a Tech Stack image is as simple as adding a markdown tag to your `profile README`.
- **Demo website:** github-readme-tech-stack has a demo website, where you can build your own card with no effort.
- **Customizable:** Choose the technologies you want to showcase and customize the colors and icons to match your personal brand.
- **Custom icons:** You can even upload and use your **own** `svg` icons if they don't already exist.
- **Multiple themes:** These cards come with several pre-made themes that you can use. However, if none of the themes suits your style, you can easily create your **own**!
- **Badges:** github-readme-tech-stack uses [shields.io](https://shields.io/) badges and [simple-icons](https://simpleicons.org/) under the hood.
- **Style:** github-readme-tech-stack is designed to match the style of [github-readme-streak-stats](https://github.com/DenverCoder1/github-readme-streak-stats), [github-readme-stats](https://github.com/anuraghazra/github-readme-stats) and many other cool tools.

### Editing an existing badge

On **Badges** (step 6), click a badge to load its icon, label, color and row into the form below it. Choose **Update Badge** to apply your edits or **Cancel** to discard them. Changing **Place Under** moves the badge to the end of the selected row. You can still drag to reorder or double-click to delete.

For a linked SVG, **Update Badge** also updates its local metadata in `data/custom-icons`. The original SVG stays intact. Older cards without a linked file use the embedded SVG. Use **Save Card** to keep the edited card in this browser.

<hr>

## 🔧 Query parameters

None of the fields are required. Each query parameter has a default value, which is listed below.

<details>
<summary>What are the available query params?</summary>

| Parameter            | Example                  | Default value | Description                                                                                           |
| -------------------- | ------------------------ | ------------- | ----------------------------------------------------------------------------------------------------- |
| **title**            | `title=My%20Title`       | My Tech Stack | The title of the card. `%20` can be used as a space.                                                  |
| **subtitle{n}**      | `subtitle1=Hardware`     | -             | The Subtitle associated with icon line {n}. Repeat the value for additional rows in the same section. |
| **theme**            | `theme=github_dark`      | github        | The theme of the card. You can browse between the themes [here](docs/THEMES.md).                      |
| **align**            | `align=center`           | left          | The alignment of the badges. (`left`, `center`, `right`)                                              |
| **titleAlign**       | `titleAlign=center`      | left          | The alignment of the main title. (`left`, `center`, `right`)                                          |
| **subtitleAlign**    | `subtitleAlign=right`    | left          | The alignment of Subtitle headings. (`left`, `center`, `right`)                                       |
| **showBorder**       | `showBorder=false`       | true          | Display the border around the card or not. (`true`, `false`)                                          |
| **hideTitle**        | `hideTitle=true`         | false         | Display the title of the card or not. (`true`, `false`)                                               |
| **hideBg**           | `hideBg=true`            | false         | If true, sets the background to transparent. (`true`, `false`)                                        |
| **borderRadius**     | `borderRadius=12.5`      | 4.5           | Number between 0 and 50.                                                                              |
| **fontFamily**       | `fontFamily=consolas`    | Segoe UI      | The font family of the title. If the specified family doesn't exist, the default is used.             |
| **fontSize**         | `fontSize=20`            | 18            | The size of the title. Accepts a number between 15 and 30.                                            |
| **subtitleFontSize** | `subtitleFontSize=13`    | 13            | The size of the subtitle. Accepts a number between 8 and 24.                                          |
| **fontWeight**       | `fontWeight=normal`      | semibold      | The thickness of the title. (`thin`, `normal`, `semibold`, `bold`)                                    |
| **width**            | `width=500`              | 495           | The width of the card. Accepts a valid number.                                                        |
| **gap**              | `gap=15`                 | 10            | The gap between the badges. Accepts a number between 0 and 30.                                        |
| **lineHeight**       | `lineHeight=10`          | 7             | The gap between the lines. Accepts a number between 0 and 30.                                         |
| **lineCount**        | `lineCount=2`            | 1             | The number of lines you want to add to your card.                                                     |
| **line{n}**          | `line1=html5,html5,auto` | -             | The current line of the badge, where {n} is a number. _`(1 <= n <= lineCount)`_                       |
| **sectionLine{n}**   | `sectionLine2=2`         | 1             | The icon row number inside the Subtitle section for line {n}.                                         |
| **bg**               | `bg=%2383324c`           | -             | The color of the background.                                                                          |
| **border**           | `border=%232da7c7`       | -             | The color of the border.                                                                              |
| **badge**            | `badge=%2383324c`        | -             | The color of the badges.                                                                              |
| **titleColor**       | `titleColor=%232da7c7`   | -             | The color of the title.                                                                               |

</details>

<hr>

## Sharing a card

### Export an SVG for a GitHub README

On **Your Card**, select **Export SVG** to download the card. No environment file is required. Upload the SVG to the same folder as your `README.md` and copy the Markdown or HTML shown after export. For example, a card named **Tech Stack** produces `![Tech Stack](./tech-stack.svg)`. If you put it in a subfolder, update the path to match. GitHub cannot access a `localhost` URL.

### Pixel inventory for JungSeong.github.io

With both repositories in the same parent directory, run `npm run export:inventory` after updating `data/jungseong-card.json`. This uses the Hardware, AI, and Software sections, local icons, and the blog's Jersey 10 font. It writes `assets/tokyo/tech-stack-{dark,light}.svg` and `_data/tech_stack.json` in the blog checkout. Each SVG also works as a standalone card. The blog uses the named SVG views to wrap tiles on smaller screens.

For a different checkout location, run `npm run export:inventory -- "path/to/JungSeong.github.io"`. The command only writes local files.

### Optional GitHub Pages export

To write the SVG directly to a local GitHub Pages checkout, set both variables below in `.env.local` in the project root. If the file doesn't exist, copy the example first.

| Shell          | Command                             |
| -------------- | ----------------------------------- |
| PowerShell     | `Copy-Item .env.example .env.local` |
| Command Prompt | `copy .env.example .env.local`      |
| macOS / Linux  | `cp .env.example .env.local`        |

The example assumes that this project and `JungSeong.github.io` are in the same parent directory.

```dotenv
CARD_EXPORT_DIRECTORY=../JungSeong.github.io/img/stacks
NEXT_PUBLIC_STATIC_CARD_BASE_URL=https://jungseong.github.io/img/stacks
```

Set the directory and public URL to match your site. Relative paths start at the project root. You can also use an absolute path such as `C:/work/my-site/img/stacks` or `/home/me/my-site/img/stacks`. Restart the server after changing these values.

With both values set, **Export SVG** writes the file to that directory and generates a public link. Publish the file in your Pages repository before using the Markdown on GitHub. If either value is missing, the browser downloads the SVG instead.

<hr>

## 🪁 Themes

These cards come with several built-in themes that you can use. You can find them all by clicking [here](docs/THEMES.md).  
You can also customize the themes. It's easier to do with the [demo website](#⚡-quick-start).

<hr>

## ⚒️ Building from source

Install Git and Node.js 22 or newer with npm. Clone this fork if you don't already have a checkout.

```text
git clone https://github.com/JungSeong/github-readme-tech-stack.git
cd github-readme-tech-stack
```

### Windows

Double-click **`dev.cmd`** in the project folder. It installs dependencies on the first run and starts the development server. No WSL or Bash is required.

To run the same steps in PowerShell or Command Prompt, use the commands below. The `.cmd` suffix also works when PowerShell blocks `npm.ps1`.

```powershell
npm.cmd ci
npm.cmd run dev
```

### macOS and Linux

```sh
npm ci
npm run dev
```

### Opening the card editor

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). If Next.js selects a different port, use the port printed in the terminal. Press **Ctrl+C** to stop the server.

After pulling changes to `package-lock.json`, run `npm.cmd ci` on Windows or `npm ci` on macOS and Linux. The project's `.npmrc` enables `legacy-peer-deps` because Storybook 7's peer dependency range excludes React 19.

### Preview a theme

Stop the development server to free port 3000. Run `npm.cmd run preview:theme -- github_dark` on Windows or `npm run preview:theme -- github_dark` on macOS and Linux. Omit the name to enter it interactively. The command starts the server, opens the preview, and prints the URL and a table row for [docs/THEMES.md](docs/THEMES.md).

### Other commands

| Task                       | Windows             | macOS / Linux   |
| -------------------------- | ------------------- | --------------- |
| Build for production       | `npm.cmd run build` | `npm run build` |
| Start the production build | `npm.cmd start`     | `npm start`     |
| Lint                       | `npm.cmd run lint`  | `npm run lint`  |

<hr>

## Storybook

### Which server should I start?

**Use `dev` to create a tech stack card.** Storybook is optional and runs independently.

| Command             | Local address                         | What you can do                                                                                                                    |
| ------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`       | [Card editor](http://127.0.0.1:3000/) | Use the full Next.js app to edit cards, preview badges, call the card APIs, and export SVGs.                                       |
| `npm run storybook` | [Storybook](http://127.0.0.1:6006/)   | Inspect individual UI components such as buttons and inputs with example data. The card editor and API routes run only in the app. |

### Trying a component in Storybook

1. After installing dependencies, run `npm.cmd run storybook` on Windows or `npm run storybook` on macOS and Linux. Use a second terminal if the card editor is already running.
2. Open [http://127.0.0.1:6006](http://127.0.0.1:6006) and select [UI → Button → Primary](http://127.0.0.1:6006/?path=/story/ui-button--primary).
3. Edit `children` in **Controls** to change the button label, or select **Docs** to compare the variants.

If the whole page is blank in Edge, check for the Internet Explorer icon in the address bar. Open the `127.0.0.1` link above in a modern browser outside IE mode. If only the preview is blank after a Storybook configuration change, stop the server with **Ctrl+C**, restart it, and refresh the tab.

<hr>

## 🧑‍🤝‍🧑 Contributing

All contributions are welcome.  
You can find a contributing guideline [here](CONTRIBUTING.md).  
This project is released under the [MIT License](LICENSE).

<hr>

## 💡 Inspiration

- [github-readme-streak-stats](https://github.com/DenverCoder1/github-readme-streak-stats)
- [github-readme-stats](https://github.com/anuraghazra/github-readme-stats)
- [github-profile-summary-cards](https://github.com/vn7n24fzkq/github-profile-summary-cards)
- [markdown-badges](https://github.com/Ileriayo/markdown-badges)
- [shields.io](https://shields.io/)
- [simple-icons](https://simpleicons.org/)
