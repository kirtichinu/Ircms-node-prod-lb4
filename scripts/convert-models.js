#!/usr/bin/env node
/**
 * LB3 -> LB4 model/repository converter
 *
 * Reads every *.json model definition from LB3_MODELS_DIR, and for each one
 * that has real properties, generates:
 *   src/models/<kebab-name>.model.ts
 *   src/repositories/<kebab-name>.repository.ts
 *
 * Models with NO properties (controller-only, e.g. authenticUser) are
 * skipped and listed at the end -- they need a hand-written Controller,
 * not a model/repository.
 *
 * Models with a COMPOSITE primary key (more than one property marked
 * id: true) get a model file generated but NO repository, and are flagged
 * loudly -- DefaultCrudRepository can't handle multi-column PKs. You must
 * decide how to handle these manually (see chat for the 3 options discussed).
 *
 * Usage (run from your LB4 project root):
 *   node scripts/convert-models.js
 *
 * Adjust the CONFIG block below to match your project's actual
 * datasource class name / binding key / file paths before running.
 */

const fs = require('fs');
const path = require('path');

// ---------------------------------------------------------------------------
// CONFIG -- edit these to match your project
// ---------------------------------------------------------------------------
const CONFIG = {
  lb3ModelsDir: path.join(__dirname, '..', 'lb3app', 'common', 'models'),
  outModelsDir: path.join(__dirname, '..', 'src', 'models'),
  outRepositoriesDir: path.join(__dirname, '..', 'src', 'repositories'),
  // Must match your actual datasource file: src/datasources/ircms-ds.datasource.ts
  dataSourceClassName: 'IrcmsDsDataSource',
  dataSourceBindingKey: 'datasources.ircmsDs',
  dataSourceImportPath: '../datasources',
};

// ---------------------------------------------------------------------------
// Type mapping: LB3 property.type -> LB4 @property type
// ---------------------------------------------------------------------------
function mapType(lb3Type) {
  if (typeof lb3Type !== 'string')
    return {lb4: 'string', warn: `non-string type: ${JSON.stringify(lb3Type)}`};
  switch (lb3Type.toLowerCase()) {
    case 'string':
      return {lb4: 'string'};
    case 'number':
      return {lb4: 'number'};
    case 'date':
      return {lb4: 'date'};
    case 'boolean':
      return {lb4: 'boolean'};
    case 'buffer':
      return {lb4: 'buffer'};
    case 'object':
      return {lb4: 'object'};
    case 'array':
      return {lb4: 'array', itemType: 'any'};
    case 'geopoint':
      return {
        lb4: 'object',
        warn: 'GeoPoint has no direct LB4 equivalent -- review manually',
      };
    default:
      return {
        lb4: 'string',
        warn: `unrecognized LB3 type "${lb3Type}", defaulted to string -- review manually`,
      };
  }
}

