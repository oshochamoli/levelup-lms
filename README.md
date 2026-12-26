# Field guide

A learning app for developers, product managers and product engineers. You learn each idea by playing with it, then answer questions about it.

**Live site:** https://levelup-oc.vercel.app/

**Built by [Osho Chamoli](https://github.com/oshochamoli)**

## Watch the intro



https://github.com/user-attachments/assets/9b0da7f9-4306-45d3-a7fe-06549fcd60e9



```bash
pnpm install
pnpm dev   # http://localhost:3200
```

- `content/` concepts per role, `lessons/` playable lessons. Check one with `node lessons/validate.mjs lessons/dev.json`.
- `lib/course.ts` is the only code that knows where content comes from.
- `DESIGN.md` how it should feel, `LESSONS.md` the lesson format, `research/` hosting, sources and refresh plan.
- `prototypes/` the first design options, kept for reference.
