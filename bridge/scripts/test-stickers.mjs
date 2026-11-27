// sticker 退役面断言（2026-11-28 全量退役：表情包只读镜像已迁移 memory-mcp）：
// 1) sticker-lib.js 已物理删除
// 2) bridge.js 不再有任何 sticker 逻辑（同步/本地库/prompt 注入/认知推送/API）
// 3) config.json/config.example.json 无 sticker 块与已退役工具 flag
// 4) actions manifest 无 sticker 动作
// 防复活测试：任何 sticker 链路回潮都会在此失败。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

let pass = 0;
let fail = 0;
function ok(cond, name) {
  if (cond) { pass += 1; console.log(`  ✅ ${name}`); }
  else { fail += 1; console.error(`  ❌ ${name}`); }
}

console.log('## sticker-lib 物理删除');
ok(!fs.existsSync(path.join(ROOT, 'src', 'chat', 'sticker-lib.js')), 'src/chat/sticker-lib.js 不存在');

console.log('## bridge 退役面（逻辑/路由/配置不得存在）');
{
  const bridge = fs.readFileSync(path.join(ROOT, 'src', 'bridge.js'), 'utf8');
  // 运行逻辑：同步/本地库/认知推送/prompt 注入
  for (const s of ['syncStickerLibrary', 'stickerEntries', 'stickerStoreWritable', 'STICKER_FILE',
    'mergeStickerLibrary', 'buildStickerContext', 'buildStickerStrategyHint', 'buildMediaCognitionPayload',
    'pushMediaCognition', 'migrateStickersToMemory', 'MEDIA_MCP_URL', 'stickerCollectTimes']) {
    ok(!bridge.includes(s), `bridge 不再包含 ${s}`);
  }
  // 路由注册（注释里的退役说明允许保留提及）
  for (const r of ['/api/stickers', '/api/socialV2/sticker-list', '/api/socialV2/sticker-image', '/api/socialV2/sticker-note', '/api/socialV2/send-sticker', '/api/socialV2/sticker-remark', '/api/socialV2/collect-sticker']) {
    ok(!bridge.includes(`url.pathname === '${r}'`) && !bridge.includes(`url.pathname.startsWith('${r}`),
      `bridge 不再注册 ${r}`);
  }
  // 配置面：默认块/深合并/归一化段
  ok(!/socialV2\.sticker\s*=/.test(bridge), 'bridge 不再深度合并 socialV2.sticker');
  ok(!bridge.includes('cfg.socialV2?.sticker'), 'bridge 不再读取 socialV2.sticker');
  // 借用配置新位置
  ok(bridge.includes('socialV2?.media?.fileRoots'), '图片发送白名单走 socialV2.media.fileRoots');
  // 会话级批量窗口补写（面板保存全量生效）
  ok(bridge.includes('batchWindowMs` 已同步到') || bridge.includes('已同步到'), '面板保存后 batchWindowMs 全量补写会话');
}

console.log('## 配置文件');
for (const name of ['config.json', 'config.example.json']) {
  const p = path.join(ROOT, name);
  if (!fs.existsSync(p)) continue;
  try {
    const cfg = JSON.parse(fs.readFileSync(p, 'utf8'));
    const tools = cfg.socialV2?.tools ?? {};
    for (const flag of ['listStickers', 'getStickerImage', 'sendSticker', 'stickerNote', 'collectSticker', 'setStickerRemark']) {
      ok(!(flag in tools), `${name} tools 不再包含已退役 flag ${flag}`);
    }
    ok(!('sticker' in (cfg.socialV2 ?? {})), `${name} socialV2 不再包含 sticker 块`);
    ok(!('contextWindow' in (cfg.socialV2?.context ?? {})), `${name} context 不再包含死参数 contextWindow`);
    ok(!('noActionLimit' in (cfg.socialV2?.wake ?? {})), `${name} wake 不再包含死参数 noActionLimit`);
    ok(!('maxWakeConfigReminders' in (cfg.socialV2?.wake ?? {})), `${name} wake 不再包含死参数 maxWakeConfigReminders`);
  } catch (e) {
    ok(false, `${name} 解析失败: ${e.message}`);
  }
}

console.log('## actions manifest');
{
  const manifestPath = path.join(ROOT, 'src', 'gateway', 'actions-manifest.json');
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const types = new Set(manifest.actions.map((a) => a.type));
    for (const t of ['send_sticker', 'list_stickers', 'get_sticker_image', 'get_self_image', 'collect_sticker', 'sticker_note', 'set_sticker_remark']) {
      ok(!types.has(t), `清单不再包含 ${t}`);
    }
  } else {
    console.log('  （清单文件不存在，跳过）');
  }
}

console.log(`\n结果：${pass} 通过，${fail} 失败`);
if (fail > 0) process.exit(1);
