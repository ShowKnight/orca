const ADDONS = [
  { name: 'image', entry: 'ImageAddon', aliases: ['common', 'browser', 'vs'] },
  { name: 'search', entry: 'SearchAddon', aliases: ['common', 'vs'] },
  { name: 'serialize', entry: 'SerializeAddon', aliases: ['common', 'browser'] },
  { name: 'webgl', entry: 'WebglAddon', aliases: ['common', 'browser', 'vs'] }
]

/** Staged apart because only the desktop package carries the published version number. */
export const VARIANTS = [
  {
    name: 'desktop',
    // Upstream only stamps this package at publish time.
    stampVersion: true,
    compile: [{ target: 'es2021', emit: ['src/browser', 'src/common'] }],
    bundles: [
      {
        context: '.',
        entry: 'browser/public/Terminal',
        source: 'src/browser/public/Terminal.ts',
        output: 'lib/xterm',
        library: { libraryTarget: 'umd' }
      }
    ]
  },
  {
    name: 'headless',
    compile: [{ target: 'es2021', emit: ['src/headless', 'src/common'] }],
    bundles: [
      {
        context: '.',
        entry: 'headless/public/Terminal',
        source: 'src/headless/public/Terminal.ts',
        output: 'headless/lib-headless/xterm-headless',
        library: { library: { type: 'commonjs' } }
      }
    ]
  },
  {
    name: 'addons',
    compile: [
      {
        target: 'es2021',
        emit: [
          'src/browser',
          'src/common',
          ...ADDONS.filter(({ name }) => name !== 'image').map(
            ({ name }) => `addons/addon-${name}/src`
          )
        ]
      },
      { target: 'es2017', emit: ['addons/addon-image/src'] }
    ],
    bundles: ADDONS.map(({ name, entry, aliases }) => ({
      context: `addons/addon-${name}`,
      entry,
      aliases,
      source: `addons/addon-${name}/src/${entry}.ts`,
      tsconfig: `addons/addon-${name}/src/tsconfig.json`,
      output: `addons/addon-${name}/lib/addon-${name}`,
      library: { library: entry, libraryTarget: 'umd' }
    }))
  }
]

export const BUNDLE_FILES = VARIANTS.flatMap(({ bundles }) =>
  bundles.flatMap(({ output }) => [`${output}.js`, `${output}.mjs`])
)

/** Every generated directory, relative to the package. */
export const OUTPUT_DIRECTORIES = [
  'lib',
  'headless/lib-headless',
  'headless/source',
  'headless/typings',
  ...ADDONS.map(({ name }) => `addons/addon-${name}/lib`)
]
