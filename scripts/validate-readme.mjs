#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_FILES = [
  "README.md",
  "README-EN.md",
  "README-DE.md",
  "README-ES.md",
  "README-ID.md",
];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

/**
 * Find the matching closing backtick run of length `tickLen` starting at `startIdx`.
 * Returns the index of the closing run or -1 if unmatched on the line.
 */
function findClosingBackticks(str, startIdx, tickLen) {
  for (let i = startIdx; i < str.length; i++) {
    if (str[i] === "`") {
      let run = 1;
      while (i + run < str.length && str[i + run] === "`") {
        run++;
      }
      if (run === tickLen) {
        return i;
      }
      i += run - 1;
    }
  }
  return -1;
}

/**
 * Split a markdown table line into cells while ignoring escaped `\|`
 * and pipes inside inline code spans `` `...` ``.
 */
function splitTableRow(line) {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) {
    return null;
  }

  let i = trimmed[0] === "|" ? 1 : 0;
  const cells = [];
  let current = "";
  let codeFenceLen = 0;

  while (i < trimmed.length) {
    const ch = trimmed[i];

    if (ch === "\\" && i + 1 < trimmed.length) {
      if (codeFenceLen === 0 || trimmed[i + 1] === "|") {
        current += ch + trimmed[i + 1];
        i += 2;
        continue;
      }
    }

    if (ch === "`") {
      let run = 1;
      while (i + run < trimmed.length && trimmed[i + run] === "`") {
        run++;
      }
      if (codeFenceLen === 0) {
        if (findClosingBackticks(trimmed, i + run, run) !== -1) {
          codeFenceLen = run;
        }
      } else if (run === codeFenceLen) {
        codeFenceLen = 0;
      }
      current += trimmed.slice(i, i + run);
      i += run;
      continue;
    }

    if (ch === "|" && codeFenceLen === 0) {
      if (i === trimmed.length - 1) {
        cells.push(current);
        return cells;
      }
      cells.push(current);
      current = "";
      i++;
      continue;
    }

    current += ch;
    i++;
  }

  cells.push(current);
  return cells;
}

/**
 * Check if a row is a valid GFM table separator (e.g. `| --- | :--- | ---: |`).
 */
function isSeparatorRow(cells) {
  if (!cells || cells.length === 0) {
    return false;
  }
  return cells.every((cell) => /^:?-{1,}:?$/.test(cell.trim()));
}

/**
 * Remove matched inline code spans `` `...` `` so prose examples inside backticks
 * (e.g. `[env.<name>]`) are not mistaken for broken markdown links.
 */
function stripInlineCode(text) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    if (text[i] === "`") {
      let run = 1;
      while (i + run < text.length && text[i + run] === "`") {
        run++;
      }
      const closeIdx = findClosingBackticks(text, i + run, run);
      if (closeIdx !== -1) {
        i = closeIdx + run;
        continue;
      }
      out += text.slice(i, i + run);
      i += run;
      continue;
    }
    out += text[i];
    i++;
  }
  return out;
}

/**
 * Parse markdown links `[text](target)` supporting `<...>` targets and balanced
 * parentheses in URLs. Detects malformed bracket/paren link constructs.
 */
