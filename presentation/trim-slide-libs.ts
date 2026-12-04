// Post-render: delete files that Quarto copies into the revealjs deck's
// index_files/ folder but the deck never loads (source maps, ES-module
// duplicates, legacy font formats, and unused plugins), so they aren't published.
const outDir = Deno.env.get("QUARTO_PROJECT_OUTPUT_DIR") ?? "_book";
const libs = `${outDir}/presentation/demo/index_files/libs/revealjs`;

const unused = (path: string) =>
  /\.(map|eot|ttf)$/.test(path) || path.endsWith(".esm.js") ||
  /\/plugin\/(highlight|markdown)\//.test(path);

async function walk(dir: string) {
  for await (const entry of Deno.readDir(dir)) {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory) await walk(path);
    else if (unused(path)) await Deno.remove(path);
  }
}

try {
  await walk(libs);
} catch (e) {
  if (!(e instanceof Deno.errors.NotFound)) throw e; // non-HTML renders have no deck
}
