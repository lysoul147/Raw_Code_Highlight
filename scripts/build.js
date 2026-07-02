const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

const root = path.resolve(__dirname, '..');
const distRoot = path.join(root, 'dist', 'raw-code-highlight-chrome');
const bundleOutfile = path.join(root, 'content.bundle.js');
const distBundleOutfile = path.join(distRoot, 'content.bundle.js');

async function main() {
  await esbuild.build({
    entryPoints: [path.join(root, 'src', 'entry.js')],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['chrome110'],
    outfile: bundleOutfile,
    legalComments: 'none',
    sourcemap: false,
    minify: false
  });

  fs.rmSync(distRoot, { recursive: true, force: true });
  fs.mkdirSync(path.join(distRoot, 'src'), { recursive: true });
  fs.mkdirSync(path.join(distRoot, 'icons'), { recursive: true });
  fs.copyFileSync(path.join(root, 'README.md'), path.join(distRoot, 'README.md'));
  fs.copyFileSync(path.join(root, 'manifest.json'), path.join(distRoot, 'manifest.json'));
  fs.copyFileSync(bundleOutfile, distBundleOutfile);

  // Copy icons
  const iconsSrc = path.join(root, 'icons');
  const iconsDist = path.join(distRoot, 'icons');
  for (const icon of fs.readdirSync(iconsSrc)) {
    fs.copyFileSync(path.join(iconsSrc, icon), path.join(iconsDist, icon));
  }

  if (process.argv.includes('--dist')) {
    return;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