// ---------------------------------------------------------------------------
// Naming helpers
// ---------------------------------------------------------------------------
function toPascalCase(name) {
  // handles kebab-case, snake_case, and already-PascalCase/camelCase input
  return name
    .replace(/[-_]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
}

function toKebabCase(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .toLowerCase();
}

// ---------------------------------------------------------------------------
// Model file generation
// ---------------------------------------------------------------------------
function generatePropertyDecorator(propName, propDef, isIdField) {
  const {lb4: lb4Type, warn} = mapType(propDef.type);
  const opts = [];

  opts.push(`type: '${lb4Type}'`);
  if (isIdField) opts.push('id: true');
  if (propDef.required) opts.push('required: true');
  if (propDef.default !== undefined && propDef.default !== null) {
    opts.push(`default: ${JSON.stringify(propDef.default)}`);
  }

  const pg = propDef.postgresql;
  if (pg && (pg.columnName || pg.dataType || pg.dataLength != null)) {
    const pgParts = [];
    if (pg.columnName) pgParts.push(`columnName: '${pg.columnName}'`);
    if (pg.dataType) pgParts.push(`dataType: '${pg.dataType}'`);
    if (pg.dataLength != null) pgParts.push(`dataLength: ${pg.dataLength}`);
    opts.push(`postgresql: {${pgParts.join(', ')}}`);
  }

  const optional = !propDef.required && !isIdField ? '?' : '';
  const tsType =
    lb4Type === 'buffer'
      ? 'Buffer'
      : lb4Type === 'date'
        ? 'string'
        : lb4Type === 'object'
          ? 'object'
          : lb4Type === 'array'
            ? 'any[]'
            : lb4Type;

  const lines = [];
  if (warn) lines.push(`  // TODO: ${warn}`);
  lines.push(`  @property({${opts.join(', ')}})`);
  lines.push(`  ${propName}${optional}: ${tsType};`);
  return lines.join('\n');
}

function generateModelFile(jsonName, def, warnings) {
  const className = toPascalCase(def.name || jsonName);
  const propNames = Object.keys(def.properties || {});
  const idProps = propNames.filter(p => def.properties[p].id === true);

  if (idProps.length > 1) {
    warnings.composite.push({name: className, ids: idProps});
  }
  if (idProps.length === 0) {
    warnings.noId.push(className);
  }

  const primaryIdProp = idProps[0]; // first id prop used as the TS-level id, even if composite

  const propertyBlocks = propNames
    .map(p =>
      generatePropertyDecorator(p, def.properties[p], p === primaryIdProp),
    )
    .join('\n\n');

  const settingsParts = [];
  if (def.name && def.name !== className)
    settingsParts.push(`name: '${def.name}'`);
  const pgTable = def.postgresql;
  let settingsStr = '';
  if (pgTable && (pgTable.schema || pgTable.table)) {
    settingsParts.push(
      `settings: {postgresql: {${pgTable.schema ? `schema: '${pgTable.schema}', ` : ''}${
        pgTable.table ? `table: '${pgTable.table}'` : ''
      }}}`,
    );
  }
  if (settingsParts.length) settingsStr = `{${settingsParts.join(', ')}}`;

  const compositeComment =
    idProps.length > 1
      ? `// WARNING: composite primary key in LB3 (${idProps.join(', ')}).\n` +
        `// DefaultCrudRepository only supports a single id. Using "${primaryIdProp}" as the\n` +
        `// TS/repository id below is almost certainly WRONG for this table -- see chat for\n` +
        `// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).\n`
      : '';

  return `${compositeComment}import {Entity, model, property} from '@loopback/repository';

@model(${settingsStr})
export class ${className} extends Entity {
${propertyBlocks}

  constructor(data?: Partial<${className}>) {
    super(data);
  }
}
`;
}

function generateRepositoryFile(className) {
  const {dataSourceClassName, dataSourceBindingKey, dataSourceImportPath} =
    CONFIG;
  return `import {DefaultCrudRepository} from '@loopback/repository';
import {inject} from '@loopback/core';
import {${dataSourceClassName}} from '${dataSourceImportPath}';
import {${className}} from '../models';

export class ${className}Repository extends DefaultCrudRepository<
  ${className},
  typeof ${className}.prototype.id
> {
  constructor(@inject('${dataSourceBindingKey}') dataSource: ${dataSourceClassName}) {
    super(${className}, dataSource);
  }
}
`;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
function main() {
  const files = fs
    .readdirSync(CONFIG.lb3ModelsDir)
    .filter(f => f.endsWith('.json'));

  fs.mkdirSync(CONFIG.outModelsDir, {recursive: true});
  fs.mkdirSync(CONFIG.outRepositoriesDir, {recursive: true});

  const warnings = {composite: [], noId: [], typeIssues: []};
  const controllerOnly = [];
  const generated = [];
  const skippedExisting = [];

  for (const file of files) {
    const fullPath = path.join(CONFIG.lb3ModelsDir, file);
    let def;
    try {
      def = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    } catch (e) {
      console.error(`FAILED to parse ${file}: ${e.message}`);
      continue;
    }

    const properties = def.properties || {};
    if (Object.keys(properties).length === 0) {
      controllerOnly.push(def.name || file);
      continue;
    }

    const className = toPascalCase(def.name || file.replace('.json', ''));
    const kebabName = toKebabCase(className);

    const modelPath = path.join(CONFIG.outModelsDir, `${kebabName}.model.ts`);
    const repoPath = path.join(
      CONFIG.outRepositoriesDir,
      `${kebabName}.repository.ts`,
    );

    if (fs.existsSync(modelPath)) {
      skippedExisting.push(
        `${kebabName}.model.ts (already exists, not overwritten)`,
      );
    } else {
      fs.writeFileSync(
        modelPath,
        generateModelFile(file.replace('.json', ''), def, warnings),
      );
      generated.push(modelPath);
    }

    const idProps = Object.keys(properties).filter(
      p => properties[p].id === true,
    );
    if (idProps.length === 1) {
      if (fs.existsSync(repoPath)) {
        skippedExisting.push(
          `${kebabName}.repository.ts (already exists, not overwritten)`,
        );
      } else {
        fs.writeFileSync(repoPath, generateRepositoryFile(className));
        generated.push(repoPath);
      }
    }
    // composite-key models: model written above, repository intentionally skipped
  }

  // ---- Summary ----
  console.log(`\n=== Conversion complete ===`);
  console.log(`Generated ${generated.length} file(s).\n`);

  if (skippedExisting.length) {
    console.log(`--- Skipped (file already exists -- not overwritten) ---`);
    skippedExisting.forEach(f => console.log(`  ${f}`));
    console.log('');
  }

  if (controllerOnly.length) {
    console.log(
      `--- Controller-only models (no properties, need hand-written Controller) ---`,
    );
    controllerOnly.forEach(n => console.log(`  ${n}`));
    console.log('');
  }

  if (warnings.composite.length) {
    console.log(`--- !! COMPOSITE PRIMARY KEYS -- resolve manually !! ---`);
    warnings.composite.forEach(w =>
      console.log(`  ${w.name}: [${w.ids.join(', ')}]`),
    );
    console.log('');
  }

  if (warnings.noId.length) {
    console.log(
      `--- Models with NO id property at all (check original JSON) ---`,
    );
    warnings.noId.forEach(n => console.log(`  ${n}`));
    console.log('');
  }

  console.log(`Next steps:`);
  console.log(`  1. Review the composite-key and controller-only lists above.`);
  console.log(
    `  2. Create/update src/models/index.ts and src/repositories/index.ts to export the new files.`,
  );
  console.log(`  3. Run "npm run build" and fix any type errors.`);
}

main();
