# 命名、错误与日志

React 组件用 PascalCase，Hook 以 use 开头，前端字段用 camelCase。Go 包名用小写，导出标识符用 PascalCase。桥接字段显式指定 JSON 名称，例如 WorkID 对应 workId。生成绑定不手改。

业务错误包含稳定的 code、可展示的 message 和 retryable。Go 将底层错误转为业务错误，界面按错误码本地化，保存失败保留编辑内容。取消操作单独处理。

日志记录时间、级别、操作、请求标识、耗时和错误码。正常完成用 INFO，可恢复失败用 WARN，无法完成用 ERROR。禁止输出密钥、授权头、正文、批注、提示词和完整本地路径。
