# Notes for Claude: design docs

Claude Code reads this file when it works in `docs/design/`, on top of the [root CLAUDE.md](../../CLAUDE.md).
The [README](README.md) lists what is here; this file says how to work on it.

## Read before designing

- [Product requirements](../product/requirements.md) and [navigation](../product/navigation.md): what each
  screen must do, and its name. Frames and components use those names.
- [Principles](principles.md): they break ties between two designs.
- [ADR 5](../adr/0005-styling-and-design-tokens.md): tokens, Tailwind, shadcn/ui, Radix and Lucide.

## Rules that are easy to miss

- **Every state, not only the happy one:** loading, empty, error, offline and signed out, as
  [`states.excalidraw`](wireframes/README.md) shows them.
- **Every client:** desktop and web share a frame unless they differ; the phone gets its own.
- **Tokens only:** no hex colors or pixel values in specs; name the token or say a new one is needed.
- **Components:** check the [inventory](components.md) before drawing a new piece, and add it there when it is
  new.

## Wireframes

- Claude drafts with `claude-tools/wireframes`, people adjust in Excalidraw, and the export script makes the
  PNGs. The steps and the frame names are in the [wireframes README](wireframes/README.md).
- Review the PNGs, not the `.excalidraw` JSON. A PR that changes a wireframe includes the PNGs and
  `frames.md` from a fresh export.
- Don't edit `png/` or `frames.md` by hand; the export script writes them.
