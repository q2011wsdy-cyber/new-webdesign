export type ChatPhase='sending'|'thinking'|'searching'|'steps'|'generating'|'answering'|'complete'|'stopped'|'error';
export type DemoScenario={id:string;name:string;prompt:string;description:string;stages:{phase:ChatPhase;duration:number;label:string}[];answer:string;steps:string[];image?:string;sources?:{title:string;url?:string;detail:string}[];fail?:boolean};
const sending={phase:'sending' as const,duration:450,label:'正在发送'},thinking={phase:'thinking' as const,duration:1400,label:'正在整理你的想法'};
export const demoScenarios:DemoScenario[]=[
 {id:'quick',name:'直接回答',prompt:'透明贴纸适合做什么图案？',description:'发送后直接逐字回答',stages:[sending,{phase:'answering',duration:2600,label:'正在回答'}],answer:'可以从三个方向开始：\n\n• 简洁文字：一句短语，搭配清晰的字体。\n• 小型插画：咖啡杯、花朵或日常物件。\n• 成套图标：统一配色和轮廓，组合使用。\n\n你想先试试哪一种？',steps:[]},
 {id:'thinking',name:'思考与方案',prompt:'帮我规划一套咖啡杯印花，简洁一点。',description:'思考状态、方案步骤、流式回答',stages:[sending,thinking,{phase:'steps',duration:2100,label:'正在整理设计方案'},{phase:'answering',duration:3400,label:'正在回答'}],answer:'建议先做一套「日常咖啡」印花：\n\n1. 主视觉：一只简洁的咖啡杯。\n2. 配色：深蓝、奶白，少量暖黄色点缀。\n3. 文字：保留一行短句，留出足够空白。\n\n可以先做单个主图，再延展成三款。需要我继续生成示例吗？',steps:['整理主题与风格','选择配色与版式','组织三款延展建议']},
 {id:'search',name:'搜索与引用',prompt:'找一下 AI 对话的进度和引用交互参考。',description:'搜索活动、来源条目、文内引用',stages:[sending,thinking,{phase:'searching',duration:2600,label:'正在搜索交互参考'},{phase:'answering',duration:3300,label:'正在整理参考'}],answer:'这组预设参考可以分成三层：\n\n• 等待反馈：用简短状态文字，让等待过程可读。\n• 活动过程：按时间展示搜索、步骤和执行结果，结束后收起。\n• 来源引用：正文放轻量编号，下面保留可展开的来源列表。\n\n本次为演示数据，没有发起实时搜索。',steps:['搜索 AI 对话交互参考','查看活动与引用文档','整理为可复用的展示方案'],sources:[{title:'Thinking Shimmer',url:'https://beui.dev/components/agents/loading-states/thinking-shimmer',detail:'等待状态与减少动态效果'},{title:'Agent Activity',url:'https://beui.dev/components/agents/agent-activity',detail:'活动过程与完成收起'},{title:'Citations',url:'https://beui.dev/components/agents/citations',detail:'文内编号与来源集合'}]},
 {id:'image',name:'生成图片',prompt:'生成一张暖色系花朵插画，用来做杯子印花。',description:'生成等待、进度、图片结果与画布操作',stages:[sending,thinking,{phase:'generating',duration:3500,label:'正在生成花朵插画'},{phase:'answering',duration:1800,label:'正在整理结果'}],answer:'花朵插画示例准备好了。暖橙色背景搭配红色花瓣，可以先放到画布上试试尺寸与位置。\n\n这是预设 Demo 图片，你也可以继续让我调整配色或风格。',steps:['整理画面主题','准备预设图片','检查结果并输出'],image:'/assets/works/uvpinter/components/assets/cf6df.png'},
 {id:'workflow',name:'多步骤任务',prompt:'做一套透明贴纸，从风格方案到图片示例。',description:'思考、搜索、执行步骤、生成与回答',stages:[sending,thinking,{phase:'searching',duration:1800,label:'正在查找预设设计参考'},{phase:'steps',duration:2600,label:'正在组织贴纸方案'},{phase:'generating',duration:2800,label:'正在生成贴纸示例'},{phase:'answering',duration:2500,label:'正在整理结果'}],answer:'这套贴纸采用统一的复古配色与留白，适合组合摆放。\n\n• 主图案：趣味小物件。\n• 风格：圆润轮廓、简洁文字。\n• 下一步：添加到画布，调整每个图案的大小。\n\n以下是预设图片示例。',steps:['整理风格要求','查看预设素材参考','组合配色与图案','准备贴纸示例'],image:'/assets/works/uvpinter/components/assets/71ce8.png'},
 {id:'failure',name:'失败与重试',prompt:'生成图片，演示一次失败和重试。',description:'明确错误、保留输入、重试当前任务',stages:[sending,thinking,{phase:'generating',duration:1800,label:'正在准备图片'}],answer:'重试成功，图片示例准备好了。你可以添加到画布，或继续描述想调整的内容。',steps:['整理图片要求','准备示例素材'],image:'/assets/works/uvpinter/components/assets/cf6df.png',fail:true},
 {id:'stop',name:'停止与继续',prompt:'帮我完整规划一套运动卡，先详细说明方案。',description:'长任务中止、保留已有内容、重新生成',stages:[sending,{phase:'thinking',duration:2200,label:'正在整理运动卡需求'},{phase:'steps',duration:5200,label:'正在组织运动卡方案'},{phase:'answering',duration:6000,label:'正在回答'}],answer:'先确定运动卡的三个重点：\n\n1. 主体信息：姓名、编号和运动类型。\n2. 视觉层级：主标题醒目，辅助信息保持简洁。\n3. 配色与图形：蓝黄配色，搭配有方向感的线条。\n\n可以先做一张主卡，再保持相同的网格延展成系列。完成排版后，再逐项确认文字与位置。',steps:['整理卡面信息','组织标题与主体层级','选择配色与图形','输出系列延展建议']}
];
export const phaseLabels:Record<ChatPhase,string>={sending:'发送中',thinking:'思考中',searching:'搜索中',steps:'执行步骤',generating:'生成中',answering:'回答中',complete:'已完成',stopped:'已停止',error:'失败重试'};
export const isRunning=(phase:ChatPhase)=>!['complete','stopped','error'].includes(phase);
export function pickScenario(prompt:string):DemoScenario{
 const preset=demoScenarios.find(s=>s.prompt===prompt);if(preset)return preset;
 if(/失败|重试/.test(prompt))return demoScenarios[5];
 if(/搜索|查找|参考|引用/.test(prompt))return demoScenarios[2];
 if(/贴纸/.test(prompt)&&/一套|流程|完整/.test(prompt))return demoScenarios[4];
 if(/生成|画一|插画|图片/.test(prompt))return demoScenarios[3];
 if(/规划|方案|设计|运动卡|杯/.test(prompt))return demoScenarios[1];
 return demoScenarios[0];
}
