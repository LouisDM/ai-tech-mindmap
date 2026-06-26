/* ===== AI Tech Mindmap — Knowledge Data ===== */

window.MINDMAP_DATA = {
  center: {
    id: "root",
    label: "AI 技术洞见",
    subtitle: "源自 4 个实战项目的经验精华"
  },
  branches: [
    {
      id: "prompt-eng",
      label: "提示词工程",
      icon: "🧠",
      color: "#ff6b00",
      children: [
        {
          id: "prompt-eng-1",
          label: "分层提示词架构",
          tags: ["ai-coding", "ai_project_template"],
          detail: {
            summary: "将指令按照范围和粒度拆分为“根级通用规则 - 项目级开发规范 - 特定任务Skill”三层，避免单一超长 Prompt。",
            keyPoints: [
              "根目录级 CLAUDE.md 定义通用的代码提包纪律、通信纪律与宏观开发要求。",
              "项目级/模块级定义本模块的技术选型（例如特定框架版本）、测试方法与目录结构规则。",
              "任务级（Skill）编写为专有的 Markdown 文件（例如 deploy/SKILL.md），被 subagent 按需读取，描述具体的执行步骤。"
            ],
            codeExample: "// 根目录级别：CLAUDE.md (全局规范)\n// 项目/子模块级别：src/components/CLAUDE.md (局域规范)\n// 动作级 Skill：.claude/skills/ui-test/SKILL.md (单任务指令)",
            antiPattern: "把全局规则、特定页面布局要求、部署指南全塞进一个巨大的 System Prompt 中，导致 AI 遗漏关键硬约束并经常混淆概念。"
          }
        },
        {
          id: "prompt-eng-2",
          label: "A/B 测试驱动优化",
          tags: ["pixel-perfect"],
          detail: {
            summary: "基于统计的 Prompt 优化方法，通过测试多组表达形式，量化不同表达对生成代码符合度的影响。",
            keyPoints: [
              "测试结构化 Markdown 列表 (98.2% 符合度) 相较于自然语言段落 (89.5% 符合度)，更易被 LLM 精确遵循。",
              "像素级硬约束 (例如 \"必须使用 gap: 16px\" 达 97.8% 符合度) 显著优于视觉语义描述 (例如 \"保持适当的间距\" 达 91.2% 符合度)。",
              "向 Agent 提供真实的边界数据与完整属性 (99.1% 符合度)，效果优于只给占位符 (92.4% 符合度)。"
            ],
            codeExample: "// 优选方案 (结构化硬约束)\n- Layout Constraints:\n  - CSS grid gap must be exactly 24px\n  - Border radius: 8px\n\n// 差方案 (语义化模糊段落)\nUse an appropriate grid gap and rounded corners for the cards to make them look nice.",
            antiPattern: "用感性的词汇（如 \"beautiful\", \"smooth\", \"appropriate\"）来要求 AI 进行 UI 设计还原，无法形成稳定的输出。"
          }
        },
        {
          id: "prompt-eng-3",
          label: "四段式提示词模板",
          tags: ["pixel-perfect"],
          detail: {
            summary: "将针对 UI 页面生成的 Prompt 拆分为四个核心区块，即：整体布局、页面结构、细节组件及样式约束。",
            keyPoints: [
              "第一段：整体布局 (Layout) - 规定页面的网格、弹性盒布局以及响应式断点。",
              "第二段：页面结构 (Section) - 定义 Header、Main、Sidebar、Footer 等语义化大区块的划分。",
              "第三段：细节组件 (Component) - 描述组件内的文字层级、按钮状态、间距与圆角。",
              "第四段：样式约束 (Constraint) - 硬性规定配色（Hex值）、字体族、动画过渡时长和单位规范。"
            ],
            codeExample: "# SECTION 1: Layout\n- Grid layout with 3 columns...\n# SECTION 2: Structure\n- Sidebar (width: 280px) and Content area...\n# SECTION 3: Components\n- Glassmorphic card with blur(12px)...\n# SECTION 4: Style constraints\n- Colors: Background #f5f4f2, Accent #ff6b00",
            antiPattern: "混合描述整体框架与局部细节，导致 AI 在高层布局未定形时就开始写细节组件，导致页面结构崩塌。"
          }
        },
        {
          id: "prompt-eng-4",
          label: "铁律规则模式",
          tags: ["ai-coding"],
          detail: {
            summary: "基于历史犯错案例或线上故障直接固化为 Prompt 里的“绝对禁止”与“必须遵循”，用反面教训持续驱动规则库进化。",
            keyPoints: [
              "每次踩坑（例如 AI 重构时删除了未被调用但实际上有用的生命周期方法）后，当场提取出一条“铁律”。",
              "规则必须附带清晰的“为什么”和“真实反面案例（Don'ts）”。",
              "铁律在 Prompt 中占据最高优先级，通过大写字母或特定标签（如 [CRITICAL RULE]）标识。"
            ],
            codeExample: "// [CRITICAL RULE - DEPRECATION PRESERVATION]\n// NEVER delete deprecated API methods unless explicitly asked. \n// Deprecated code is kept for backward compatibility with external integrations.",
            antiPattern: "只提供正面规范，认为 AI 会完美避坑；或在规则中含糊其辞，不说明为什么禁止，导致 AI 误判而误删核心代码。"
          }
        },
        {
          id: "prompt-eng-5",
          label: "负向约束效率",
          tags: ["ai-coding", "ai_project_template"],
          detail: {
            summary: "利用负向指令对大模型的注意力锚定效应，通过清晰的“不要做什么”列表来为 AI 开发划定不可逾越的红线。",
            keyPoints: [
              "大模型更容易在众多的“应做事项”中失焦，但对于明确标示的“NEVER”和“DONT”敏感度极高。",
              "在 Prompts 尾部列出“禁忌清单”，如禁止使用 ad-hoc 的硬编码颜色，禁止使用外部第三方图标库等。",
              "对违背禁止清单的代码，在后续的自动审查或 CI Lint 规则中配置相应的惩罚性过滤。"
            ],
            codeExample: "# [PROHIBITED ACTIONS]\n- DO NOT use inline CSS styles.\n- DO NOT import lodash directly; import sub-modules (e.g. lodash/debounce).\n- DO NOT use placeholder text like \"TODO\" or \"Lorem Ipsum\" in production code.",
            antiPattern: "在 System Prompt 中堆叠成百上千条可选的建议（\"You can do X\", \"It is recommended to do Y\"），使大模型在过载的信息中彻底无视限制。"
          }
        },
        {
          id: "prompt-eng-6",
          label: "RCTO 结构与默认值表",
          tags: ["fast_build_app"],
          detail: {
            summary: "构建任务输入时的 Role-Context-Task-Output 标准模板，并将冗长且不变的工程背景信息固化为独立的“默认值表”。",
            keyPoints: [
              "Role（角色）：明确 AI 身份（如“资深 Android 架构师”）。",
              "Context（上下文）与 Task（任务）：提供极其简练的当前变更目标，剔除无用干扰。",
              "Output（输出）：限定返回的代码结构、格式与验证指令。",
              "默认值表：将项目技术栈版本、公共工具类列表、API 基准路径等常态信息做成配置表挂载，在主 Prompt 中通过变量名直接引用，以节省 token。"
            ],
            codeExample: "Role: Senior React Developer\nContext: Updating UserProfile component\nTask: Add email verification status banner\nOutput: Return git diff format only\nConfig Refs: Use defaults in project_config.json",
            antiPattern: "每次跟 AI 对话时都输入完整的项目历史、全部接口说明以及大量无差别的技术栈背景，白白烧掉绝大多数的上下文窗口。"
          }
        }
      ]
    },
    {
      id: "agent-arch",
      label: "AI 智能体架构",
      icon: "🤖",
      color: "#0ea5e9",
      children: [
        {
          id: "agent-arch-1",
          label: "编排器与子代理分离",
          tags: ["pixel-perfect", "ai-coding"],
          detail: {
            summary: "解耦控制层与执行层：中央编排器只负责分析任务、制定计划、调度和分发任务，绝对不亲自撰写具体业务代码。",
            keyPoints: [
              "编排器 (Orchestrator) 处于顶层，管理复杂任务的生命周期、状态机与异常路由。",
              "子代理 (Subagents) 作为特定任务的执行者（如“CSS 样式器”、“API 对接器”），只在局域上下文内工作，完成后归档。",
              "子代理的输出必须返回给编排器进行验收，编排器确认无误后再推动下一个节点的执行。"
            ],
            codeExample: "Orchestrator.run() {\n  let plan = createPlan();\n  for (step in plan) {\n    let subagent = spawnSubagent(step.role, step.context);\n    let result = subagent.execute();\n    verify(result);\n  }\n}",
            antiPattern: "让单个 Agent 同时做顶层战略规划、执行海量代码修改并进行测试验证，导致 Agent 在中途逻辑混乱，甚至丢失计划的后半部分。"
          }
        },
        {
          id: "agent-arch-2",
          label: "屏幕优先模块拆分",
          tags: ["fast_build_app", "pixel-perfect"],
          detail: {
            summary: "遵循 “一页面一子代理 (1 Screen = 1 Subagent)” 的划分策略，将大项目按路由或视图单元完全物理隔离，防止上下文跨页面污染。",
            keyPoints: [
              "对于多页面应用，为每个页面独立生成一个开发分支，并指派专门的 UI Agent 负责。",
              "页面所需的组件和样式限定在本页面文件夹或组件包内，禁止直接修改全局公共底层，除非通过公共 Token 抽象。",
              "不仅能够解决 token 耗尽问题，还能大幅提升并行开发速度，多个子代理可以各自在独立的沙盒中快速迭代。"
            ],
            codeExample: "Project_Root/\n  pages/\n    LoginScreen/         <-- Managed by Subagent A\n    DashboardScreen/     <-- Managed by Subagent B\n    SettingsScreen/      <-- Managed by Subagent C",
            antiPattern: "指派一个 Agent 全局修改所有页面的样式，由于需要关注的文件极多，最终导致不同页面之间的样式类互相踩踏，造成大面积 Regression。"
          }
        },
        {
          id: "agent-arch-3",
          label: "编码代理家族网络",
          tags: ["ai-coding"],
          detail: {
            summary: "按平台、框架或特定系统对 Agent 家族进行高度特化，形成分工协作的专家网络，如专门的 H5 Agent、iOS Agent、ERP 插件 Agent 等。",
            keyPoints: [
              "不同平台有各自截然不同的安全规范、编译命令、UI 范式以及性能瓶颈。",
              "每个家族成员绑定特定的编译工具链 (Toolchain) 及错误处理规则（例如 Android 端的 Gradle 编译排错，iOS 端的 xcodebuild 错误过滤）。",
              "家族成员间通过统一的契约数据格式（例如 JSON 协议）进行数据流转。"
            ],
            codeExample: "class iOSAgent extends BaseAgent {\n  constructor() {\n    super(\"iOS expert\");\n    this.setCompilationTool(\"xcodebuild\");\n    this.setErrorHandlers(XCODE_ERROR_PATTERNS);\n  }\n}",
            antiPattern: "试图训练或指示一个全能 Agent 同时写后端 Java API、写前端 React 组件，还要编写 Swift 代码，导致各个领域的最佳实践发生混淆。"
          }
        },
        {
          id: "agent-arch-4",
          label: "故障信号路由系统",
          tags: ["ai-coding"],
          detail: {
            summary: "对编译或运行错误进行多维度分类 (17 种 failure_type)，根据错误特征精准将任务重路由至对应的修复 Agent 且限制最大重试次数。",
            keyPoints: [
              "收集构建日志并进行正则表达式匹配，分类为：语法错误、类型不匹配、包依赖丢失、运行时越界等 17 种错误信号。",
              "例如，检测到类型不匹配信号 (TypeMismatch) 时，将任务重路由至 “TypeScript 类型修复 Agent”。",
              "每个错误的自愈循环设置严格的上限（通常为 3 轮），防止 Agent 在死循环中消耗大量 token。"
            ],
            codeExample: "function routeFailure(errorLog) {\n  let failureType = analyzeLog(errorLog); // 1 of 17 types\n  let handlerAgent = getAgentFor(failureType);\n  if (retryCount[failureType] < 3) {\n    retryCount[failureType]++;\n    handlerAgent.fix(errorLog);\n  } else {\n    escalateToHuman();\n  }\n}",
            antiPattern: "将无格式的报错信息一股脑丢回原 Agent，让其盲目重试，导致因无法跳出盲区而在同一位置连续重试几十次。"
          }
        },
        {
          id: "agent-arch-5",
          label: "上下文预算管理",
          tags: ["ai-coding"],
          detail: {
            summary: "建立硬性的 Token 消耗限制和文件读取截断机制，配合轻量级运行脚本控制终端输出，防止上下文被垃圾信息填满。",
            keyPoints: [
              "在 Agent 逻辑中动态计算当前上下文的剩余 Token 数，达到 80% 警戒线时触发压缩与截断。",
              "大文件读取时使用按行分块的机制，非关联代码块自动折叠。",
              "在运行终端命令时，使用 `run-quiet.sh` 或重定向输出，拦截冗长的 npm 安装进度、构建日志，只保留关键的 Success 或 Error 信息。"
            ],
            codeExample: "# run-quiet.sh\n#!/bin/bash\n# Runs a command and filters out noisy progression logs\n\"$@\" 2>&1 | grep -v -E \"npm WARN|Download|Extract|node_modules|%|===\" || true",
            antiPattern: "直接读取 10,000 行的大型日志文件，或在上下文里保留几百行无用的 CSS 重写过程，导致重要的业务逻辑被挤出模型的有效注意力区间。"
          }
        }
      ]
    },
    {
      id: "workflow",
      label: "工作流设计",
      icon: "🔄",
      color: "#8b5cf6",
      children: [
        {
          id: "workflow-1",
          label: "七阶段端到端流水线",
          tags: ["ai-coding"],
          detail: {
            summary: "从需求下发到上线全链路的闭环交付管线，包含 PRD 解析、编码、数据库变更、接口联调、UI 像素对比、自动修复、最终提测。",
            keyPoints: [
              "阶段一：PRD 解析，生成原子任务清单。",
              "阶段二至五：依次进行结构编码、数据库迁移、API 联调以及使用 Playwright 进行自动化 UI 状态流转。",
              "阶段六与七：执行自动化测试，针对捕获的异常由自愈系统自动修复，最后归集测试报告完成提测。"
            ],
            codeExample: "Pipeline Flow:\n[Parse PRD] -> [Code] -> [DB Migrations] -> [API Test] -> [UI Audit] -> [Auto-Fix] -> [QA Handover]",
            antiPattern: "代码写完之后就直接宣称任务完成，缺少自动接口验证与 UI 状态流转，将编译和运行问题抛给人工。"
          }
        },
        {
          id: "workflow-2",
          label: "九阶段应用批量打包流水线",
          tags: ["fast_build_app"],
          detail: {
            summary: "针对应用商店批量上架场景的自动化工作流：创意搜集、基础框架生成、品牌视觉定制、PRD 审查、人机双重审核、代码生成、QA 灰度、打包、上架。",
            keyPoints: [
              "自动化创意和概念设计，自动拉取底层标准模板。",
              "利用设计中间件自动渲染各平台包的品牌色与应用图标，确保品牌视觉一致。",
              "自动化打包与 App Store Connect 接口交互，绕过所有繁琐的手工配置，将人从机械劳动中彻底解放出来。"
            ],
            codeExample: "AppDistributor.run() {\n  generateBrandAssets();\n  injectConfigTokens();\n  buildProductionBundle();\n  uploadToAppStoreConnect();\n}",
            antiPattern: "在多包打包发布时完全依赖人工在 Xcode/Android Studio 中手动更改 package ID、应用图标并手动签名发布，极大增加出错几率。"
          }
        },
        {
          id: "workflow-3",
          label: "0.5 阶段就绪前检查",
          tags: ["ai-coding"],
          detail: {
            summary: "在流水线正式启动前引入“Phase 0.5”，核验所有物理依赖、网络接口、环境变量和编译环境的健康状况，从源头杜绝中段夭折。",
            keyPoints: [
              "“宁花 5 分钟在启动前核查，决不让中段的意外崩溃导致状态机卡死和迷失”。",
              "检查本地数据库连接、API 鉴权密钥是否过期、网络连通性以及依赖的 MCP 接口状态。",
              "若有环境环境异常，在 0.5 阶段立刻强行终止流程并给出具体的环境修复建议。"
            ],
            codeExample: "// Phase 0.5 Verification\nasync function precheck() {\n  const dbOk = await testConnection(process.env.DB_URL);\n  const mcpOk = await pingMcpServer(\"StitchMCP\");\n  if (!dbOk || !mcpOk) {\n    throw new Error(\"Phase 0.5 Precheck Failed: Environment unstable.\");\n  }\n}",
            antiPattern: "在未检测开发服务器和数据库可达性的情况下直接开始长达数十分钟的代码编写和运行尝试，导致最后在编译或数据库连接步骤由于小环境问题失败。"
          }
        },
        {
          id: "workflow-4",
          label: "门控模式（人在回路中）",
          tags: ["ai_project_template", "fast_build_app"],
          detail: {
            summary: "在自动化工作流的关节点设立强制的卡点（Gates），要求人类介入审查（人机协同），只有人工批准方可进行下一阶段。",
            keyPoints: [
              "即使完全自动化的流水线，也在关键转换处（例如修改生产数据库 Schema 之前、正式打包发版之前）挂起并生成审查请求。",
              "Agent 将前后差异以 Diff 报告、界面截图或执行步骤计划的形式呈现给人类。",
              "通过 Slack/WebHook/命令行交互等途径实现一键 approve（批准）或 reject（驳回，并带反馈理由）。"
            ],
            codeExample: "await workflow.askGateApproval({\n  gateId: \"db-migration\",\n  changes: diffSQL,\n  description: \"Executing migration for user table update\"\n});",
            antiPattern: "允许 Agent 无限制地完全自动决策并自动合并生产分支甚至发布上架，可能由于模型逻辑漂移产生严重的不可回滚灾难。"
          }
        },
        {
          id: "workflow-5",
          label: "手动优先，痛点驱动自动化",
          tags: ["fast_build_app"],
          detail: {
            summary: "软件自动化的核心原则：宁缺毋滥。必须先完全手工跑通至少一个端到端的闭环实例，再将最高频的痛点进行自动化升级。",
            keyPoints: [
              "“没有跑通的流程，绝对不值得自动化”。在缺乏手工实践的情况下建立的自动化往往充满虚妄的设计漏洞。",
              "在手工开发 1-2 个应用包、经历过全部打包踩坑后，才去提取出哪些脚本值得被自动化封包。",
              "自动化模块必须每次只提炼和替换一个手动的步骤，增量进行验证。"
            ],
            codeExample: "1. Manually build one site -> Write down the steps in wiki\n2. Script the compilation -> Validate with developer\n3. Automate token injection -> Run through agent",
            antiPattern: "在第一个产品还没有手动开发出来之前，就闭门造车地去设计一整套宏伟的“全自动生成打包流水线”。"
          }
        },
        {
          id: "workflow-6",
          label: "自驱动周期任务",
          tags: ["pixel-perfect"],
          detail: {
            summary: "通过持久化维护的任务状态清单 (`RECURRING_TASK.md`)，实现 AI 跨多次会话、断电崩溃或 token 重置后的任务自进化续航。",
            keyPoints: [
              "在工作目录中建立 `RECURRING_TASK.md` 记录当前子模块的目标、子任务完成度、挂起的阻塞点与下一步行动。",
              "即使中途遇到 context 超限需要重置会话，新启动的 Agent 只需要优先读取此文件，即可完美接管上下文进度。",
              "Agent 每次执行完当前阶段修改，都主动更新此文件，将其作为其内部状态机的状态快照存盘。"
            ],
            codeExample: "<!-- RECURRING_TASK.md -->\n# Current Goal: Replicate Payment flow\n- [x] Create layout skeleton\n- [/] Connect Stripe elements (pending webhook URL)\n- [ ] Write integration test",
            antiPattern: "将全部状态信息仅存留在 LLM 的历史对话上下文中，导致会话一重置，整个开发进度便化为乌有。"
          }
        }
      ]
    },
    {
      id: "design-code",
      label: "设计转代码",
      icon: "🎨",
      color: "#ec4899",
      children: [
        {
          id: "design-code-1",
          label: "Token 优先原则",
          tags: ["pixel-perfect", "fast_build_app"],
          detail: {
            summary: "在将设计图转为代码前，必须建立独立的 Design Token 抽象层，包含间距、字号、圆角和精细调色板，杜绝直接写死 Hardcode。",
            keyPoints: [
              "从 Figma 或 Stitch 规范中抽离出系统性常量（如 `spacing-lg: 24px`, `color-accent-600: #ff6b00`）。",
              "建立面向多平台的 Token 映射转换器，直接将设计 JSON 转化为 CSS 变量、SwiftUI Token 结构或 Flutter 样式类。",
              "修改样式时，只允许通过更改核心 Token 配置文件来实现全局自适应变化。"
            ],
            codeExample: "{\n  \"color\": {\n    \"bg\": { \"stone\": \"#f5f4f2\" },\n    \"text\": { \"off-black\": \"#0a0a0a\" },\n    \"accent\": { \"primary\": \"#ff6b00\" }\n  }\n}",
            antiPattern: "在生成的 CSS 或 Swift 视图中大量写入 `color: \"#ff3b30\"`、`padding: 34` 等绝对数值，导致设计系统维护性极差且难以适配暗黑模式。"
          }
        },
        {
          id: "design-code-2",
          label: "CSS 到 SwiftUI 映射清单",
          tags: ["pixel-perfect"],
          detail: {
            summary: "总结和归纳 Web 样式与 SwiftUI 原生组件属性之间的各种映射陷阱，避免 AI 因跨平台差异生成无效或失效的布局。",
            keyPoints: [
              "SwiftUI 中的 `.frame(maxWidth: .infinity)` 与 Web 端的 `width: 100%` 行为大相径庭，在没有父视图约束下它不一定会使子视图充满屏幕。",
              "CSS 的 `box-shadow` 需要映射为 SwiftUI 多个重叠的 `.shadow(color:radius:x:y)` 才能完美模拟多层高级阴影。",
              "Web 的 `backdrop-filter: blur(12px)` 在 iOS 中必须配合 `VisualEffectView` 或原生的 `.background(.ultraThinMaterial)` 实现。"
            ],
            codeExample: "// CSS Box Shadow:\nbox-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);\n// SwiftUI Mapping:\nview\n  .shadow(color: Color.black.opacity(0.1), radius: 6, x: 0, y: 4)\n  .shadow(color: Color.black.opacity(0.06), radius: 4, x: 0, y: 2)",
            antiPattern: "让 AI 按照前端 CSS Flexbox 逻辑去生搬硬套 iOS SwiftUI 里的 ZStack / HStack 布局属性，生成在真机上错乱的排版。"
          }
        },
        {
          id: "design-code-3",
          label: "Stitch MCP 与 Build-UI 工具链",
          tags: ["pixel-perfect", "fast_build_app"],
          detail: {
            summary: "利用 Stitch 设计服务和 build-ui 工具链，实现“设计图标记-图层切图-Token转化-多框架保真生成”的流式链路。",
            keyPoints: [
              "通过 Stitch MCP 接口查询画板和图层节点，拉取精确图层的几何大小及绝对坐标。",
              "利用 `build-ui` 命令行工具解析图层信息，结合平台的最佳设计指南（如 iOS HIG, MD3）输出规范代码。",
              "自动将图片图层上传至项目静态资源目录，并自动注入全局 Token。"
            ],
            codeExample: "# Shell execution sequence\nstitch-cli pull-layers --screen-id 10842 --export-dir ./raw_assets\nbuild-ui generate --input-tokens ./raw_assets/tokens.json --target swiftui",
            antiPattern: "让 AI 仅仅通过阅读低分辨率、截断的图片甚至仅凭文字口述，就去盲猜生成页面的定位、圆角和像素值。"
          }
        },
        {
          id: "design-code-4",
          label: "自底向上分层开发",
          tags: ["pixel-perfect"],
          detail: {
            summary: "严格遵循原子设计理论 (Atomic Design)，按照“基础原子 -> 功能分子 -> 复合组织 -> 完整页面”的次序，递进式编码。",
            keyPoints: [
              "Atoms（原子）：基本的标签、输入框、按钮等，只负责渲染基本形态。",
              "Molecules（分子）：比如包含搜索框和清除按钮的搜索条，具有初步的局域交互逻辑。",
              "Organisms（组织）：由多个分子和原子组成的高阶组件，例如导航头部、右侧详情展示面板。",
              "Pages（页面）：拼装所有的组织，实现主数据流对接和全局路由流转。"
            ],
            codeExample: "// Atoms: PillDot.jsx\n// Molecules: FilterPill.jsx (contains PillDot)\n// Organisms: FilterBar.jsx (contains list of FilterPills)\n// Pages: MainScreen.jsx (contains FilterBar and Grid)",
            antiPattern: "直接在单个大页面文件中从头到尾平铺所有的 HTML 代码，将所有的状态和逻辑混合在同一个组件里。"
          }
        },
        {
          id: "design-code-5",
          label: "八维还原度评分模型",
          tags: ["pixel-perfect"],
          detail: {
            summary: "量化还原度标准：构建包含布局、内容、颜色、间距、字体、图标、圆角、阴影等八个维度的评分指标，并自动分析定位差异。",
            keyPoints: [
              "评分权重：布局 25%、内容 15%、颜色 15%、间距 15%、字体 10%、图标 10%、圆角 5%、阴影 5%。",
              "对生成的静态 UI 截图与设计原图进行多尺度特征提取（如 SSIM 算法），输出这八维的雷达图差异报告。",
              "如果总分低于 95 分，自动分析评分最低的两个维度并生成专门的优化建议。"
            ],
            codeExample: "{\n  \"layout\": 0.98, \"content\": 0.95, \"color\": 0.97,\n  \"spacing\": 0.92, \"typography\": 0.90, \"icon\": 1.00,\n  \"radius\": 1.00, \"shadow\": 0.85\n} // Total: 95.3% -> Focus on Shadow & Spacing",
            antiPattern: "仅仅依靠前端工程师和设计师的人眼直觉对照：“差不多就行”，无法精确捕捉间距错落或阴影模糊半径不对的问题。"
          }
        }
      ]
    },
    {
      id: "quality",
      label: "质量保障",
      icon: "🛡️",
      color: "#10b981",
      children: [
        {
          id: "quality-1",
          label: "历史 Bug 预检门控",
          tags: ["fast_build_app"],
          detail: {
            summary: "在本地提交与 CI 构建的最前端，配置针对历史经典 Bug 的自动化静态扫描和验证门禁，保障代码不做历史性倒退（Regression）。",
            keyPoints: [
              "根据历史踩坑日志收集了 9 条黄金检测规则，覆盖敏感常量、生命周期缺失以及多包冲突等硬伤。",
              "将这些预检写成脚本绑定在 Git pre-commit 钩子上。",
              "任何一条预检规则不通过，则立刻打断提交流程，并列出对应的修复 Wiki。"
            ],
            codeExample: "# Pre-commit hook validator\npython3 scripts/validate_precommit.py --changed-files $(git diff --cached --name-only)\n# Exit code 1 if any historical bug pattern is found",
            antiPattern: "修复了一个线上重大 Bug 后，不把它固化为静态检查门禁或测试用例，导致后面的迭代中又被其他开发人员（或 AI）再次引入。"
          }
        },
        {
          id: "quality-2",
          label: "编译自愈循环",
          tags: ["pixel-perfect"],
          detail: {
            summary: "自动编译排错闭环：在打包编译失败时，捕获异常栈，调用修复策略组进行至多 3 轮的修复重编尝试。",
            keyPoints: [
              "自愈策略一：精准语法分析，根据报错的精确行号与错误信息（如“未匹配的闭合括号”）直接原地修改。",
              "自愈策略二：对于类型声明或第三方引用库缺失，自动运行依赖补全。",
              "自愈策略三：在不破坏主干功能的前提下，对极少部分非核心 TypeScript 类型警告或测试提示，采取临时 `ts-nocheck` 或 `eslint-disable` 阻断，保证打包通路正常。"
            ],
            codeExample: "async function healingCycle(compileCmd) {\n  for (let round = 1; round <= 3; round++) {\n    const { success, errorLog } = await runCompile(compileCmd);\n    if (success) return true;\n    await applyHealingStrategy(errorLog, round);\n  }\n  return false;\n}",
            antiPattern: "编译报错时立刻中断流程让开发人员手动介入，忽略了 80% 的编译错误（如缺依赖、括号写错、未引用的变量）都可以通过正则轻易自愈。"
          }
        },
        {
          id: "quality-3",
          label: "CR 强制端到端验证",
          tags: ["ai-coding"],
          detail: {
            summary: "代码评审不仅限于语法结构检查，必须包含启动本地无头浏览器（如 Playwright/Puppeteer）跑通核心业务流的端到端逻辑。",
            keyPoints: [
              "进在 AI Code Review 阶段，启动本地临时服务。",
              "触发无头浏览器，模拟用户从“登录 -> 选品 -> 下单 -> 支付”的完整操作路径。",
              "在验证完毕、截取最终成功状态码并收集到控制台无错报错后，方才标记该 PR 评审通过。"
            ],
            codeExample: "// Playwright E2E verification as part of CR\nconst browser = await playwright.chromium.launch();\nconst page = await browser.newPage();\nawait page.goto(\"http://localhost:3000/login\");\nawait page.fill(\"#username\", \"testuser\");\n// ... run flow\nexpect(await page.url()).toContain(\"/dashboard\");",
            antiPattern: "评审只做“静态排版检查”（例如检查缩进、命名），从不真正把修改后的代码跑起来，导致很多隐式的业务运行逻辑崩溃被合并至主干。"
          }
        },
        {
          id: "quality-4",
          label: "黄金截图 CI 门控",
          tags: ["pixel-perfect"],
          detail: {
            summary: "像素级视觉回归测试：在 CI 流程中引入 Golden 截图对比门禁，对发生变更的 UI 组件执行像素级的遮罩差分。",
            keyPoints: [
              "在基准分支上维护一份权威的“Golden Screenshot”（黄金截图）作为 UI 渲染的标准答案。",
              "每次提 PR 时，测试环境会自动执行自动化截屏，并使用图像对比库 (如 pixelmatch) 输出差分图像。",
              "差异像素比例必须在 0.1% 阈值以下，否则在 Github PR 状态栏上标记为 BLOCK。"
            ],
            codeExample: "const pixelmatch = require(\"pixelmatch\");\nconst diffPng = new PNG({width, height});\nconst numDiffPixels = pixelmatch(img1.data, img2.data, diffPng.data, width, height, {threshold: 0.1});\nif (numDiffPixels > maxAllowedDiff) throw new Error(\"UI Regression detected!\");",
            antiPattern: "仅做功能测试而缺少视觉门禁，导致仅仅因为修改了一个全局的 margin 或者是 flex 换行属性，使得好几个页面的排版发生灾难性错乱。"
          }
        },
        {
          id: "quality-5",
          label: "五维反垃圾策略",
          tags: ["fast_build_app"],
          detail: {
            summary: "应用商店批量提审的防关联对策：通过色相偏移、主题特征、应用标识符、列表元素差异、导航层级等五个维度，彻底避免被判定为 Spam（垃圾应用）。",
            keyPoints: [
              "维度一：色相偏移 (Hue Rotation) - 批量打包时使用不同的互补色主题。",
              "维度二：Accent 变体 - 使用不同圆角风格和底栏阴影强度。",
              "维度三：数据排布 - 数据源字段错开展示，不使用完全相同的假数据或模板。",
              "维度四：首页结构 - 更改页面 Archetype，如主页分别使用列表式、瀑布流式或网格卡片式。",
              "维度五：图标与品牌资产 - 通过自动化脚本对矢量图标进行微调与重绘。"
            ],
            codeExample: "// App Generator Config\nexportAppVariants() {\n  for (let i = 0; i < 5; i++) {\n    setThemeConfig({\n      primaryColor: shiftHue(baseColor, i * 45),\n      borderRadius: 4 + i * 2,\n      layoutMode: i % 2 === 0 ? \"list\" : \"grid\"\n    });\n  }\n}",
            antiPattern: "使用同一套代码、同一张图标、改个名字就连续提交 5 个 App，导致全部应用被应用商店官方一网打尽直接关联封号。"
          }
        }
      ]
    },
    {
      id: "engineering",
      label: "工程实践",
      icon: "🏗️",
      color: "#f59e0b",
      children: [
        {
          id: "engineering-1",
          label: "契约优先架构",
          tags: ["fast_build_app"],
          detail: {
            summary: "工程设计的核心契约：首先且必须定义 JSON Schema、状态机图谱和进程间通信 (IPC) 协议，然后再编写具体语言的代码。",
            keyPoints: [
              "在写代码前，先产出定义数据结构与接口规格的 Schema 文件。",
              "AI 可以依据此 Schema 直接为客户端和服务器端同步生成强类型的映射代码。",
              "任何对于接口或数据模型的改动，都必须先在此 Schema 进行，并跑通 Schema 兼容性验证。"
            ],
            codeExample: "{\n  \"$schema\": \"http://json-schema.org/draft-07/schema#\",\n  \"title\": \"TaskPayload\",\n  \"type\": \"object\",\n  \"properties\": {\n    \"taskId\": { \"type\": \"string\" },\n    \"status\": { \"enum\": [\"pending\", \"active\", \"done\"] }\n  },\n  \"required\": [\"taskId\", \"status\"]\n}",
            antiPattern: "客户端和后端开发各写各的，口头约定接口格式，等代码写了一大半进行联调时才发现字段命名、类型完全对不上，造成海量返工。"
          }
        },
        {
          id: "engineering-2",
          label: "架构决策记录（ADR）",
          tags: ["fast_build_app"],
          detail: {
            summary: "使用标准且轻量级的架构决策记录 (Architecture Decision Record) 来追踪项目中每一个核心技术选型的由来、上下文与长远影响。",
            keyPoints: [
              "在项目中维护 `docs/adr/` 目录，新建以数字自增命名的 Markdown 文件（如 `0004-use-sqlite-for-local-storage.md`）。",
              "包含五个固定部分：Status（状态，如 Accepted）、Context（背景）、Decision（决定）、Consequences（后果/代价）。",
              "这为后续入场的开发人员（和新调起的 AI Agent）提供了不可或缺的技术背景信息，避免反复重蹈覆辙。"
            ],
            codeExample: "# ADR 0004: Use SQLite for Local Cache\n## Context\nWe need a low-latency storage for task state...\n## Decision\nUse SQLite with Kysely query builder...\n## Consequences\n+ Type safety on queries\n- Need to bundle native binaries",
            antiPattern: "每次技术变动全靠小范围口头商量，或在代码注释里只言片语，导致半年后没人知道为什么当时不用 A 方案而用了有缺陷 of B 方案。"
          }
        },
        {
          id: "engineering-3",
          label: "幂等数据库迁移",
          tags: ["ai_project_template"],
          detail: {
            summary: "编写可重复执行、自带存在性检查的 SQL 迁移脚本，取代复杂的第三方迁移框架，以极简的方式保证数据库在各个环境的幂等性。",
            keyPoints: [
              "使用 `CREATE TABLE IF NOT EXISTS`、`ALTER TABLE ... ADD COLUMN ...` 等带有条件防御性质的 SQL。",
              "不依赖 Alembic 或 Hibernate 等复杂的 ORM 自动迁移，防止其生成的隐藏 Schema 变化导致生产崩溃。",
              "测试环境中必须编写自动化测试，对同一个 SQL 文件进行多次连续执行测试，以保证幂等。"
            ],
            codeExample: "-- Idempotent SQL Migration\nCREATE TABLE IF NOT EXISTS users (\n  id VARCHAR(255) PRIMARY KEY,\n  email VARCHAR(255) UNIQUE NOT NULL\n);\n\n-- Add column safely\nALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(50);",
            antiPattern: "在迁移脚本中直接编写 `CREATE TABLE users ...`，在第二次部署或者其他分支环境合并时由于表已存在直接抛错中断部署。"
          }
        },
        {
          id: "engineering-4",
          label: "Git Worktree 隔离开发",
          tags: ["ai-coding"],
          detail: {
            summary: "使用 Git 工作区隔离机制 (Git Worktrees)，让 Agent 在完全独立的文件工作树下执行编码与编译，保证本地主开发目录的绝对干净。",
            keyPoints: [
              "当需要派发子代理或执行多分支开发时，通过创建 Git Worktree 将指定分支挂载到临时的外部目录中。",
              "主目录不会产生未提交文件和依赖冲突，开发人员可以继续在主目录进行手工调试，互不干扰。",
              "任务完成后，一键销毁临时工作树并将成果 cherry-pick 或合并回主干。"
            ],
            codeExample: "# Create worktree for subtask\ngit worktree add /tmp/wt-auth-feature -b feature/auth\n# Perform compilation & testing inside /tmp/wt-auth-feature\ngit worktree remove /tmp/wt-auth-feature",
            antiPattern: "直接在开发人员当前的物理工作区里做多分支切换和文件读写，导致开发人员的 IDE 提示频繁抖动，甚至污染未提交的本地代码。"
          }
        },
        {
          id: "engineering-5",
          label: "分级复盘知识库",
          tags: ["fast_build_app", "ai-coding"],
          detail: {
            summary: "将项目的架构设计、已知问题和历史事故（Postmortem）按模块分册记录为独立的知识库文件，供 AI 在特定任务中精准按需载入。",
            keyPoints: [
              "不把全部文档塞进全局 Context。建立如 `docs/lessons/auth.md`、`docs/lessons/db-scaling.md` 这样的分类小册。",
              "当 AI 执行支付模块重构时，仅读取 `lessons/payment.md`，最大程度减少 Token 浪费并提供极高的信息密度。",
              "知识库需包含“当时是如何定位 Bug 的”、“具体的避坑指南”、“修改该模块绝对不能动的几行代码”。"
            ],
            codeExample: "Project_Root/\n  docs/\n    lessons/\n      auth.md          <-- Loaded only during auth tasks\n      payment.md       <-- Loaded only during payment tasks",
            antiPattern: "将所有的架构笔记、故障处理过程全部揉进一个大而无当的 README.md，导致 AI 每次工作都得把这 50KB 的数据全部吞下去。"
          }
        }
      ]
    },
    {
      id: "methodology",
      label: "方法论",
      icon: "💡",
      color: "#6366f1",
      children: [
        {
          id: "methodology-1",
          label: "AI 项目经理心智模型",
          tags: ["ai-coding"],
          detail: {
            summary: "人类应当确立顶层指挥者的心智：将自己定位为“AI项目经理”（决策者），将 AI 定位为高能效的“执行者”，把工作重心转为流程设计与规则固化。",
            keyPoints: [
              "人类负责把握方向，对架构决策、功能完备度和用户体验进行最终的验收。",
              "把 AI 能够完成的琐碎开发、单元测试生成、报错排查等机械性操作完全授权给 Agent 流水线。",
              "一旦发现 AI 多次犯错，人类不应仅做单次纠正，而要思考系统流程出了什么问题，并更新全局 SKILL / 规则库。"
            ],
            codeExample: "Human Role: Architect, PM, Quality Gate Keeper\nAI Agent Role: Coding, Unit Testing, Self-Healing, Deploy Execution",
            antiPattern: "人类频繁替 AI 去写具体的每一行业务代码，或者倒过来被 AI 牵着鼻子走，完全失去了项目顶层的架构掌控。"
          }
        },
        {
          id: "methodology-2",
          label: "三问故障诊断法",
          tags: ["ai-coding"],
          detail: {
            summary: "当任务失败或 Agent 陷入死循环时，立即进行根因三问：这是执行细节错误还是顶层流程设计缺陷？有无快速绕过的规避方案？AI 是否遗漏了重要上下文？",
            keyPoints: [
              "第一问：是否是因为命令拼写、参数不对（执行错），还是整个技术选型或交互逻辑本身就不合理（流程缺设计）？",
              "第二问：是否存在一个更简单、更直接的替代方案来规避当前的技术壁垒（例如用纯 CSS 替换复杂的 JS 动画）？",
              "第三问：AI 之所以写错，是不是因为没有去读正确的配置文件或者本地 API 定义？"
            ],
            codeExample: "Diagnostic Checklist on Agent Failure:\n1. Execution error vs Design flaw?\n2. Is there a simpler alternative?\n3. Missing context from local environment?",
            antiPattern: "一遇到报错就盲目地重新点击“重试”按钮，在完全不去排查上下文和环境缺失的情况下让 AI 重复产生同样的报错。"
          }
        },
        {
          id: "methodology-3",
          label: "即时经验固化",
          tags: ["ai-coding", "fast_build_app"],
          detail: {
            summary: "软件工程进化的铁律：凡是在开发、联调、提审过程中经历过的踩坑教训，必须在半小时内固化在项目的文档、规则库或编译检查中，决不等下一次。",
            keyPoints: [
              "踩坑固化出口一：写进项目顶层 CLAUDE.md 中作为 AI 行为硬约束。",
              "踩坑固化出口二：写进 `.claude/skills/` 里的特定任务指南以指导后续 Agent 工作。",
              "踩坑固化出口三：编写成静态 Lint 规则或 pre-commit 脚本阻塞本地构建。"
            ],
            codeExample: "Bug: App rejected due to non-standard icons\nResolution: \n1. Add validation in scripts/icon_check.py\n2. Update `.claude/skills/deploy/SKILL.md` Prohibited List",
            antiPattern: "口头说“下次注意”，随后把踩坑经验抛在脑后，几周后团队其他成员（或 AI）以完全相同的方式再次踩进同一个坑里。"
          }
        },
        {
          id: "methodology-4",
          label: "自进化引擎（/evolve）",
          tags: ["ai_project_template"],
          detail: {
            summary: "在项目脚手架中内嵌自进化机制：每当一个交付任务成功结束，系统自动触发复盘，提炼该任务的痛点，并把经验自动写回 Skill 定义。",
            keyPoints: [
              "配置独立的 `/evolve` 执行管道。",
              "分析本次对话的执行日志，提取频繁失败的命令、被修正的类型文件、踩坑过程。",
              "由 evolution-agent 自动重写 `.claude/skills/` 里的相关 markdown 规则，让系统在下一个会话中天生具备防错基因。"
            ],
            codeExample: "EvolutionAgent.run() {\n  let log = fetchSessionLogs();\n  let lessons = extractLessons(log);\n  updateSkillDocs(lessons);\n}",
            antiPattern: "任务交付后直接结束，把日志丢弃，使项目所有的 Skill 沉淀始终保持在初始版本，永远无法随着业务演进而自我进化。"
          }
        },
        {
          id: "methodology-5",
          label: "双轨规则隔离",
          tags: ["ai-coding"],
          detail: {
            summary: "解耦指令与业务数据：通用工程方法（如 Git 流程、CSS 编写策略）写入 `SKILL.md`，当前特定业务需求细节写入 `lessons/` 目录，防止 Skill 发生业务性污染。",
            keyPoints: [
              "`SKILL.md` 应当是跨项目或跨时间的通用方法论（例如“如何优雅编写 SwiftUI 的 Safe Area”），必须保持干净和高度通用。",
              "本会话特定的临时需求（如“本周要把 Auth 模块的过期时间改成 2 小时”）写入 `lessons/`，并在会话重置后归档或删除。",
              "这样可以保证核心 Skill 库在任意新项目中都是立即可复用的洁净工具包。"
            ],
            codeExample: "Clean Structure:\n- .claude/skills/swiftui/SKILL.md   <-- Generic Swift UI Rules (Clean)\n- .claude/lessons/sprint-12-auth.md  <-- Temporary Sprint Business Rules",
            antiPattern: "把某个特定版本的具体表单字段名称、特定的 API 端口写进全局通用的 `SKILL.md` 中，导致在其他项目中引入时产生严重的副作用。"
          }
        },
        {
          id: "methodology-6",
          label: "MCP：接口与知识融合",
          tags: ["ai-coding"],
          detail: {
            summary: "理解 Model Context Protocol (MCP) 的本质：它不仅为 AI 提供了远程操作接口，更重要的是提供了一个标准化、无状态的业务知识库合体。",
            keyPoints: [
              "一个全新的 AI Agent 连接到项目时，无需加载几百万字符的项目历史，通过 MCP list_resources / list_tools 即可立刻得知所有可用原子操作。",
              "MCP 服务器相当于微服务网关，把本地复杂的 Shell 操作、数据库查询等封装为高阶的结构化接口。",
              "这实现了人机交互边界的极度标准化，为跨 Agent 协同提供了通用的底座协议。"
            ],
            codeExample: "MCP Protocol Bridge:\n[AI Agent] \n    <--> (JSON-RPC via stdin/stdout) \n        <--> [MCP Server (Stitch/Database)] \n            <--> [Local Tools / Filesystem / APIs]",
            antiPattern: "仅把 MCP 视为简单的执行脚本管理器，而没有利用它来抽象底层领域模型，导致每次写新模块都需要重新塞给 AI 一堆底层工具源码。"
          }
        }
      ]
    }
  ]
};
