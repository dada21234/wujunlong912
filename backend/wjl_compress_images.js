// 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-16 | 大模型：Trae
// 批量压缩 frontend/images/ 下的 JPG，缩放到 400px 宽，质量 70%（jimp v1 API）
const path = require('path');
const fs = require('fs');
const { Jimp } = require('jimp');

const WJL_IMG_DIR = path.join(__dirname, '../frontend/images');
const WJL_TARGET_W = 400;
const WJL_QUALITY = 70;

async function wjl_compressAll() {
  const wjl_files = fs.readdirSync(WJL_IMG_DIR).filter(f => /\.(jpg|jpeg|png)$/i.test(f));
  console.log(`[wjl_compress] 发现 ${wjl_files.length} 张图片`);

  for (const wjl_file of wjl_files) {
    const wjl_src = path.join(WJL_IMG_DIR, wjl_file);
    const wjl_originalSize = fs.statSync(wjl_src).size;

    try {
      const wjl_img = await Jimp.read(wjl_src);
      if (wjl_img.width > WJL_TARGET_W) {
        wjl_img.resize({ w: WJL_TARGET_W });
      }
      // 新版 jimp v1: write 第二参数支持 { quality }
      await wjl_img.write(wjl_src, { quality: WJL_QUALITY });
      const wjl_newSize = fs.statSync(wjl_src).size;
      console.log(`  ${wjl_file}: ${(wjl_originalSize/1024).toFixed(0)}KB → ${(wjl_newSize/1024).toFixed(0)}KB (${wjl_img.width}x${wjl_img.height})`);
    } catch (wjl_err) {
      console.error(`  ${wjl_file}: 失败 - ${wjl_err.message}`);
    }
  }
  console.log('[wjl_compress] 完成');
}

wjl_compressAll();
