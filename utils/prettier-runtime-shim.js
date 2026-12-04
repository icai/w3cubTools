// Worker 中没有 Node 环境，flowgen 的 beautify 通过 prettier 主入口动态加载解析器会失败，
// 这里改用 standalone 版本并显式注册解析器。
const prettier = require("prettier/standalone");
const babelParser = require("prettier/parser-babylon");

module.exports = {
  ...prettier,
  format(source, options) {
    return prettier.format(source, {
      ...options,
      plugins: [babelParser]
    });
  }
};
