import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function loadTypeScript() {
  const roots = [process.cwd(), path.resolve(process.cwd(), 'frontend')];
  for (const root of roots) {
    try {
      return require(require.resolve('typescript', { paths: [root] }));
    } catch {
      // 尝试下一个可能的项目依赖目录。
    }
  }
  throw new Error('TypeScript is required by the LiorUI component tagger.');
}

const ts = loadTypeScript();

const reactBuiltinNames = new Set(['Fragment', 'Suspense', 'StrictMode', 'Profiler', 'Activity', 'ViewTransition']);
const skippedMemberSuffixes = new Set([...reactBuiltinNames, 'Provider', 'Consumer']);

function escapeAttribute(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function cleanModuleId(id) {
  return id.split('?')[0];
}

function relativeModulePath(id, root) {
  const cleanId = cleanModuleId(id);
  const absoluteId = path.isAbsolute(cleanId) ? cleanId : path.resolve(root, cleanId);
  const relativeId = path.relative(root, absoluteId) || path.basename(absoluteId);
  return relativeId.split(path.sep).join('/');
}

function isCreateContextCall(initializer) {
  if (!initializer || !ts.isCallExpression(initializer)) return false;
  const expr = initializer.expression;
  if (ts.isIdentifier(expr)) return expr.text === 'createContext';
  if (ts.isPropertyAccessExpression(expr)) return expr.name.text === 'createContext';
  return false;
}

function collectSkippedComponents(sourceFile) {
  const skipped = new Set(reactBuiltinNames);
  for (const node of sourceFile.statements) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier) && node.moduleSpecifier.text === 'react') {
      const clause = node.importClause;
      if (clause && !clause.isTypeOnly && clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
        for (const specifier of clause.namedBindings.elements) {
          if (specifier.isTypeOnly) continue;
          const importedName = specifier.propertyName?.text ?? specifier.name.text;
          if (reactBuiltinNames.has(importedName)) {
            skipped.add(specifier.name.text);
          }
        }
      }
      continue;
    }
    if (ts.isVariableStatement(node)) {
      for (const decl of node.declarationList.declarations) {
        if (ts.isIdentifier(decl.name) && isCreateContextCall(decl.initializer)) {
          skipped.add(decl.name.text);
        }
      }
    }
  }
  return skipped;
}

function collectBindingNames(bindingName, targetSet) {
  if (!bindingName) return;
  if (ts.isIdentifier(bindingName)) {
    targetSet.add(bindingName.text);
    return;
  }
  if (ts.isObjectBindingPattern(bindingName) || ts.isArrayBindingPattern(bindingName)) {
    for (const element of bindingName.elements) {
      if (ts.isBindingElement(element)) {
        collectBindingNames(element.name, targetSet);
      }
    }
  }
}

function hasLiorUIMarker(node, sourceFile) {
  return node.attributes.properties.some((property) => {
    if (!ts.isJsxAttribute(property)) return false;
    const name = property.name.getText(sourceFile);
    return name === 'data-liorui-id' || name === 'data-liorui-source' || name === 'data-liorui-fallback-source';
  });
}

function isSkippedTag(tagNameNode, skippedComponents) {
  if (ts.isIdentifier(tagNameNode)) {
    return skippedComponents.has(tagNameNode.text);
  }
  if (ts.isPropertyAccessExpression(tagNameNode)) {
    return skippedMemberSuffixes.has(tagNameNode.name.text);
  }
  return false;
}

/**
 * 为 JSX 元素写入源码定位信息，供 LiorUI 预览检查器执行局部编辑。
 */
export function transformLiorUIComponents(source, id, root = process.cwd()) {
  const sourceFile = ts.createSourceFile(id, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const skippedComponents = collectSkippedComponents(sourceFile);
  const insertions = [];
  const modulePath = relativeModulePath(id, root);

  function visit(node, localDynamicTags, insideFunction) {
    let nextScope = localDynamicTags;
    let nextInsideFunction = insideFunction;

    if (ts.isFunctionLike(node)) {
      nextScope = new Set(localDynamicTags);
      nextInsideFunction = true;
      for (const param of node.parameters ?? []) {
        collectBindingNames(param.name, nextScope);
      }
    } else if (
      insideFunction &&
      ts.isVariableDeclaration(node) &&
      !isCreateContextCall(node.initializer) &&
      !(node.initializer && ts.isFunctionLike(node.initializer))
    ) {
      collectBindingNames(node.name, nextScope);
    }

    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      if (!isSkippedTag(node.tagName, skippedComponents) && !hasLiorUIMarker(node, sourceFile)) {
        const start = node.getStart(sourceFile);
        const location = sourceFile.getLineAndCharacterOfPosition(start);
        const tagName = node.tagName.getText(sourceFile);
        const sourceId = `${modulePath}:${location.line + 1}:${location.character + 1}`;
        const isDynamicLocal =
          ts.isIdentifier(node.tagName) &&
          /^[A-Z]/.test(node.tagName.text) &&
          nextScope.has(node.tagName.text);

        const attributes = isDynamicLocal
          ? `data-liorui-fallback-source="${escapeAttribute(sourceId)}" data-liorui-fallback-tag="${escapeAttribute(tagName)}"`
          : `data-liorui-id="${escapeAttribute(sourceId)}" data-liorui-name="${escapeAttribute(tagName)}"`;

        const hasSpread = node.attributes.properties.some((property) => ts.isJsxSpreadAttribute(property));
        if (hasSpread && node.attributes.properties.length > 0) {
          // 置于展开属性之前，确保 shadcn 等透传组件不会覆盖调用方页面位置。
          insertions.push({
            insertionPoint: node.attributes.properties[0].getStart(sourceFile),
            attributes: `${attributes} `,
          });
        } else {
          const insertionPoint = source[node.end - 2] === '/' ? node.end - 2 : node.end - 1;
          insertions.push({
            insertionPoint,
            attributes: ` ${attributes}`,
          });
        }
      }
    }

    ts.forEachChild(node, (child) => visit(child, nextScope, nextInsideFunction));
  }

  visit(sourceFile, new Set(), false);

  if (insertions.length === 0) return source;

  return insertions
    .sort((left, right) => right.insertionPoint - left.insertionPoint)
    .reduce((result, insertion) => {
      return result.slice(0, insertion.insertionPoint) + insertion.attributes + result.slice(insertion.insertionPoint);
    }, source);
}

export default function lioruiComponentTagger() {
  let root = process.cwd();

  return {
    name: 'vite-plugin-liorui-component-tagger',
    // 必须在 React 插件把 JSX 转换为 JavaScript 之前注入标记。
    enforce: 'pre',
    configResolved(config) {
      root = config.root;
    },
    transform(code, id) {
      const moduleId = cleanModuleId(id);
      if (!/\.(jsx|tsx)$/i.test(moduleId) || moduleId.includes(`${path.sep}node_modules${path.sep}`)) {
        return null;
      }

      const transformed = transformLiorUIComponents(code, moduleId, root);
      return transformed === code ? null : { code: transformed, map: null };
    },
  };
}