function inspectMarkdownLinks(rawText) {
  const text = stripInlineCode(rawText);
  const links = [];
  const syntaxErrors = [];
  let i = 0;

  while (i < text.length) {
    const ch = text[i];
    if (ch === "\\" && i + 1 < text.length) {
      i += 2;
      continue;
    }

    if (ch === "[") {
      // Find matching `]`
      let j = i + 1;
      let depth = 1;
      while (j < text.length && depth > 0) {
        if (text[j] === "\\" && j + 1 < text.length) {
          j += 2;
          continue;
        }
        if (text[j] === "[") depth++;
        else if (text[j] === "]") depth--;
        j++;
      }
      if (depth !== 0) {
        syntaxErrors.push("unclosed '[' in markdown link");
        break;
      }

      const label = text.slice(i + 1, j - 1);
      // Check for space between `]` and `(` e.g. `[name] (https://...)`
      let k = j;
      while (k < text.length && text[k] === " ") {
        k++;
      }
      if (k > j && k < text.length && text[k] === "(") {
        syntaxErrors.push(`unexpected space between ']' and '(' in "[${label}] (...)"`);
        i = k + 1;
        continue;
      }

      if (j < text.length && text[j] === "(") {
        let p = j + 1;
        let parenDepth = 1;
        while (p < text.length && parenDepth > 0) {
          if (text[p] === "\\" && p + 1 < text.length) {
            p += 2;
            continue;
          }
          if (text[p] === "(") parenDepth++;
          else if (text[p] === ")") parenDepth--;
          p++;
        }
        if (parenDepth !== 0) {
          syntaxErrors.push(`unclosed '(' in link for "${label}"`);
          break;
        }

        const rawTarget = text.slice(j + 1, p - 1).trim();
        links.push({ label, rawTarget });
        i = p;
        continue;
      }

      i = j;
      continue;
    }

    if (ch === "]") {
      if (i + 1 < text.length && text[i + 1] === "(") {
        syntaxErrors.push("stray '](' missing opening '['");
      } else {
        syntaxErrors.push("stray unmatched ']'");
      }
    }

    i++;
  }

  return { links, syntaxErrors };
}

/**
 * Validate and normalize an HTTP(S) URL target (allowing `<https://...>` wrapper).
 */
function validateHttpUrl(rawTarget) {
  let target = rawTarget.trim();
  if (!target) {
    return { valid: false, reason: "empty URL" };
  }

  if (target.startsWith("<") || target.endsWith(">")) {
    if (!(target.startsWith("<") && target.endsWith(">"))) {
      return { valid: false, reason: `unbalanced angle brackets in "${target}"` };
    }
    target = target.slice(1, -1).trim();
  }

  if (/\s/.test(target)) {
    return { valid: false, reason: `URL contains whitespace: "${target}"` };
  }

  if (!/^https?:\/\//i.test(target)) {
    return { valid: false, reason: `URL must use http(s):// scheme: "${target}"` };
  }

  try {
    const parsed = new URL(target);
    if (!parsed.hostname) {
      return { valid: false, reason: `URL missing hostname: "${target}"` };
    }
    return { valid: true, url: target };
  } catch {
    return { valid: false, reason: `invalid URL syntax: "${target}"` };
  }
}

/**
 * Validate the first cell (project name + link) and extract the project URL.
 */
function validateProjectCell(rawCell) {
  const cell = rawCell.trim();
  if (!cell) {
    return { valid: false, errors: ["empty project cell"] };
  }

  const { links, syntaxErrors } = inspectMarkdownLinks(cell);
  if (syntaxErrors.length > 0) {
    return { valid: false, errors: syntaxErrors };
  }

  if (links.length > 0) {
    const primary = links[0];
    if (!primary.label.trim()) {
      return { valid: false, errors: ["empty project name in markdown link"] };
    }
    const urlCheck = validateHttpUrl(primary.rawTarget);
    if (!urlCheck.valid) {
      return { valid: false, errors: [`invalid project link URL (${urlCheck.reason})`] };
    }
    // Validate any additional markdown links in the same cell
    for (let idx = 1; idx < links.length; idx++) {
      const extraCheck = validateHttpUrl(links[idx].rawTarget);
      if (!extraCheck.valid) {
        return { valid: false, errors: [`invalid secondary link URL (${extraCheck.reason})`] };
      }
    }
    return { valid: true, url: urlCheck.url, name: primary.label.trim() };
  }

  // Allow bare http(s):// or <http(s)://> in the first cell
  const bareMatch = cell.match(/^<?(https?:\/\/[^\s<>]+)>?$/i);
  if (bareMatch) {
    const urlCheck = validateHttpUrl(cell);
    if (!urlCheck.valid) {
      return { valid: false, errors: [urlCheck.reason] };
    }
    return { valid: true, url: urlCheck.url, name: urlCheck.url };
  }

  return {
    valid: false,
    errors: ["missing well-formed project link [text](https://...) or http(s)://"],
  };
}

