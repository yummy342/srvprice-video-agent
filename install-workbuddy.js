#!/usr/bin/env node
'use strict';

/* 快速安装到 WorkBuddy：
   1) 复制 skill 到 %USERPROFILE%\.workbuddy\skills\srvprice-video
   2) 把 srvprice-video MCP server 合并到 %USERPROFILE%\.workbuddy\.mcp.json（保留原有，写前备份）
   用法：node install-workbuddy.js [--home <dir>] [--dry-run]
*/

const fs = require('fs');
const os = require('os');
const path = require('path');

const args = process.argv.slice(2);
function flag(name, dft) {
  const i = args.indexOf('--' + name);
  return i >= 0 && args[i + 1] != null ? args[i + 1] : dft;
}
const dryRun = args.includes('--dry-run');
const bundleRoot = __dirname;
const wbHome = path.resolve(flag('home', process.env.WORKBUDDY_HOME || path.join(os.homedir(), '.workbuddy')));
const skillSrc = path.join(bundleRoot, 'skills', 'srvprice-video');
const skillDst = path.join(wbHome, 'skills', 'srvprice-video');
const mcpServer = path.join(bundleRoot, 'app', 'bin', 'srvprice-video-mcp.js').replace(/\\/g, '/');
const mcpFile = path.join(wbHome, '.mcp.json');

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, ent.name);
    const d = path.join(dst, ent.name);
    if (ent.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function main() {
  if (!fs.existsSync(skillSrc)) throw new Error('skill 源目录不存在：' + skillSrc);
  if (!fs.existsSync(mcpServer)) throw new Error('MCP server 不存在：' + mcpServer);
  if (dryRun) {
    console.log(JSON.stringify({ ok: true, dry_run: true, wbHome, skillDst, mcpFile, mcpServer }, null, 2));
    return;
  }
  // 1) skill + agent 说明 + bundle 路径
  copyDir(skillSrc, skillDst);
  fs.copyFileSync(path.join(bundleRoot, 'AGENT_START_HERE.md'), path.join(skillDst, 'AGENT_START_HERE.md'));
  fs.writeFileSync(path.join(skillDst, 'bundle-path.txt'), bundleRoot + '\n', 'utf8');

  // 2) 合并 .mcp.json
  fs.mkdirSync(wbHome, { recursive: true });
  let cfg = { mcpServers: {} };
  if (fs.existsSync(mcpFile)) {
    const raw = fs.readFileSync(mcpFile, 'utf8');
    try {
      const parsed = JSON.parse(raw.replace(/^﻿/, ''));
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('top-level must be object');
      cfg = parsed;
    } catch (_) {
      throw new Error('.mcp.json 不是合法的对象 JSON，未修改：' + mcpFile);
    }
    if (!cfg.mcpServers || typeof cfg.mcpServers !== 'object') cfg.mcpServers = {};
    const bak = mcpFile + '.bak-' + Date.now();
    fs.copyFileSync(mcpFile, bak);
    console.log('backup: ' + bak);
  }
  cfg.mcpServers['srvprice-video'] = {
    type: 'stdio',
    command: 'node',
    args: [mcpServer],
    description: '视频多账号发布（本地弹窗选 账号×平台）',
  };
  const tmp = mcpFile + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, mcpFile);
  console.log(JSON.stringify({ ok: true, wbHome, skillDst, mcpFile, mcpServer, note: '重载/重启 WorkBuddy 后生效' }, null, 2));
}

try { main(); } catch (e) { console.error(String((e && e.message) || e)); process.exit(1); }
