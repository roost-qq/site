const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const hasText = value => typeof value === 'string' && value.trim().length > 0;

// 只校验教程 §3 的 stdio 练习，不运行命令、加载扩展或回显输入的配置值。
export function checkManifest(text, directory, scopes) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return 'JSON 格式有误，请检查引号、逗号和括号。';
  }
  const problem = checkIdentity(data, directory) || checkProcess(data) || checkScopes(data, scopes);
  if (problem) return problem;
  return 'config' in data ? checkSecrets(data.config, 0) : '';
}

function checkIdentity(data, directory) {
  if (!isObject(data) || data.kind !== 'dsh-extension') return 'kind 必须是 dsh-extension。';
  if (typeof data.id !== 'string' || !/^[a-z][a-z0-9-]{1,31}$/.test(data.id)) {
    return 'id 需以小写字母开头，限 2–32 个小写字母、数字或横线。';
  }
  if (directory !== data.id || data.serverName !== data.id) return '目录名、id 和 serverName 需要一致。';
  if (!hasText(data.name) || !hasText(data.description)) return '请填写 name 和 description。';
  return '';
}

function isStringArray(value) {
  if (!Array.isArray(value)) return false;
  for (const item of value) if (typeof item !== 'string') return false;
  return true;
}

function checkProcess(data) {
  if ('env' in data) return '移除 env，环境变量由宿主注入。';
  if (data.transport !== 'stdio') return '这次练习使用 stdio。streamable-http 的回环地址要求见下文 §3.2。';
  if (!hasText(data.command)) return 'stdio 练习需要 command 和字符串数组 args。';
  if (!isStringArray(data.args)) return 'stdio 练习需要 command 和字符串数组 args。';
  return '';
}

function checkScopes(data, scopes) {
  if (!('scopes' in data)) return '';
  if (!isStringArray(data.scopes)) return 'scopes 必须是 API §5 所列权限组成的数组，注意没有 message:read。';
  if (!data.scopes.every(scope => scopes.includes(scope))) {
    return 'scopes 必须是 API §5 所列权限组成的数组，注意没有 message:read。';
  }
  return '';
}

function checkField(field, depth) {
  if (!isObject(field)) return '每个 config 字段都需要一份设置声明。';
  if (field.secret === true) {
    if (depth || field.type !== 'string') return '只有顶层 string 字段能标记 secret。';
    if ('default' in field) return 'secret 字段不能写 default，默认值会以明文下发到面板。';
  }
  return 'properties' in field ? checkSecrets(field.properties, depth + 1) : '';
}

function checkSecrets(config, depth) {
  if (!isObject(config) || depth > 2) return '请按 API §3.1 检查 config 对象与嵌套层数。';
  for (const field of Object.values(config)) {
    const error = checkField(field, depth);
    if (error) return error;
  }
  return '';
}