/**
 * Validate non-project cells for broken markdown link syntax or unclosed `<https://...` URLs.
 */
function validateSecondaryCell(rawCell, colIndex) {
  const errors = [];
  const { links, syntaxErrors } = inspectMarkdownLinks(rawCell);
  for (const err of syntaxErrors) {
    errors.push(`column ${colIndex + 1}: ${err}`);
  }
  for (const link of links) {
    const urlCheck = validateHttpUrl(link.rawTarget);
    if (!urlCheck.valid) {
      errors.push(`column ${colIndex + 1}: ${urlCheck.reason}`);
    }
  }
  return errors;
}

/**
 * Parse and validate one README markdown file.
 */
function validateFile(filePath, displayName) {
  const result = {
    file: displayName,
    h2Sections: 0,
    tableSections: 0,
    tables: 0,
    entries: 0,
    errors: [],
    warnings: [],
  };

  if (!fs.existsSync(filePath)) {
    result.errors.push({ line: 0, section: "-", message: `file not found: ${displayName}` });
    return result;
  }

  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);

  let inFence = false;
  let fenceMarker = "";
  let currentSection = "(intro)";
  let currentSectionHasTable = false;
  let seenInSection = new Map();
  const seenInFile = new Map();

  let inTable = false;
  let expectedCols = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNum = i + 1;
    const trimmed = line.trim();

    // Handle fenced code blocks
    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (!inFence) {
        inFence = true;
        fenceMarker = marker;
        inTable = false;
        continue;
      }
      if (marker === fenceMarker) {
        inFence = false;
        fenceMarker = "";
        continue;
      }
    }
    if (inFence) {
      continue;
    }

    // Track `## ` headings (plus standalone `# Heading` such as upstream `# Scaffolding`,
    // ignoring the top HTML banner `# [<img ...]`).
    if (/^##\s+/.test(trimmed)) {
      currentSection = trimmed.replace(/^##\s+/, "").trim();
      result.h2Sections++;
      currentSectionHasTable = false;
      seenInSection = new Map();
      inTable = false;
      continue;
    }
    if (/^#\s+/.test(trimmed) && !/^#\s+\[<img/i.test(trimmed)) {
      currentSection = trimmed.replace(/^#\s+/, "").trim();
      currentSectionHasTable = false;
      seenInSection = new Map();
      inTable = false;
      continue;
    }

    if (trimmed === "") {
      inTable = false;
      continue;
    }

    if (!inTable) {
      if (trimmed.includes("|") && i + 1 < lines.length) {
        const headerCells = splitTableRow(line);
        const nextCells = splitTableRow(lines[i + 1]);
        if (headerCells && nextCells && isSeparatorRow(nextCells)) {
          if (!currentSectionHasTable) {
            result.tableSections++;
            currentSectionHasTable = true;
          }
          result.tables++;
          inTable = true;
          expectedCols = headerCells.length;
          if (headerCells.length !== nextCells.length) {
            result.errors.push({
              line: lineNum + 1,
              section: currentSection,
              message: `table separator has ${nextCells.length} column(s), expected ${headerCells.length} to match header`,
            });
          }
          i++; // Consume separator row
        }
      }
      continue;
    }

    // Inside a table: non-pipe lines terminate the table
    if (!trimmed.includes("|")) {
      inTable = false;
      continue;
    }

    const rowCells = splitTableRow(line);
    if (!rowCells) {
      inTable = false;
      continue;
    }

    result.entries++;

    if (rowCells.length !== expectedCols) {
      result.errors.push({
        line: lineNum,
        section: currentSection,
        message: `column count mismatch: got ${rowCells.length}, expected ${expectedCols}`,
      });
      continue;
    }

    const projectCheck = validateProjectCell(rowCells[0]);
    if (!projectCheck.valid) {
      for (const msg of projectCheck.errors) {
        result.errors.push({
          line: lineNum,
          section: currentSection,
          message: msg,
        });
      }
    } else {
      const url = projectCheck.url;
      if (seenInSection.has(url)) {
        result.warnings.push({
          type: "same-section-duplicate",
          line: lineNum,
          section: currentSection,
          message: `duplicate project URL in same section "${currentSection}": ${url} (first seen at line ${seenInSection.get(url)})`,
        });
      } else {
        seenInSection.set(url, lineNum);
      }

      if (seenInFile.has(url)) {
        const prev = seenInFile.get(url);
        if (prev.section !== currentSection) {
          result.warnings.push({
            type: "cross-section-duplicate",
            line: lineNum,
            section: currentSection,
            message: `cross-section duplicate project URL: ${url} (already in "${prev.section}" at line ${prev.line})`,
          });
        }
      } else {
        seenInFile.set(url, { line: lineNum, section: currentSection });
      }
    }

    for (let col = 1; col < rowCells.length; col++) {
      const colErrors = validateSecondaryCell(rowCells[col], col);
      for (const msg of colErrors) {
        result.errors.push({
          line: lineNum,
          section: currentSection,
          message: msg,
        });
      }
    }
  }

  return result;
}

