// Auto annotation diagrams for multiline Python code blocks.
// Mirror of the workbench module app/workbench/code_annot.py
// (agent-starter): same judgement, same wording, same colors and
// structure. Keep the two in sync -- change one, change the other.
//
// A diagram is generated only when it teaches something: multiline
// Python with at least two recognisable constructs and at least one
// core construct (route, model class, dependency, parameter marker,
// ...). Terminal output, JSON responses, directory trees, pure
// import lists and one-line fragments get no diagram.
//
// The diagram excerpts the key lines only (never a full duplicate of
// a long block), boxes the exact fragment in a dashed border, and
// the legend explains each fragment from what is actually in the
// code (path, method, parameter names, constraints, status code).
//
// CSS variables: the blog has no --font-code/--code-bg/--border/
// --muted, so blog equivalents are used (--front-soft-bg,
// --front-border, --front-text-muted, JetBrains Mono stack).

const COLORS = ['#3b82f6', '#22c55e', '#f97316', '#a855f7', '#ec4899']
const RGBA = [
  'rgba(59,130,246,.16)', 'rgba(34,197,94,.16)',
  'rgba(249,115,22,.16)', 'rgba(168,85,247,.16)',
  'rgba(236,72,153,.16)'
]

const MODULE_NOTES = {
  fastapi: 'FastAPI 框架本身：应用、路由、参数声明都从这里来',
  pydantic: 'Pydantic 数据校验：模型字段的类型与约束靠它检查',
  typing: '类型标注工具，告诉 FastAPI 参数应该是什么类型',
  typing_extensions: '类型标注工具，告诉 FastAPI 参数应该是什么类型',
  annotated_types: '给类型附加数值范围等校验约束',
  sqlmodel: 'SQLModel：Pydantic 模型与数据库表合二为一',
  sqlalchemy: 'SQLAlchemy 数据库工具包',
  starlette: 'Starlette：FastAPI 底层的 ASGI 工具集',
  datetime: '日期时间类型，FastAPI 会自动解析与序列化',
  enum: '枚举类型，把取值限制在固定几个选项里',
  pathlib: '路径处理，比拼字符串路径更可靠',
  asyncio: '异步并发工具（sleep、gather 等）',
  json: 'JSON 编解码',
  os: '读取环境变量等操作系统信息',
  sys: '解释器信息与命令行参数'
}

const MARKER_NOTES = {
  Query: '查询参数（URL 里 ? 后面的部分）',
  Path: '路径参数（URL 路径里占位的那一段）',
  Body: '请求体参数（POST/PUT 时 JSON 里传）',
  Header: '请求头参数',
  Cookie: 'Cookie 参数',
  Form: '表单字段（application/x-www-form-urlencoded）',
  File: '上传文件参数',
  Field: '字段约束（默认值、范围、长度等校验）'
}

const CONSTRAINT_NOTES = {
  gt: '必须大于', ge: '必须大于等于',
  lt: '必须小于', le: '必须小于等于',
  min_length: '最短长度', max_length: '最长长度',
  pattern: '必须匹配正则', alias: '对外别名',
  default: '默认值', default_factory: '默认生成函数',
  title: '文档标题', description: '文档说明',
  example: '文档示例', examples: '文档示例',
  deprecated: '已弃用标记'
}

const escapeHtml = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#x27;')

function balanced(text, start) {
  // Substring from start through the matching close paren.
  let depth = 0
  let quote = ''
  for (let i = start; i < text.length; i++) {
    const ch = text[i]
    if (quote) {
      if (ch === quote && text[i - 1] !== '\\') quote = ''
      continue
    }
    if (ch === '"' || ch === "'") quote = ch
    else if ('([{'.includes(ch)) depth++
    else if (')]}'.includes(ch)) {
      depth--
      if (depth === 0) return text.slice(start, i + 1)
    }
  }
  return text.slice(start)
}

function kwargs(text) {
  const out = {}
  for (const m of text.matchAll(/(\w+)\s*=\s*([^,()]+(?:\([^)]*\))?)/g)) {
    out[m[1]] = m[2].trim()
  }
  return out
}

function constraints(args) {
  const notes = []
  const kw = kwargs(args)
  for (const [key, label] of Object.entries(CONSTRAINT_NOTES)) {
    if (key in kw) notes.push(`${label} \`${kw[key]}\``)
  }
  if (args.split(',')[0].includes('...')) {
    notes.push('`...` 表示必填，不传会返回 422')
  }
  return notes.join('；')
}

