// Worker 内已经通过 importScripts 加载了 /vendor/typescript.js，
// 这里复用其挂载到 worker 全局作用域上的 TypeScript，避免把编译器重复打进每个 Worker。
const ts = self.ts;

module.exports = {
  ...ts,
  // flowgen 使用 Node 版 createCompilerHost（依赖 fs），Worker 中改为纯内存实现
  createCompilerHost: () => ({
    getSourceFile: (fileName, languageVersion) =>
      ts.createSourceFile(fileName, "", languageVersion, true),
    getDefaultLibFileName: () => "lib.d.ts",
    writeFile: () => {},
    getCurrentDirectory: () => "",
    getDirectories: () => [],
    fileExists: () => false,
    readFile: () => "",
    getCanonicalFileName: fileName => fileName,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n"
  })
};