function parseArgs(argv) {
  const options = {
    strict: false,
    stats: false,
    files: [],
  };

  for (const arg of argv) {
    if (arg === "--strict") {
      options.strict = true;
    } else if (arg === "--stats") {
      options.stats = true;
    } else if (arg === "-h" || arg === "--help") {
      console.log(
        "Usage: node scripts/validate-readme.mjs [--strict] [--stats] [files...]"
      );
      process.exit(0);
    } else if (arg.startsWith("-")) {
      console.error(`Unknown flag: ${arg}`);
      process.exit(2);
    } else {
      options.files.push(arg);
    }
  }

  return options;
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const targets = options.files.length > 0 ? options.files : DEFAULT_FILES;

  let totalSections = 0;
  let totalH2 = 0;
  let totalTables = 0;
  let totalEntries = 0;
  let totalErrors = 0;
  let totalWarnings = 0;

  const results = [];
  for (const target of targets) {
    const resolved = path.isAbsolute(target)
      ? target
      : options.files.length > 0
        ? path.resolve(process.cwd(), target)
        : path.resolve(REPO_ROOT, target);
    const displayName = options.files.length > 0 ? target : target;
    const res = validateFile(resolved, displayName);
    results.push(res);

    totalSections += res.tableSections;
    totalH2 += res.h2Sections;
    totalTables += res.tables;
    totalEntries += res.entries;
    totalErrors += res.errors.length;
    totalWarnings += res.warnings.length;
  }

  for (const res of results) {
    if (options.stats) {
      console.log(
        `[STATS] ${res.file}: ${res.tableSections} table sections (${res.h2Sections} ## headings, ${res.tables} tables), ${res.entries} entries, ${res.warnings.length} warnings, ${res.errors.length} errors`
      );
    }

    for (const warn of res.warnings) {
      console.warn(
        `[WARN:${warn.type}] ${res.file}:${warn.line} (${warn.section}) - ${warn.message}`
      );
    }

    for (const err of res.errors) {
      console.error(
        `[ERROR] ${res.file}:${err.line} (${err.section}) - ${err.message}`
      );
    }
  }

  console.log(
    `Summary: ${results.length} files, ${totalSections} table sections (${totalH2} ## headings, ${totalTables} tables), ${totalEntries} entries, ${totalWarnings} warnings, ${totalErrors} errors`
  );

  if (options.strict && totalErrors > 0) {
    process.exit(1);
  }
}

main();
