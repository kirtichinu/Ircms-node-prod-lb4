/**
 * Generates repositories for LB3 tables with composite primary keys.
 *
 * Usage:
 *   node scripts/generate-composite-repos.js --dry
 *   node scripts/generate-composite-repos.js
 */

const fs = require('fs');
const path = require('path');

const DRY = process.argv.includes('--dry');
const ROOT = process.cwd();
const MODELS = path.join(ROOT, 'src', 'models');
const REPOS = path.join(ROOT, 'src', 'repositories');

const DS_CLASS = 'IrcmsDsDataSource';
const DS_KEY = 'datasources.ircmsDs';

if (!fs.existsSync(MODELS) || !fs.existsSync(REPOS)) {
  console.error(
    'Run this from the LB4 project root (src/models and src/repositories must exist).',
  );
  process.exit(1);
}

function write(file, content) {
  console.log(
    `${DRY ? '[dry] would write' : 'write'}: ${path.relative(ROOT, file)}`,
  );

  if (!DRY) {
    fs.writeFileSync(file, content);
  }
}

const BASE = `import {DefaultCrudRepository, Entity} from '@loopback/repository';

/**
 * Base for tables whose real primary key has several columns.
 * The model marks only ONE column as id, so single-ID methods are blocked.
 * Use find/updateAll/deleteAll with a where filter containing every key column.
 */
export class CompositeKeyRepository<
  T extends Entity,
  ID,
  Relations extends object = {},
> extends DefaultCrudRepository<T, ID, Relations> {
  private blocked(method: string): never {
    throw new Error(
      \`\${method}() is not safe on a composite-key table; use a full where filter.\`,
    );
  }

  findById(): never {
    return this.blocked('findById');
  }

  updateById(): never {
    return this.blocked('updateById');
  }

  replaceById(): never {
    return this.blocked('replaceById');
  }

  deleteById(): never {
    return this.blocked('deleteById');
  }

  exists(): never {
    return this.blocked('exists');
  }
}
`;

const baseFile = path.join(REPOS, 'composite-key.repository.ts');

if (!fs.existsSync(baseFile)) {
  write(baseFile, BASE);
} else {
  console.log('exists: composite-key.repository.ts (left as is)');
}

const indexFile = path.join(REPOS, 'index.ts');
let indexTxt = fs.existsSync(indexFile)
  ? fs.readFileSync(indexFile, 'utf8')
  : '';

const newExports = [];
const created = [];
const switched = [];
const skipped = [];
const problems = [];

for (
  const f of fs.readdirSync(MODELS)
    .filter(x => x.endsWith('.model.ts'))
    .sort()
) {
  const modelText = fs.readFileSync(path.join(MODELS, f), 'utf8');

  if (!/composite primary key/i.test(modelText)) {
    continue;
  }

  const base = f.replace(/\.model\.ts$/, '');

  const cls = (
    modelText.match(/export class (\w+) extends Entity/) || []
  )[1];

  const idProp = (
    modelText.match(
      /@property\(\{[^\n]*?\bid:\s*true[^\n]*\}\)\s*\n\s*(\w+)\??:/,
    ) || []
  )[1];

  if (!cls || !idProp) {
    problems.push(`${f}: could not find class name or ID property`);
    continue;
  }

  const repoFile = path.join(REPOS, `${base}.repository.ts`);
  const repoCls = `${cls}Repository`;

  if (fs.existsSync(repoFile)) {
    let repoText = fs.readFileSync(repoFile, 'utf8');

    if (repoText.includes('CompositeKeyRepository')) {
      skipped.push(base);
      continue;
    }

    if (!repoText.includes('DefaultCrudRepository')) {
      problems.push(
        `${base}.repository.ts: existing repository does not use DefaultCrudRepository; check manually`,
      );
      continue;
    }

    repoText = repoText.replace(
      /import\s*\{([^}]*)\}\s*from\s*'@loopback\/repository';\n?/,
      (match, names) => {
        const remaining = names
          .split(',')
          .map(s => s.trim())
          .filter(s => s && s !== 'DefaultCrudRepository');

        return remaining.length
          ? `import {${remaining.join(', ')}} from '@loopback/repository';\n`
          : '';
      },
    );

    repoText = repoText.replace(
      /extends DefaultCrudRepository</,
      'extends CompositeKeyRepository<',
    );

    const lines = repoText.split('\n');
    let lastImport = -1;

    lines.forEach((line, i) => {
      if (/^import /.test(line) || /from '.*';$/.test(line)) {
        lastImport = i;
      }
    });

    lines.splice(
      lastImport + 1,
      0,
      "import {CompositeKeyRepository} from './composite-key.repository';",
    );

    write(repoFile, lines.join('\n'));
    switched.push(base);
  } else {
    write(
      repoFile,
      `import {inject} from '@loopback/core';
import {${DS_CLASS}} from '../datasources';
import {${cls}} from '../models';
import {CompositeKeyRepository} from './composite-key.repository';

export class ${repoCls} extends CompositeKeyRepository<
  ${cls},
  typeof ${cls}.prototype.${idProp}
> {
  constructor(@inject('${DS_KEY}') dataSource: ${DS_CLASS}) {
    super(${cls}, dataSource);
  }
}
`,
    );

    created.push(base);
  }

  const exportLine = `export * from './${base}.repository';`;

  if (!indexTxt.includes(exportLine)) {
    newExports.push(exportLine);
  }
}

if (
  newExports.length ||
  !indexTxt.includes('composite-key.repository')
) {
  const additions = [];

  if (!indexTxt.includes('composite-key.repository')) {
    additions.push(
      "export * from './composite-key.repository';",
    );
  }

  additions.push(...newExports);

  write(
    indexFile,
    indexTxt.replace(/\n*$/, '\n') +
      additions.join('\n') +
      '\n',
  );
}

console.log(`\ncreated  (${created.length}): ${created.join(', ') || '-'}`);
console.log(`switched (${switched.length}): ${switched.join(', ') || '-'}`);
console.log(`already ok (${skipped.length}): ${skipped.join(', ') || '-'}`);

if (problems.length) {
  console.log('\nNEEDS A LOOK:');
  problems.forEach(problem => console.log('  - ' + problem));
}

console.log(
  DRY
    ? '\nDry run only. Nothing was written.'
    : '\nDone. Now run: npm run build',
);
