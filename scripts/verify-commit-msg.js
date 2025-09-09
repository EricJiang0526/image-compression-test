/*
 * @Author: chenjunru
 * @Date: 2025-02-10 16:51:42
 * @LastEditTime: 2025-02-11 10:54:12
 * @LastEditors: chenjunru
 * @Description: Do not Edit
 */
const msg = require('fs').readFileSync(process.argv[2], 'utf-8').trim();

const commitRE = /^(Merge.*|\[(需求号|bug号|story编号)\s?\d+\]\s.{1,50})$/i;
if (!commitRE.test(msg)) {
	console.error(
		`ERROR invalid commit message format.\n\n
        Proper commit message format is required for automated changelog generation. Examples:\n\n
        You can also use commit message: [需求号XXXX/bug号xxxx/story编号xxxx]【项目名称/模块名称】新增/修改/修复xxxx功能/需求\n`
	);
	process.exit(1);
}