function analyze(code) {
  const lines = code.split('\n')
  const points = []
  let inDoc = false
  let prevRoute = false
  let seenClass = false

  for (let idx = 0; idx < lines.length; idx++) {
    const raw = lines[idx]
    const s = raw.trim()
    if (!s) continue
    if (s.startsWith('"""') || s.startsWith("'''")) {
      if (s.split(s.slice(0, 3)).length - 1 < 2 || s.length === 3) {
        inDoc = !inDoc
      }
      continue
    }
    if (inDoc || s.startsWith('#')) continue

    const add = (cat, prio, fragment, explain) => {
      fragment = fragment.trim()
      if (fragment.length > 72) fragment = fragment.slice(0, 69).trimEnd() + '…'
      points.push({ line: idx, cat, prio, fragment, explain })
    }

    const route = s.match(
      /^@(\w+)\.(get|post|put|patch|delete|head|options|websocket)\s*\((.*)/)
    if (route) {
      const [, obj, method, args] = route
      const pathM = args.match(/["']([^"']*)["']/)
      const path = pathM ? pathM[1] : ''
      const kw = kwargs(args)
      const extra = []
      if ('response_model' in kw) {
        extra.push(
          `\`response_model=${kw.response_model}\` 控制返回` +
          '结构，多余字段会被过滤掉')
      }
      if ('status_code' in kw) {
        extra.push(`成功时默认返回状态码 \`${kw.status_code}\``)
      }
      if ('tags' in kw) extra.push(`\`tags\` 把接口归到文档分组 ${kw.tags}`)
      if ('deprecated' in kw) extra.push('`deprecated` 在文档里标记为已弃用')
      if ('dependencies' in kw) {
        extra.push('`dependencies` 是只执行不取值的依赖（如权限检查）')
      }
      let explain
      if (method === 'websocket') {
        explain = `WebSocket 端点 \`${path}\`：客户端连上后保持长连接双向收发消息`
      } else {
        const cap = method[0].toUpperCase() + method.slice(1)
        explain =
          `路径操作装饰器：把下面函数绑到 ` +
          `\`${method.toUpperCase()} ${path}\`，请求命中时调用它` +
          `（类似 Spring 的 \`@${cap}Mapping\`）`
      }
      if (extra.length) explain += '；' + extra.join('；')
      const frag = path ? `@${obj}.${method}("${path}")` : balanced(s, 0)
      add('route', 100, frag, explain)
      prevRoute = true
      continue
    }

    const deco = s.match(/^@([\w.]+)/)
    if (deco && !route) {
      const name = deco[1]
      const notes = {
        asynccontextmanager: '把 async 生成器变成异步上下文' +
          '管理器，`yield` 前是启动逻辑、后是关闭清理',
        field_validator: '字段级自定义校验：字段赋值时' +
          '先过这个函数，不合格抛 `ValueError`',
        model_validator: '模型级校验：所有字段都填完后' +
          '整体检查（如两个字段不能同时为空）',
        computed_field: '计算字段：不存数据，序列化时' +
          '现算并出现在返回 JSON 里',
        property: '把方法当属性访问，调用时不加括号',
        staticmethod: '静态方法，不依赖实例状态，用类名直接调用',
        classmethod: '类方法，第一个参数是类本身 `cls`',
        dataclass: '数据类：自动生成 `__init__`、`__repr__` 等样板代码'
      }
      if (name.endsWith('middleware')) {
        add('deco', 80, s.split('(')[0],
          '中间件：在每个请求进出时都执行一遍（记录耗时、加响应头等）')
      } else if (name.endsWith('on_event')) {
        add('deco', 70, balanced(s, 0),
          '应用启动/关闭事件（新写法推荐 lifespan）')
      } else if (name in notes) {
        add('deco', 75, '@' + name, notes[name])
      } else {
        add('deco', 70, '@' + name,
          `装饰器：把下面函数传给 \`${name}\`，` +
          '用它返回的包装函数替换原函数，调用时先走包装逻辑')
      }
      prevRoute = false
      continue
    }

    const cls = s.match(/^class\s+(\w+)\s*(?:\(([^)]*)\))?\s*:/)
    if (cls) {
      const name = cls[1]
      const bases = cls[2] || ''
      seenClass = true
      let explain
      if (bases.includes('BaseModel')) {
        explain = `数据模型 \`${name}\`：字段自动做类型校验与` +
          '转换，类似 Java 的 DTO，但校验是内置的'
      } else if (bases.includes('SQLModel') && bases.includes('table=True')) {
        explain = `数据库表模型 \`${name}\`：既是校验模型，也对应一张真实的表`
      } else if (bases.includes('SQLModel')) {
        explain = `SQLModel 模型 \`${name}\`（未加 table=True，` +
          '只做数据校验不建表）'
      } else if (bases.includes('BaseSettings')) {
        explain = `配置模型 \`${name}\`：字段自动从环境变量/.env 读取并校验类型`
      } else if (bases.includes('Enum')) {
        explain = `枚举 \`${name}\`：取值只能是下面列出的几个，传别的值会 422`
      } else if (bases) {
        explain = `定义类 \`${name}\`，继承 \`${bases}\``
      } else {
        explain = `定义类 \`${name}\``
      }
      add('class', 90, s.replace(/:+$/, ''), explain)
      prevRoute = false
      continue
    }

    const fn = s.match(/^(async\s+)?def\s+(\w+)\s*\((.*)/)
    if (fn) {
      const [, isAsync, name, rest] = fn
      let sig = rest
      let j = idx
      while (!sig.includes(')') && j + 1 < lines.length) {
        j++
        sig += ' ' + lines[j].trim()
      }
      const params = sig.split(')')[0]
      const names = []
      const parts = []
      let depth = 0
      let cur = ''
      for (const ch of params) {
        if ('([{'.includes(ch)) depth++
        else if (')]}'.includes(ch)) depth--
        if (ch === ',' && depth === 0) {
          parts.push(cur); cur = ''
        } else cur += ch
      }
      parts.push(cur)
      for (let part of parts) {
        part = part.trim()
        if (!part || ['self', 'cls', '/', '*'].includes(part)) continue
        const pname = part.split(/[:=]/)[0].trim().replace(/^\*+/, '')
        if (pname) names.push(pname)
      }
      const frag = `${isAsync ? 'async ' : ''}def ${name}(` +
        (names.length ? names.join(', ') + ')' : ')')
      let explain
      if (prevRoute) {
        explain = '路径操作函数：请求命中上面的装饰器时执行'
        if (names.length) {
          explain += '；参数 `' + names.slice(0, 5).join('`、`') +
            '` 由 FastAPI 按名称与类型判断来源（路径/查询/请求体）并自动校验'
        }
        if (isAsync) {
          explain += '；`async` 表示里面可以 `await` 而不阻塞其他请求'
        }
      } else if (name.startsWith('test_')) {
        explain = `测试函数 \`${name}\`：pytest 会自动收集运行`
      } else if (name === '__init__') {
        explain = '构造方法：创建实例时执行，初始化属性'
      } else if (name === 'lifespan') {
        explain = 'lifespan：`yield` 前是应用启动时执行，`yield` 后是关闭时清理'
      } else {
        explain = `定义函数 \`${name}\``
        if (names.length) explain += '，参数 `' + names.slice(0, 5).join('`、`') + '`'
        if (isAsync) explain += '；`async` 异步函数，调用要 `await`'
      }
      add('def', prevRoute ? 85 : 65, frag, explain)
      // Depends / parameter markers live in the signature:
      // they are the teaching point, do not lose them.
      for (const dm of sig.matchAll(
        /\b(Depends|Security|Query|Path|Body|Header|Cookie|Form|File)\s*\(/g)) {
        const frag2 = balanced(sig, dm.index)
        const inner = frag2.slice(frag2.indexOf('(') + 1, -1).trim()
        if (dm[1] === 'Depends' || dm[1] === 'Security') {
          const fnName = inner.split(/[,(]/)[0].trim()
          if (fnName) {
            add('depends', 95, frag2,
              `依赖注入：请求进来先执行 \`${fnName}\`，` +
              '把返回值注入这个参数，接口函数不用自己重复写这段逻辑')
          }
        } else {
          const note = constraints(inner)
          let explain2 = `\`${dm[1]}\` 声明这是` + MARKER_NOTES[dm[1]]
          if (note) explain2 += '；' + note
          add('marker', 88, frag2, explain2)
        }
      }
      prevRoute = false
      continue
    }
    prevRoute = false

    const app = s.match(/^(\w+)\s*=\s*(FastAPI|APIRouter)\s*\((.*)/)
    if (app) {
      const [, varName, kind, args] = app
      const kw = kwargs(args)
      let explain
      if (kind === 'FastAPI') {
        explain = `创建 FastAPI 应用实例 \`${varName}\`，所有接口` +
          '都挂在它上面，服务器运行找的就是它'
        if ('title' in kw) explain += `；\`title\` 是文档页标题 ${kw.title}`
        if ('lifespan' in kw) explain += '；`lifespan` 指定启动/关闭逻辑'
        if ('dependencies' in kw) {
          explain += '；`dependencies` 是全局依赖，每个请求都先执行'
        }
      } else {
        explain = `创建子路由 \`${varName}\`，最后用 \`include_router\` 挂到主应用`
        if ('prefix' in kw) {
          explain += `；\`prefix=${kw.prefix}\` 给下面所有路径统一加前缀`
        }
        if ('tags' in kw) explain += `；\`tags\` 文档分组 ${kw.tags}`
      }
      add('app', 85,
        args.trim().replace(/\)+$/, '').trim()
          ? `${varName} = ${kind}(...)` : `${varName} = ${kind}()`,
        explain)
      continue
    }

    const inc = s.match(/\.include_router\(([^)]*)\)/)
    if (inc) {
      add('app', 80, 'include_router(' + inc[1] + ')',
        '把子路由的全部接口挂到主应用上，prefix/tags 在这里也能统一加')
      continue
    }
    if (s.includes('.add_middleware(')) {
      const mw = s.match(/add_middleware\((\w+)/)
      const name = mw ? mw[1] : '中间件'
      const note = name === 'CORSMiddleware'
        ? 'CORS 跨域：允许浏览器从别的域名调用接口，`allow_origins` 写允许的来源'
        : '给每个请求统一加一层处理'
      add('app', 85, `add_middleware(${name}, ...)`, note)
      continue
    }
    if (s.includes('.mount(')) {
      add('app', 80, s.split('=').pop().trim(),
        '挂载静态文件目录：该路径下的请求直接返回文件，不走接口函数')
      continue
    }

    const dep = s.match(/\b(Depends|Security)\s*\(/)
    if (dep) {
      let frag = balanced(s, dep.index)
      let inner = frag.slice(frag.indexOf('(') + 1, -1).trim()
      if (!inner) {
        const joined = lines.slice(idx, idx + 4).map((ln) => ln.trim()).join(' ')
        const m2 = joined.match(/\b(?:Depends|Security)\s*\(/)
        if (m2) {
          frag = balanced(joined, m2.index)
          inner = frag.slice(frag.indexOf('(') + 1, -1).trim()
        }
      }
      const fnName = inner.split(/[,(]/)[0].trim()
      if (!fnName) continue
      let explain
      if (dep[1] === 'Security') {
        explain = `安全依赖：先执行 \`${fnName}\` 做认证/授权检查，通过才进接口函数`
        if (inner.includes('scopes')) explain += '；`scopes` 是要求的权限范围'
      } else {
        explain = `依赖注入：请求进来先执行 \`${fnName}\`，` +
          '把它的返回值注入这个参数，接口函数不用自己重复写这段逻辑'
      }
      add('depends', 95, frag, explain)
      continue
    }

    const marker = s.match(
      /\b(Query|Path|Body|Header|Cookie|Form|File|Field)\s*\(/)
    if (marker) {
      const frag = balanced(s, marker.index)
      const args = frag.slice(frag.indexOf('(') + 1, -1)
      const note = constraints(args)
      let explain = `\`${marker[1]}\` 声明这是` + MARKER_NOTES[marker[1]]
      if (note) explain += '；' + note
      add('marker', 88, frag, explain)
      continue
    }

    if (/^raise\s+HTTPException/.test(s)) {
      const kw = kwargs(s)
      const status = kw.status_code || '错误码'
      const explain = `主动中断请求并返回 ${status} 错误，` +
        '`detail` 会出现在响应 JSON 里；后面的代码不再执行'
      add('raise', 80, balanced(s, s.indexOf('HTTPException')), explain)
      continue
    }
    const raiseM = s.match(/^raise\s+(\w+)/)
    if (raiseM) {
      add('raise', 60, 'raise ' + raiseM[1],
        `抛出 \`${raiseM[1]}\` 异常，交给上层 except 或框架处理`)
      continue
    }

    if (/\byield\b/.test(s) && !s.startsWith('yield from')) {
      const explain = (code.includes('StreamingResponse') ||
        code.includes('EventSource'))
        ? '逐条产出数据：每 `yield` 一条就立刻发给客户端，不等全部生成完'
        : '`yield` 把值交出去后函数暂停；依赖里用它做收尾清理' +
          '（请求结束后继续执行`yield` 后面的代码），类似 try/finally'
      add('yield', 80, s, explain)
      continue
    }

    const oauth = s.match(/OAuth2PasswordBearer\s*\(([^)]*)\)/)
    if (oauth) {
      const kw = kwargs(oauth[1])
      let explain = '声明 OAuth2 密码模式：从请求头 ' +
        '`Authorization: Bearer <token>` 取 token'
      if ('tokenUrl' in kw) {
        explain += `；\`tokenUrl=${kw.tokenUrl}\` 是登录拿 token 的接口`
      }
      add('security', 90, balanced(s, oauth.index), explain)
      continue
    }
    if (s.includes('HTTPBearer') || s.includes('HTTPBasic')) {
      const kind = s.includes('HTTPBearer') ? 'HTTPBearer' : 'HTTPBasic'
      add('security', 85, kind + '()',
        `\`${kind}\` 安全方案：从请求头取凭据，没带或不对返回 401`)
      continue
    }

    if (s.includes('TestClient(')) {
      add('test', 85, balanced(s, s.indexOf('TestClient')),
        '测试客户端：不用真起服务器，直接在进程内调用应用发请求')
      continue
    }
    const call = s.match(/\bclient\.(get|post|put|patch|delete)\s*\(/)
    if (call) {
      add('test', 75, balanced(s, call.index),
        `测试里发一个 ${call[1].toUpperCase()} 请求，拿到响应后断言状态码和 JSON`)
      continue
    }
    if (s.startsWith('assert ')) {
      add('test', 70, s,
        '断言：条件不成立测试就失败，用来锁住接口的预期行为')
      continue
    }

    if (s.includes('create_engine(')) {
      add('db', 80, s.split('=').pop().trim(),
        '创建数据库引擎：管理连接池，后面的 Session 都从它拿连接')
      continue
    }
    if (/\bsession\.(exec|execute|scalar|scalars)\s*\(/.test(s) ||
        (s.includes('select(') && s.includes('session'))) {
      add('db', 80, s,
        '执行查询：`select(...)` 拼查询条件，结果是模型对象列表')
      continue
    }
    if (/\bsession\.(add|commit|refresh|delete|rollback)\s*\(/.test(s)) {
      const verb = s.match(/session\.(\w+)/)[1]
      const notes = {
        add: '把对象加入会话，等待提交写库',
        commit: '提交事务：改动真正写进数据库',
        refresh: '从数据库刷新对象（拿到自增 id 等）',
        delete: '标记删除，commit 后真正删掉',
        rollback: '回滚事务，撤销未提交的改动'
      }
      add('db', 75, s, notes[verb] || '数据库会话操作')
      continue
    }
    if (s.includes('.add_task(')) {
      add('bg', 85, s,
        '后台任务：先把响应发给客户端，这个函数随后在后台执行（如发邮件）')
      continue
    }
    if (s.includes('Jinja2Templates(')) {
      add('app', 75, balanced(s, s.indexOf('Jinja2Templates')),
        '模板引擎：指向模板目录，接口返回渲染好的 HTML')
      continue
    }
    if (s.includes('TemplateResponse(')) {
      add('return', 75, s,
        '用模板渲染 HTML 响应，第二个参数是传给模板的数据')
      continue
    }

    const awaitM = s.match(/await\s+([\w.]+)\s*\(/)
    if (awaitM) {
      const target = awaitM[1]
      const notes = {
        'websocket.accept': '接受 WebSocket 连接，之后才能收发消息',
        'websocket.send_text': '通过 WebSocket 给客户端发一条文本消息',
        'websocket.receive_text': '等客户端发来一条消息（等待时不阻塞其他连接）',
        'request.json': '读取请求体并解析成 JSON',
        'request.body': '读取原始请求体字节',
        'request.form': '读取表单数据',
        'asyncio.sleep': '异步等待：等待期间事件循环去处理其他请求，不占线程',
        'asyncio.gather': '并发跑多个协程，全部完成后一起返回结果'
      }
      if (target in notes) {
        add('await', 80, balanced(s, awaitM.index), notes[target])
        continue
      }
    }

    const withM = s.match(/^(async\s+)?with\s+(.+?)(?:\s+as\s+\w+)?:$/)
    if (withM) {
      const expr = withM[2]
      let explain
      if (expr.includes('Session')) {
        explain = '打开数据库会话，块结束自动关闭，不用手动 close'
      } else if (expr.includes('open(')) {
        explain = '打开文件，块结束自动关闭'
      } else if (expr.includes('lifespan') || expr.includes('TestClient')) {
        explain = '进入上下文时触发生命周期启动逻辑，退出时执行关闭清理'
      } else {
        explain = '上下文管理器：进入时准备、退出时自动清理（关文件/连接等）'
      }
      add('with', 65, s.replace(/:+$/, ''), explain)
      continue
    }

    if (s.startsWith('try:') || s.startsWith('except') ||
        s.startsWith('finally:')) {
      const notes = {
        try: '把可能出错的代码放进来，出错跳到 except 而不是崩溃',
        except: '捕获上面 try 里抛出的异常并处理',
        finally: '不管成功失败都执行的收尾代码'
      }
      const key = s.split(':')[0].split(/\s+/)[0]
      add('try', 60, s.replace(/:+$/, ''), notes[key] || '异常处理')
      continue
    }

    const field = s.match(/^(\w+)\s*:\s*([^=]+?)(?:\s*=\s*(.+))?$/)
    if (field && seenClass && (raw[0] === ' ' || raw[0] === '\t')) {
      const [, name, typ, def] = field
      if (name.startsWith('_') || typ.trim().startsWith('ClassVar')) continue
      let explain = `字段 \`${name}\`，类型 \`${typ.trim()}\``
      if (def === undefined) {
        explain += '；没有默认值 = 必填，缺了返回 422'
      } else if (def.includes('Field(')) {
        explain += '；约束见上面的 Field'
      } else {
        explain += `；默认值 \`${def.trim()}\`，可不传`
      }
      if (typ.includes('Optional') || typ.includes('| None')) {
        explain += '；允许为 None'
      }
      add('field', 70, s, explain)
      continue
    }

    const ret = s.match(/^return\s+(.+)/)
    if (ret) {
      const value = ret[1]
      const inApi = /FastAPI|APIRouter|@\w+\.(get|post|put|patch|delete|websocket)/
        .test(code)
      let explain
      let prio
      if (value.startsWith('{') && inApi) {
        explain = '返回 dict，FastAPI 自动转成 JSON 响应，不用手动序列化'
        prio = 70
      } else if (/^(JSONResponse|Response|StreamingResponse|PlainTextResponse|HTMLResponse|RedirectResponse|FileResponse)\b/.test(value)) {
        explain = '直接返回响应对象，绕过自动序列化，状态码/响应头自己控制'
        prio = 75
      } else if (/^\w+\(/.test(value)) {
        explain = '返回模型/对象，按 response_model 序列化成 JSON'
        prio = 55
      } else if (inApi) {
        explain = '返回结果，FastAPI 按声明的响应模型序列化'
        prio = 45
      } else {
        explain = '把结果返回给调用方，函数到此结束'
        prio = 45
      }
      add('return', prio, s, explain)
      continue
    }

    const imp = s.match(/^from\s+([\w.]+)\s+import\s+(.+)/)
    const imp2 = s.match(/^import\s+([\w.]+)/)
    if (imp || imp2) {
      const mod = (imp || imp2)[1]
      const top = mod.split('.')[0]
      const note = MODULE_NOTES[top] || `导入 \`${mod}\` 模块的功能`
      const names = imp ? imp[2].replace(/^\(+|\)+$/g, '') : mod
      add('import', 35, s, `${note}（\`${names}\`）`)
      continue
    }

    if (/^for\s+\w+.*\bin\b.*:$/.test(s)) {
      add('loop', 50, s.replace(/:+$/, ''), '遍历每一项逐个处理')
      continue
    }
    if (s.startsWith('if __name__')) {
      add('main', 55, s.replace(/:+$/, ''),
        '只有直接运行这个文件时才执行下面代码，被 import 时不执行')
      continue
    }
    const comp = s.match(/^(\w+)\s*=\s*[[{].*\bfor\b.*\bin\b/)
    if (comp) {
      add('comp', 55, s, '推导式：一行把遍历+筛选+变换写完，生成新集合')
      continue
    }
  }

  // Selection: category caps, priority first, then code order.
  const caps = {
    import: 1, route: 2, def: 2, return: 1, class: 2, marker: 2,
    field: 2, depends: 2, test: 2, db: 2, await: 2
  }
  const chosen = []
  const counts = {}
  const seenFrag = new Set()
  const sorted = [...points].sort((a, b) => b.prio - a.prio || a.line - b.line)
  for (const p of sorted) {
    if (chosen.length >= 5) break
    if ((counts[p.cat] || 0) >= (caps[p.cat] ?? 2)) continue
    if (seenFrag.has(p.fragment)) continue
    chosen.push(p)
    counts[p.cat] = (counts[p.cat] || 0) + 1
    seenFrag.add(p.fragment)
  }
  chosen.sort((a, b) => a.line - b.line)
  return chosen
}

function explainHtml(text) {
  return escapeHtml(text).replace(/`([^`]+)`/g, '<code>$1</code>')
}

// Annotation diagram HTML for a code block, or null to skip.
export function autoAnnotHtml(code, lang) {
  if (!['python', 'py'].includes((lang || '').toLowerCase())) return null
  const lines = code.split('\n')
  const nonempty = lines.filter((ln) => ln.trim())
  if (nonempty.length < 2) return null
  // Mostly-placeholder or shell transcript: nothing to teach.
  const placeholders = nonempty.filter(
    (ln) => ['...', 'pass'].includes(ln.trim())).length
  if (placeholders > Math.floor(nonempty.length / 2)) return null
  const points = analyze(code)
  if (points.length < 2 || Math.max(...points.map((p) => p.prio)) < 60) {
    return null
  }

  const rows = []
  const legend = []
  let prevLine = null
  points.forEach((p, i) => {
    const color = COLORS[i % 5]
    const rgba = RGBA[i % 5]
    if (prevLine !== null && p.line > prevLine + 1) {
      rows.push(
        '<div style="color:var(--front-text-muted);text-align:center;' +
        'line-height:1.4">⋯</div>')
    }
    prevLine = p.line
    const raw = lines[p.line]
    const indent = raw.slice(0, raw.length - raw.trimStart().length)
    const stripped = raw.trim()
    const frag = p.fragment.replace(/…$/, '')
    const boxStyle =
      `border:2.5px dashed ${color};border-radius:7px;` +
      `padding:2px 6px;font-weight:700;background:${rgba};` +
      `color:${color}`
    let cell
    if (frag && stripped.includes(frag)) {
      const at = stripped.indexOf(frag)
      const before = stripped.slice(0, at)
      let after = stripped.slice(at + frag.length)
      if (after.length > 28) after = after.slice(0, 25) + '…'
      cell = escapeHtml(before) +
        `<span style="${boxStyle}">${escapeHtml(frag)}</span>` +
        escapeHtml(after)
    } else {
      const shown = stripped.length <= 76
        ? stripped : stripped.slice(0, 73) + '…'
      cell = `<span style="${boxStyle}">${escapeHtml(shown)}</span>`
    }
    rows.push('&nbsp;'.repeat(indent.length) + cell + '<br>')
    legend.push(
      '<div style="display:flex;gap:9px;align-items:flex-start">' +
      `<span style="flex:none;width:16px;height:16px;` +
      `border:2.5px dashed ${color};border-radius:5px;` +
      `margin-top:4px;background:${rgba}"></span>` +
      `<span><b style="color:${color}">` +
      `${escapeHtml(p.fragment)}</b>：` +
      `${explainHtml(p.explain)}</span></div>`)
  })

  return (
    '<div class="code-annot" data-legend-title="这段代码的作用" ' +
    'style="margin:0 0 18px;text-align:center">' +
    '<div style="font-family:\'JetBrains Mono\',\'Cascadia Code\',Consolas,monospace;font-size:13.5px;' +
    'line-height:2.1;background:var(--front-soft-bg);' +
    'border:1px solid var(--front-border);border-radius:12px;' +
    'padding:14px 18px;overflow-x:auto;white-space:nowrap;' +
    'display:inline-block;text-align:left;max-width:100%">' +
    rows.join('\n') +
    '</div>' +
    '<div style="margin-top:12px;display:grid;gap:8px;' +
    'line-height:1.6;text-align:left">' +
    legend.join('\n') +
    '</div></div>'
  )
}
