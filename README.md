<div align="center">
<div><img src="static/web-app-manifest-192x192.png" alt="Dockyard logo" width="96" height="96"></div>
<h1>Dockyard</h1>
<p>The Yard where YSWS Dock.</p>
</div>

Dockyard is a macOS-style desktop for browsing [Hack Club](https://hackclub.com)'s YSWS programs. YSWS means "You Ship, We Ship": teenagers finish a project, and Hack Club sends them something for it.

![Dockyard with the Finder window open](static/og.jpg)

> [!NOTE]
> Every program on file ended by August 31, 2025. For what is open now, see [hackclub.com/programs](https://hackclub.com/programs).

## Apps

- **Finder** lists the programs, with filters for status and type.
- **Clock** counts down to the next start or deadline.
- **Xcode** has a form to add or edit a program.
- **Music** plays a house playlist by [Ganesh](https://github.com/Decrescent398).

## How it fits together

### The site

A single prerendered SvelteKit page, hosted on Vercel at `dockyard.krishg.com`. The programs are bundled into it from `api/data`, so it does not call the API.

### The API

Static JSON files, deployed to GitHub Pages at `dockyard-api.krishg.com`:

| What | Path |
| --- | --- |
| All published programs | `/data.json` |
| One program | `/data/{id}.json` |

The same files are also at `https://raw.githubusercontent.com/ikrishg/dockyard/main/api/data.json` and `.../api/data/{id}.json`.

`api/data.json` is generated. Edit the files in `api/data`, then run `bun run build:api`.

### The GitHub Automator

1. The Xcode app opens a prefilled GitHub issue.
2. A maintainer reads it and adds the `gh-automator-approved` label.
3. A GitHub Action checks the issue, writes `api/data/{id}.json`, then opens and merges a pull request.

The action uses the issue text as it was when the label was added. To pick up a later edit, remove the label and add it again.

## Development

You need [Bun](https://bun.sh/docs/installation).

```bash
git clone https://github.com/ikrishg/dockyard
cd dockyard
bun install
bun run dev
```

Before you open a pull request:

```bash
bun run lint
bun run check
bun test
bun run build
```

To turn on Google Analytics, set `VITE_GA_MEASUREMENT_ID` when building. Without it, no analytics code loads.

## License

[MIT](LICENSE)
