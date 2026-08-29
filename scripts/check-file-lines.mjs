#!/usr/bin/env node
// 계획 §8: src와 tests의 TS·TSX·CSS 파일은 각각 500줄 미만이어야 한다.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = process.cwd();
const scanDirs = ["src", "tests"];
const targetExtensions = new Set([".ts", ".tsx", ".css"]);
const limit = 500;

function collectFiles(dir) {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...collectFiles(fullPath));
    } else if (targetExtensions.has(entry.name.slice(entry.name.lastIndexOf(".")))) {
      found.push(fullPath);
    }
  }
  return found;
}

const violations = [];
for (const dir of scanDirs) {
  const absDir = join(root, dir);
  try {
    statSync(absDir);
  } catch {
    continue;
  }
  for (const file of collectFiles(absDir)) {
    const lineCount = readFileSync(file, "utf8").split("\n").length;
    if (lineCount >= limit) {
      violations.push({ file: relative(root, file).split(sep).join("/"), lineCount });
    }
  }
}

if (violations.length > 0) {
  console.error("500줄 이상인 파일이 있습니다:");
  for (const { file, lineCount } of violations) {
    console.error(`  ${file}: ${lineCount}줄`);
  }
  process.exit(1);
}

console.log("파일 줄 수 검사 통과: 500줄 이상인 TS·TSX·CSS 파일이 없습니다.");
